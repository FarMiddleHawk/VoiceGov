"use client";

import { Glass } from "@/components/Glass";

import { useEffect, useRef, useState } from "react";
import { LanguageOption, LocationInfo } from "@/lib/types";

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

export function VoiceIntake({ language, location, transcript, onTranscriptChange, onSubmitComplaint, isSubmitting, apiError }: Props) {
  const rec = useRef<any>(null);
  const base = useRef("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const w = window as any;
    setSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => rec.current?.stop();
  }, []);

  function toggle() {
    if (listening) return rec.current?.stop();
    const w = window as any;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return setMsg("Voice input isn't supported in this browser. Please type your complaint below.");
    const r = new Ctor();
    r.lang = language.speechLocale;
    r.interimResults = true;
    r.continuous = true;
    base.current = transcript ? transcript.trim() + " " : "";
    r.onresult = (e: any) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      onTranscriptChange(base.current + t);
    };
    r.onerror = (e: any) => setMsg(e.error === "not-allowed" ? "Microphone blocked. Please type your complaint below." : `Voice stopped (${e.error}). You can edit or type below.`);
    r.onend = () => setListening(false);
    try {
      r.start();
      rec.current = r;
      setListening(true);
      setMsg("");
    } catch {
      setMsg("Could not start the microphone. Please type below.");
    }
  }

  const ready = transcript.trim().length >= 5 && Boolean(location);

  return (
    <section aria-labelledby="voice-h" className="space-y-5">
      <div>
        <h2 id="voice-h" className="text-[26px] font-extrabold leading-tight text-[#0A1F44]">Describe the issue</h2>
        <p className="mt-1 text-[17px] text-[#1B2A4A]">Speak in {language.englishName}. We will do the rest.</p>
      </div>

      <Glass radius={28} pad={0}><div className="flex flex-col items-center gap-3.5 py-6">
        <div aria-hidden="true" className="flex h-14 items-center justify-center gap-1">
          {Array.from({ length: 24 }, (_, i) => (
            <span
              key={i}
              className="h-14 w-1.5 origin-center rounded-[3px] bg-[#05572C]"
              style={listening ? { animation: `vgwave ${0.6 + (i % 5) * 0.12}s ease-in-out ${(i % 7) * 0.07}s infinite` } : { transform: "scaleY(.12)", background: "#0A1F44" }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={listening}
          aria-label={listening ? "Stop recording" : "Start recording your complaint"}
          className={`flex h-40 w-40 items-center justify-center rounded-full border-[6px] border-[#0A1F44] shadow-lg transition active:scale-95 ${
            listening ? "animate-[vgpulse_1.2s_infinite] bg-[#05572C] text-white" : "glass-saffron text-[#0A1F44]"
          }`}
        >
          {listening ? (
            <svg aria-hidden="true" width="56" height="56" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
          ) : (
            <svg aria-hidden="true" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></svg>
          )}
        </button>
        <p role="status" aria-live="polite" className="px-4 text-center text-[19px] font-bold text-[#0A1F44]">
          {isSubmitting ? "Analysing your complaint…" : listening ? "Listening… tap to stop" : supported ? `Tap the microphone (${language.nativeName})` : "Type your complaint below"}
        </p>
      </div></Glass>
      {msg && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-base font-semibold text-[#0A1F44]">{msg}</p>}

      <div>
        <label htmlFor="cmp" className="mb-1.5 block text-base font-bold text-[#0A1F44]">Your complaint (edit if needed)</label>
        <textarea
          id="cmp"
          rows={4}
          lang={language.iso639}
          dir={language.dir ?? "ltr"}
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          className="w-full rounded-xl glass-btn p-3 text-[17px] leading-snug text-[#0A1F44]"
        />
      </div>

      {apiError && <p role="alert" className="rounded-xl border-2 border-red-800 bg-red-50 px-3 py-2 text-base font-semibold text-red-900">{apiError}</p>}

      <Glass radius={16} pad={0}><button
        type="button"
        disabled={!ready || isSubmitting || listening}
        onClick={onSubmitComplaint}
        className="min-h-[60px] w-full rounded-2xl bg-[#FF9933]/75 px-4 text-xl font-extrabold text-[#0A1F44] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Please wait…" : "Analyse complaint"}
      </button></Glass>
    </section>
  );
}
