"use client";

import { Glass } from "@/components/Glass";

import { useState } from "react";
import { ConfirmationFlow } from "@/components/ConfirmationFlow";
import { LanguageGrid } from "@/components/LanguageGrid";
import { LocationDetector } from "@/components/LocationDetector";
import { MapPicker } from "@/components/MapPicker";
import { VoiceIntake } from "@/components/VoiceIntake";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { LanguageOption, LocationInfo, ProcessedGrievance } from "@/lib/types";

type Screen = "language" | "map" | "voice";

export function VoiceGovApp() {
  const [screen, setScreen] = useState<Screen>("language");
  const [language, setLanguage] = useState<LanguageOption>(SUPPORTED_LANGUAGES[0]);
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [transcript, setTranscript] = useState("");
  const [grievance, setGrievance] = useState<ProcessedGrievance | null>(null);
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  async function submitComplaint() {
    if (!location) return;
    setBusy(true);
    setApiError(null);
    try {
      const res = await fetch("/api/process-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: transcript.trim(), language, location }),
      });
      const data = (await res.json()) as { grievance?: ProcessedGrievance; error?: string };
      if (!res.ok || !data.grievance) throw new Error(data.error || "Failed to process grievance. Please try again.");
      setGrievance(data.grievance);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : "Network error while contacting /api/process-voice.");
    } finally {
      setBusy(false);
    }
  }

  const back = grievance ? null : screen === "map" ? () => setScreen("language") : screen === "voice" ? () => setScreen("map") : null;
  const outline = "min-h-[52px] rounded-xl glass-btn px-4 text-lg font-bold text-[#0A1F44]";

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col">
      <header className="no-print glass sticky top-0 z-[1000] rounded-b-3xl text-[#0A1F44]">
        <div className="flex items-center gap-3 px-4 py-3">
          {back && (
            <button type="button" onClick={back} aria-label="Go back" className="flex h-12 w-12 items-center justify-center rounded-xl glass-btn">
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
          )}
          <div className="min-w-0 flex-1">
            <h1 id="main-content" tabIndex={-1} className="text-[22px] font-extrabold leading-tight">VoiceGov</h1>
            <p className="text-sm">Citizen Grievance Portal · India</p>
          </div>
          {screen !== "language" && <span className="rounded-lg bg-white px-2.5 py-1.5 text-[15px] font-bold text-[#0A1F44]">{language.nativeName}</span>}
        </div>
        <div className="flex h-1.5"><i className="flex-1 bg-[#FF9933]" /><i className="flex-1 bg-white" /><i className="flex-1 bg-[#05572C]" /></div>
      </header>

      <main className="flex-1 space-y-5 px-4 pb-8 pt-5">
        {grievance && location ? (
          <ConfirmationFlow
            language={language}
            location={location}
            transcript={transcript}
            grievance={grievance}
            onEditComplaint={() => setGrievance(null)}
            onResetAll={() => {
              setTranscript("");
              setGrievance(null);
              setApiError(null);
              setScreen("language");
            }}
          />
        ) : screen === "language" ? (
          <LanguageGrid selectedLanguage={language} onSelect={(l) => { setLanguage(l); setApiError(null); setScreen("map"); }} />
        ) : screen === "map" ? (
          <>
            <div>
              <h2 className="text-[26px] font-extrabold leading-tight text-[#0A1F44]">Stand near the issue</h2>
              <p className="mt-1 text-[17px] text-[#1B2A4A]">Confirm the detected location, or tap the map to move the pin.</p>
            </div>
            <MapPicker location={location} onLocationChange={(l) => { setLocation(l); setApiError(null); }} />
            <details className="rounded-2xl glass p-3">
              <summary className="min-h-[44px] cursor-pointer py-2 text-base font-bold text-[#0A1F44]">Can&apos;t use the map? Choose city and ward manually</summary>
              <LocationDetector location={location} onLocationChange={setLocation} />
            </details>
            <Glass radius={16} pad={0}><button type="button" disabled={!location} onClick={() => setScreen("voice")} className="min-h-[60px] w-full rounded-2xl bg-[#FF9933]/75 px-4 text-xl font-extrabold text-[#0A1F44] disabled:cursor-not-allowed disabled:opacity-50">
              Confirm location
            </button></Glass>
          </>
        ) : (
          <>
            {location && (
              <Glass radius={20} pad={14}><section aria-label="Issue location" className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-extrabold text-[#0A1F44]">{location.ward}</p>
                  <p className="text-sm text-[#1B2A4A]">{location.authorityShort}</p>
                </div>
                <button type="button" onClick={() => setScreen("map")} className={outline + " !min-h-[48px] !text-base"}>Change</button>
              </section></Glass>
            )}
            <VoiceIntake language={language} location={location} transcript={transcript} onTranscriptChange={setTranscript} onSubmitComplaint={submitComplaint} isSubmitting={busy} apiError={apiError} />
          </>
        )}
      </main>
    </div>
  );
}
