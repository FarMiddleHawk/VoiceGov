"use client";

import { useEffect, useRef, useState } from "react";
import { getUiCopy } from "@/lib/i18n";
import { LanguageOption, LocationInfo } from "@/lib/types";
import {
  blobToBase64,
  getSpeechRecognitionCtor,
  isSubmitVoiceCommand,
  needsNativeScriptNormalization,
  normalizeTranscriptScriptViaApi,
  speakText,
  stopSpeaking,
  transcribeBlobViaApi,
} from "@/lib/voice-capture";
import {
  GlassActionOrb,
  GlassCard,
  GlassChip,
  GLASS_PILL_VARS,
  LimeBadge,
  LiquiGlass,
} from "@/components/ui/glass";
import { Cta, GlassNotice, H1, Sub } from "@/components/ui/Controls";

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Props {
  language: LanguageOption;
  location: LocationInfo | null;
  transcript: string;
  onTranscriptChange: (value: string) => void;
  onSubmitComplaint: () => Promise<void>;
  isSubmitting: boolean;
  apiError: string | null;
}

export function VoiceIntake({
  language,
  location,
  transcript,
  onTranscriptChange,
  onSubmitComplaint,
  isSubmitting,
  apiError,
}: Props) {
  const copy = getUiCopy(language.code);
  const copyRef = useRef(copy);
  copyRef.current = copy;

  const rec = useRef<any>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const warmStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const baseRef = useRef("");
  const transcriptRef = useRef(transcript);
  const editModeRef = useRef(false);
  const startingMicRef = useRef(false);
  const startupTimerRef = useRef<number | null>(null);
  const userCancelledStartRef = useRef(false);

  const [startingMic, setStartingMic] = useState(false);
  const [listening, setListening] = useState(false);
  const [recordingMode, setRecordingMode] = useState<"speech" | "audio" | null>(
    null
  );
  const [voiceEditMode, setVoiceEditMode] = useState(false);
  const [busyVoice, setBusyVoice] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [msg, setMsg] = useState("");
  const [preferAudioFallback, setPreferAudioFallback] = useState(false);

  function clearStartupTimer() {
    if (startupTimerRef.current !== null) {
      window.clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }
  }

  function setStreamTracksEnabled(stream: MediaStream | null, enabled: boolean) {
    stream?.getAudioTracks().forEach((t) => {
      t.enabled = enabled;
    });
  }

  async function ensureWarmStream(): Promise<MediaStream | null> {
    const existing = warmStreamRef.current;
    if (existing && existing.getAudioTracks().some((t) => t.readyState === "live")) {
      return existing;
    }
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      return null;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    warmStreamRef.current = stream;
    return stream;
  }

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    editModeRef.current = voiceEditMode;
  }, [voiceEditMode]);

  useEffect(() => {
    let cancelled = false;
    async function prewarmIfGranted() {
      try {
        if (!navigator.permissions?.query || !navigator.mediaDevices?.getUserMedia) {
          return;
        }
        const status = await navigator.permissions.query({
          name: "microphone" as PermissionName,
        });
        if (cancelled || status.state !== "granted") return;
        const stream = await ensureWarmStream();
        if (cancelled) {
          stream?.getTracks().forEach((t) => t.stop());
          if (warmStreamRef.current === stream) warmStreamRef.current = null;
          return;
        }
        setStreamTracksEnabled(stream, false);
      } catch {
        // Older browsers may reject permissions.query("microphone"); warm on first click instead.
      }
    }
    void prewarmIfGranted();

    return () => {
      cancelled = true;
      clearStartupTimer();
      rec.current?.abort?.();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      warmStreamRef.current?.getTracks().forEach((t) => t.stop());
      warmStreamRef.current = null;
      stopSpeaking();
    };
  }, []);

  async function convertTranscriptToNativeScript(rawText: string) {
    const c = copyRef.current;
    if (!needsNativeScriptNormalization(rawText, language.code)) return;

    setBusyVoice(true);
    setMsg(c.transcribingAudioMsg(language));
    try {
      const converted = await normalizeTranscriptScriptViaApi(rawText, language);
      onTranscriptChange(converted);
      setMsg(c.transcribedDoneMsg);
    } finally {
      setBusyVoice(false);
    }
  }

  async function applyVoiceEdit(payload: {
    editInstruction?: string;
    audioBlob?: Blob;
  }) {
    const c = copyRef.current;
    const prev = transcriptRef.current.trim();
    if (!prev) return;

    setBusyVoice(true);
    setMsg(c.applyingVoiceEditStatus);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);

    try {
      const body: Record<string, unknown> = {
        mode: "edit-transcript",
        previousTranscript: prev,
        language,
      };
      if (payload.editInstruction) {
        body.editInstruction = payload.editInstruction;
      } else if (payload.audioBlob) {
        body.audioBase64 = await blobToBase64(payload.audioBlob);
        body.audioMimeType = payload.audioBlob.type || "audio/webm";
      }

      const res = await fetch("/api/process-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { transcript?: string; error?: string };
      if (!res.ok || !data.transcript) {
        throw new Error(data.error || c.voiceStoppedMsg);
      }

      onTranscriptChange(data.transcript);
      setVoiceEditMode(false);
      setMsg(c.voiceEditAppliedMsg);
    } catch (err) {
      setMsg(
        err instanceof Error && err.name !== "AbortError"
          ? err.message
          : c.voiceStoppedMsg
      );
    } finally {
      window.clearTimeout(timer);
      setBusyVoice(false);
    }
  }

  async function startAudioFallback(reasonMessage?: string) {
    const c = copyRef.current;
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setStartingMic(false);
      startingMicRef.current = false;
      setListening(false);
      setRecordingMode(null);
      setMsg(reasonMessage || c.speechBrowserUnsupported);
      return;
    }

    setStartingMic(true);
    startingMicRef.current = true;

    try {
      stopSpeaking();
      const stream = await ensureWarmStream();
      if (!stream || userCancelledStartRef.current) {
        setStreamTracksEnabled(warmStreamRef.current, false);
        setStartingMic(false);
        startingMicRef.current = false;
        setListening(false);
        setRecordingMode(null);
        if (!stream) setMsg(reasonMessage || c.speechBrowserUnsupported);
        return;
      }

      setStreamTracksEnabled(stream, true);
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 24000 })
        : new MediaRecorder(stream, { audioBitsPerSecond: 24000 });

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstart = () => {
        setStartingMic(false);
        startingMicRef.current = false;
        setRecordingMode("audio");
        setListening(true);
        setMsg(reasonMessage || c.recordingAudioMsg(language));
      };

      recorder.onstop = async () => {
        setStreamTracksEnabled(stream, false);
        setStartingMic(false);
        startingMicRef.current = false;
        setListening(false);
        setRecordingMode(null);

        const cInner = copyRef.current;
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size < 400) {
          setMsg(cInner.noAudioCapturedMsg);
          return;
        }

        if (editModeRef.current && transcriptRef.current.trim()) {
          await applyVoiceEdit({ audioBlob: blob });
          return;
        }

        setBusyVoice(true);
        setMsg(cInner.transcribingAudioMsg(language));
        try {
          const text = await transcribeBlobViaApi(blob, language);
          if (transcriptRef.current.trim() && isSubmitVoiceCommand(text)) {
            await onSubmitComplaint();
            return;
          }
          const prefix = transcriptRef.current.trim();
          const updated = prefix ? `${prefix} ${text}` : text;
          onTranscriptChange(updated);
          setMsg(cInner.transcribedDoneMsg);
        } catch (err) {
          setMsg(
            err instanceof Error && err.name !== "AbortError"
              ? err.message
              : cInner.voiceStoppedMsg
          );
        } finally {
          setBusyVoice(false);
        }
      };

      recorderRef.current = recorder;
      recorder.start(100);
    } catch {
      setStreamTracksEnabled(warmStreamRef.current, false);
      setStartingMic(false);
      startingMicRef.current = false;
      setListening(false);
      setRecordingMode(null);
      setMsg(c.micBlockedMsg);
    }
  }

  function stopCurrentCapture() {
    const cancelledDuringStartup = startingMicRef.current && !listening;
    userCancelledStartRef.current = cancelledDuringStartup;
    clearStartupTimer();
    setStartingMic(false);
    startingMicRef.current = false;

    if (recordingMode === "audio" || recorderRef.current?.state === "recording") {
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      return;
    }
    try {
      if (cancelledDuringStartup) {
        rec.current?.abort?.();
      } else {
        rec.current?.stop?.();
      }
    } catch {
      // Ignore stop errors if still initializing
    }
    setListening(false);
    setRecordingMode(null);
  }

  function startCapture(forEdit = false) {
    if (busyVoice) return;
    if (listening || startingMicRef.current) {
      stopCurrentCapture();
      return;
    }

    stopSpeaking();
    userCancelledStartRef.current = false;
    setVoiceEditMode(forEdit);
    editModeRef.current = forEdit;
    setStartingMic(true);
    startingMicRef.current = true;
    setMsg("");

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || preferAudioFallback) {
      void startAudioFallback();
      return;
    }

    const r = new Ctor();
    r.lang = language.speechLocale;
    r.interimResults = !forEdit;
    r.continuous = !forEdit;
    baseRef.current = transcript ? `${transcript.trim()} ` : "";

    let switchedToAudio = false;
    let didStartCapture = false;
    let capturedSpeech = "";
    let capturedEditSpeech = "";

    const markCaptureStarted = () => {
      if (didStartCapture || switchedToAudio || userCancelledStartRef.current) return;
      didStartCapture = true;
      clearStartupTimer();
      setStartingMic(false);
      startingMicRef.current = false;
      setRecordingMode("speech");
      setListening(true);
      setMsg("");
    };

    const switchToAudioFallback = (notice?: string) => {
      if (switchedToAudio || userCancelledStartRef.current) return;
      switchedToAudio = true;
      clearStartupTimer();
      setPreferAudioFallback(true);
      try {
        r.abort();
      } catch {
        // Ignore abort errors
      }
      void startAudioFallback(notice);
    };

    r.onaudiostart = markCaptureStarted;

    r.onresult = (e: any) => {
      markCaptureStarted();
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      if (forEdit) {
        capturedEditSpeech = t.trim();
      } else {
        capturedSpeech = t;
        onTranscriptChange(baseRef.current + t);
      }
    };

    r.onerror = (e: any) => {
      const c = copyRef.current;
      clearStartupTimer();
      if (
        e.error === "network" ||
        e.error === "service-not-allowed" ||
        e.error === "audio-capture"
      ) {
        switchToAudioFallback(c.switchedToAudioMsg);
        return;
      }

      setStartingMic(false);
      startingMicRef.current = false;
      setListening(false);
      setRecordingMode(null);
      if (userCancelledStartRef.current && e.error === "aborted") return;
      setMsg(
        e.error === "not-allowed"
          ? c.micBlockedMsg
          : e.error === "no-speech"
            ? c.noSpeechMsg
            : c.voiceStoppedMsg
      );
    };

    r.onend = () => {
      clearStartupTimer();
      if (switchedToAudio) return;
      setStartingMic(false);
      startingMicRef.current = false;
      setListening(false);
      setRecordingMode(null);
      if (forEdit && capturedEditSpeech) {
        if (isSubmitVoiceCommand(capturedEditSpeech)) {
          setVoiceEditMode(false);
          void onSubmitComplaint();
        } else {
          void applyVoiceEdit({ editInstruction: capturedEditSpeech });
        }
        return;
      }
      const finalText =
        (baseRef.current + capturedSpeech).trim() || transcriptRef.current.trim();
      if (!forEdit && finalText && needsNativeScriptNormalization(finalText, language.code)) {
        void convertTranscriptToNativeScript(finalText);
      }
    };

    try {
      rec.current = r;
      r.start();
      // If Web Speech API hasn't begun capturing audio within 900ms, fail over to pre-warmed MediaRecorder.
      startupTimerRef.current = window.setTimeout(() => {
        if (!didStartCapture && !switchedToAudio && !userCancelledStartRef.current) {
          switchToAudioFallback(copyRef.current.switchedToAudioMsg);
        }
      }, 900);
    } catch {
      switchToAudioFallback();
    }
  }

  function loadSample() {
    if (listening) stopCurrentCapture();
    setVoiceEditMode(false);
    onTranscriptChange(language.sampleComplaint);
    setMsg(copy.loadedSampleMsg(language));
  }

  function readAloud() {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const text = transcript.trim() || language.sampleComplaint;
    if (!transcript.trim()) onTranscriptChange(language.sampleComplaint);
    const ok = speakText(text, language.speechLocale, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
    if (!ok) setMsg(copy.speechTtsUnavailable);
  }

  const ready =
    transcript.trim().length >= 5 &&
    Boolean(location) &&
    !startingMic &&
    !listening &&
    !busyVoice;

  return (
    <section aria-labelledby="voice-h" className="ff-screen-in space-y-5">
      <div id="voice-h">
        <H1>{copy.describeTitle}</H1>
        <Sub>{copy.describeSub(language)}</Sub>
      </div>

      <GlassCard
        radius={36}
        contentClassName="flex flex-col items-center gap-4 px-5 py-7"
      >
        <div
          aria-hidden="true"
          className="flex h-14 items-center justify-center gap-1"
        >
          {Array.from({ length: 24 }, (_, i) => (
            <span
              key={i}
              className="h-14 w-1.5 origin-center rounded-full bg-gradient-to-t from-[#2fc67a] to-[#c8f06a]"
              style={
                listening
                  ? {
                      animation: `vgwave ${0.6 + (i % 5) * 0.12}s ease-in-out ${(i % 7) * 0.07}s infinite`,
                    }
                  : { transform: "scaleY(.12)", opacity: 0.6 }
              }
            />
          ))}
        </div>

        <GlassActionOrb
          sizeClass="w-[128px] h-[128px]"
          onClick={() => startCapture(voiceEditMode)}
          ariaLabel={
            busyVoice
              ? copy.micTranscribingAria
              : startingMic || listening
                ? copy.micStopAria
                : copy.micStartAria
          }
          style={{
            boxShadow:
              "0 14px 32px rgba(18, 24, 21, 0.28), 0 0 28px rgba(47, 198, 122, 0.45)",
            animation: listening ? "vgglow 1.3s infinite" : undefined,
          }}
        >
          {listening ? (
            <svg
              aria-hidden="true"
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <rect x="6" y="6" width="12" height="12" rx="3" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="9" y="3" width="6" height="12" rx="3" />
              <path d="M5 11a7 7 0 0014 0M12 18v3" />
            </svg>
          )}
        </GlassActionOrb>

        <p
          role="status"
          aria-live="polite"
          className="text-center text-[16px] font-semibold text-[#17181a]"
        >
          {isSubmitting
            ? copy.analysingStatus
            : busyVoice
              ? voiceEditMode
                ? copy.applyingVoiceEditStatus
                : copy.transcribingStatus
              : startingMic
                ? copy.pleaseWaitCta
                : listening
                  ? recordingMode === "audio"
                    ? copy.recordingAudioStatus
                    : copy.listeningStatus
                  : voiceEditMode
                    ? copy.complaintEditModeBanner
                    : copy.tapToSpeakStatus(language)}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {transcript.trim().length > 0 && (
            <GlassChip
              active={voiceEditMode}
              onClick={() => {
                if (voiceEditMode) {
                  if (listening) stopCurrentCapture();
                  setVoiceEditMode(false);
                } else {
                  startCapture(true);
                }
              }}
              contentClassName="px-4 py-2 text-[13px] min-h-[40px] flex items-center text-[#17181a]"
            >
              {voiceEditMode ? copy.cancelEditChip : copy.editByVoiceChip}
            </GlassChip>
          )}
          <GlassChip
            onClick={loadSample}
            contentClassName="px-4 py-2 text-[13px] min-h-[40px] flex items-center text-[#17181a]"
          >
            {copy.loadSampleChip}
          </GlassChip>
          <GlassChip
            active={speaking}
            onClick={readAloud}
            contentClassName="px-4 py-2 text-[13px] min-h-[40px] flex items-center text-[#17181a]"
          >
            {speaking ? copy.stopAudioChip : copy.readAloudChip}
          </GlassChip>
        </div>
      </GlassCard>

      {msg && <GlassNotice>{msg}</GlassNotice>}

      <div>
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[13px] font-bold text-[#17181a]/80">
            {copy.complaintLabel}
          </span>
          {transcript.trim() && <LimeBadge>{language.nativeName}</LimeBadge>}
        </div>
        <LiquiGlass
          radius={28}
          profile="squircle"
          frost={0.16}
          refraction={44}
          bezel={14}
          style={GLASS_PILL_VARS}
          contentClassName="p-4"
        >
          <p
            aria-live="polite"
            lang={language.iso639}
            dir={language.dir ?? "ltr"}
            className={`min-h-[88px] text-[16px] leading-relaxed ${
              transcript.trim()
                ? "font-medium text-[#17181a]"
                : "font-medium text-[#17181a]/50"
            }`}
          >
            {transcript.trim() || copy.complaintVoiceEmpty}
          </p>
        </LiquiGlass>
      </div>

      {apiError && (
        <GlassNotice tone="error" role="alert">
          {apiError}
        </GlassNotice>
      )}

      <Cta
        label={isSubmitting ? copy.pleaseWaitCta : copy.analyseCta}
        disabled={!ready || isSubmitting}
        onClick={onSubmitComplaint}
      />
    </section>
  );
}
