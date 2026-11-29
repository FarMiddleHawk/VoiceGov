"use client";

import { useEffect, useRef, useState } from "react";
import { getUiCopy } from "@/lib/i18n";
import { LanguageOption, LocationInfo } from "@/lib/types";
import {
  blobToBase64,
  getSpeechRecognitionCtor,
  isSubmitVoiceCommand,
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
  voiceAuto: boolean;
  onToggleVoiceAuto: () => void;
}

export function VoiceIntake({
  language,
  location,
  transcript,
  onTranscriptChange,
  onSubmitComplaint,
  isSubmitting,
  apiError,
  voiceAuto,
  onToggleVoiceAuto,
}: Props) {
  const copy = getUiCopy(language.code);
  const copyRef = useRef(copy);
  copyRef.current = copy;

  const rec = useRef<any>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const baseRef = useRef("");
  const transcriptRef = useRef(transcript);
  const editModeRef = useRef(false);

  const [listening, setListening] = useState(false);
  const [recordingMode, setRecordingMode] = useState<"speech" | "audio" | null>(
    null
  );
  const [voiceEditMode, setVoiceEditMode] = useState(false);
  const [busyVoice, setBusyVoice] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [msg, setMsg] = useState("");
  const [preferAudioFallback, setPreferAudioFallback] = useState(false);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    editModeRef.current = voiceEditMode;
  }, [voiceEditMode]);

  useEffect(() => {
    if (voiceAuto && !transcript) {
      speakText(copyRef.current.describeSub(language), language.speechLocale, {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
      });
    }
    return () => {
      rec.current?.abort?.();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      if (voiceAuto) {
        speakText(data.transcript, language.speechLocale, {
          onStart: () => setSpeaking(true),
          onEnd: () => setSpeaking(false),
        });
      }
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
      setListening(false);
      setRecordingMode(null);
      setMsg(reasonMessage || c.speechBrowserUnsupported);
      return;
    }

    try {
      stopSpeaking();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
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

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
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
          if (voiceAuto) {
            speakText(updated, language.speechLocale, {
              onStart: () => setSpeaking(true),
              onEnd: () => setSpeaking(false),
            });
          }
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
      recorder.start();
      setRecordingMode("audio");
      setListening(true);
      setMsg(reasonMessage || c.recordingAudioMsg(language));
    } catch {
      setListening(false);
      setRecordingMode(null);
      setMsg(c.micBlockedMsg);
    }
  }

  function stopCurrentCapture() {
    if (recordingMode === "audio") {
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      return;
    }
    rec.current?.stop();
    setListening(false);
    setRecordingMode(null);
  }

  function startCapture(forEdit = false) {
    if (busyVoice) return;
    if (listening) {
      stopCurrentCapture();
      return;
    }

    stopSpeaking();
    setVoiceEditMode(forEdit);
    editModeRef.current = forEdit;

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
    let capturedEditSpeech = "";

    r.onresult = (e: any) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      if (forEdit) {
        capturedEditSpeech = t.trim();
      } else {
        onTranscriptChange(baseRef.current + t);
      }
    };

    r.onerror = (e: any) => {
      const c = copyRef.current;
      if (e.error === "network" || e.error === "service-not-allowed") {
        switchedToAudio = true;
        setPreferAudioFallback(true);
        try {
          r.abort();
        } catch {
          // Ignore abort errors
        }
        void startAudioFallback(c.switchedToAudioMsg);
        return;
      }

      setListening(false);
      setRecordingMode(null);
      setMsg(
        e.error === "not-allowed"
          ? c.micBlockedMsg
          : e.error === "no-speech"
            ? c.noSpeechMsg
            : c.voiceStoppedMsg
      );
    };

    r.onend = () => {
      if (switchedToAudio) return;
      setListening(false);
      setRecordingMode(null);
      if (forEdit && capturedEditSpeech) {
        if (isSubmitVoiceCommand(capturedEditSpeech)) {
          setVoiceEditMode(false);
          void onSubmitComplaint();
        } else {
          void applyVoiceEdit({ editInstruction: capturedEditSpeech });
        }
      }
    };

    try {
      r.start();
      rec.current = r;
      setRecordingMode("speech");
      setListening(true);
      setMsg("");
    } catch {
      void startAudioFallback();
    }
  }

  function loadSample() {
    if (listening) stopCurrentCapture();
    setVoiceEditMode(false);
    onTranscriptChange(language.sampleComplaint);
    setMsg(copy.loadedSampleMsg(language));
    if (voiceAuto) {
      speakText(language.sampleComplaint, language.speechLocale, {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
      });
    }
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
    !listening &&
    !busyVoice;

  return (
    <section aria-labelledby="voice-h" className="ff-screen-in space-y-5">
      <div id="voice-h" className="flex items-start justify-between gap-3">
        <div>
          <H1>{copy.describeTitle}</H1>
          <Sub>{copy.describeSub(language)}</Sub>
        </div>
        <GlassChip
          active={voiceAuto}
          onClick={onToggleVoiceAuto}
          contentClassName="px-3 py-1.5 text-[12px] min-h-[36px] flex items-center whitespace-nowrap"
        >
          {voiceAuto ? copy.voiceAutoOnChip : copy.voiceAutoOffChip}
        </GlassChip>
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
              : listening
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
