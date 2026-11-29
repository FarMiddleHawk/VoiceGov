"use client";

import { LanguageOption } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */

export function blobToBase64(blob: Blob): Promise<string> {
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

export function isConfirmVoiceCommand(text: string): boolean {
  const normalized = text.trim().toLowerCase();
  if (!normalized || normalized.length > 48) return false;
  return /^(yes|yeah|yep|ok|okay|confirm|confirmed|approve|approved|next|proceed|submit|done|send|file|go ahead|haan|ha|ji|theek hai|sahi|aam|aama|sari|seri|thodar|samarp|உறுதி|ஆம்|ஆமாம்|சரி|தொடரவும்|தொடர்|சமர்ப்பி|சமர்ப்பிக்கவும்|அனுப்பு|हां|हाँ|ठीक है|आगे|भेजें)[\s.!?,]*$/i.test(
    normalized
  );
}

export function isBackVoiceCommand(text: string): boolean {
  const normalized = text.trim().toLowerCase();
  if (!normalized || normalized.length > 32) return false;
  return /^(back|go back|previous|cancel|wapas|peeche|பின்செல்|பின்|திரும்பு|ரத்து)[\s.!?,]*$/i.test(
    normalized
  );
}

export function isSubmitVoiceCommand(text: string): boolean {
  const normalized = text.trim().toLowerCase();
  if (!normalized || normalized.length > 48) return false;
  return /^(analyse|analyze|submit|confirm|next|proceed|send|done|ஆம்|சரி|ஆய்வு|சமர்ப்பி|அனுப்பு)[\s.!?,]*$/i.test(
    normalized
  );
}

export function speakText(
  text: string,
  speechLocale: string,
  callbacks?: { onStart?: () => void; onEnd?: () => void }
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    callbacks?.onEnd?.();
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = speechLocale;
  utterance.onstart = () => callbacks?.onStart?.();
  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = () => callbacks?.onEnd?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function getSpeechRecognitionCtor(): (new () => any) | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export async function transcribeBlobViaApi(
  blob: Blob,
  language: LanguageOption,
  timeoutMs = 20000
): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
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
    const data = (await res.json()) as { transcript?: string; error?: string };
    if (!res.ok || !data.transcript) {
      throw new Error(data.error || "Could not transcribe audio.");
    }
    return data.transcript;
  } finally {
    window.clearTimeout(timer);
  }
}
