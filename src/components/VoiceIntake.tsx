"use client";

import { useEffect, useRef, useState } from "react";
import { getUiCopy } from "@/lib/i18n";
import { LanguageOption, LocationInfo } from "@/lib/types";
import {
  GlassActionOrb,
  GlassCard,
  GlassChip,
  GLASS_PILL_VARS,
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

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || "");
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read recorded audio."));
    reader.readAsDataURL(blob);
  });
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
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const baseRef = useRef("");
  const transcriptRef = useRef(transcript);

  const [listening, setListening] = useState(false);
  const [recordingMode, setRecordingMode] = useState<"speech" | "audio" | null>(
    null
  );
  const [transcribing, setTranscribing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [msg, setMsg] = useState("");
  const [preferAudioFallback, setPreferAudioFallback] = useState(false);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    return () => {
      rec.current?.abort?.();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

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

        setTranscribing(true);
        setMsg(cInner.transcribingAudioMsg(language));
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 20000);
        try {
          const audioBase64 = await blobToBase64(blob);
          const res = await fetch("/api/process-voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              mode: "transcribe",
              audioBase64,
              audioMimeType: blob.type || "audio/webm",
              language,
            }),
          });
          const data = (await res.json()) as {
            transcript?: string;
            error?: string;
          };
          if (!res.ok || !data.transcript) {
            throw new Error(data.error || cInner.voiceStoppedMsg);
          }
          const prefix = transcriptRef.current.trim();
          onTranscriptChange(
            prefix ? `${prefix} ${data.transcript}` : data.transcript
          );
          setMsg(cInner.transcribedDoneMsg);
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            setMsg(cInner.voiceStoppedMsg);
          } else {
            setMsg(err instanceof Error ? err.message : cInner.voiceStoppedMsg);
          }
        } finally {
          window.clearTimeout(timeoutId);
          setTranscribing(false);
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

  function toggle() {
    if (transcribing) return;
    if (listening) {
      stopCurrentCapture();
      return;
    }

    const w = window as any;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!Ctor || preferAudioFallback) {
      void startAudioFallback();
      return;
    }

    const r = new Ctor();
    r.lang = language.speechLocale;
    r.interimResults = true;
    r.continuous = true;
    baseRef.current = transcript ? `${transcript.trim()} ` : "";

    let switchedToAudio = false;

    r.onresult = (e: any) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      onTranscriptChange(baseRef.current + t);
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
      if (!switchedToAudio) {
        setListening(false);
        setRecordingMode(null);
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
    onTranscriptChange(language.sampleComplaint);
    setMsg(copy.loadedSampleMsg(language));
  }

  function readAloud() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setMsg(copy.speechTtsUnavailable);
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = transcript.trim() || language.sampleComplaint;
    if (!transcript.trim()) onTranscriptChange(language.sampleComplaint);
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language.speechLocale;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  }

  const ready =
    transcript.trim().length >= 5 &&
    Boolean(location) &&
    !listening &&
    !transcribing;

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
          onClick={toggle}
          ariaLabel={
            transcribing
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
            : transcribing
              ? copy.transcribingStatus
              : listening
                ? recordingMode === "audio"
                  ? copy.recordingAudioStatus
                  : copy.listeningStatus
                : copy.tapToSpeakStatus(language)}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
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
        <label
          htmlFor="cmp"
          className="mb-2 block px-1 text-[13px] font-bold text-[#17181a]/80"
        >
          {copy.complaintLabel}
        </label>
        <LiquiGlass
          radius={28}
          profile="squircle"
          frost={0.16}
          refraction={44}
          bezel={14}
          style={GLASS_PILL_VARS}
          contentClassName="p-4"
        >
          <textarea
            id="cmp"
            rows={4}
            lang={language.iso639}
            dir={language.dir ?? "ltr"}
            value={transcript}
            onChange={(e) => onTranscriptChange(e.target.value)}
            placeholder={copy.complaintPlaceholder(language)}
            className="w-full resize-none border-0 bg-transparent text-[16px] leading-snug text-[#17181a] outline-none"
          />
        </LiquiGlass>
      </div>

      {apiError && (
        <GlassNotice tone="error" role="alert">
          {apiError}
        </GlassNotice>
      )}

      <Cta
        label={isSubmitting ? copy.pleaseWaitCta : copy.analyseCta}
        hintPrefix={copy.slideHintPrefix}
        disabled={!ready || isSubmitting}
        onClick={onSubmitComplaint}
      />
    </section>
  );
}
