"use client";

import { useEffect, useState } from "react";
import { ConfirmationFlow } from "@/components/ConfirmationFlow";
import { LanguageGrid } from "@/components/LanguageGrid";
import { LocationDetector } from "@/components/LocationDetector";
import { MapPicker } from "@/components/MapPicker";
import { VoiceIntake } from "@/components/VoiceIntake";
import {
  GlassBackButton,
  GlassCard,
  GlassChip,
  LimeBadge,
  LiquiThemeProvider,
} from "@/components/ui/glass";
import { Cta, GhostPill, H1, Sub } from "@/components/ui/Controls";
import { formatWardDisplay, getUiCopy } from "@/lib/i18n";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { LanguageOption, LocationInfo, ProcessedGrievance } from "@/lib/types";

type Screen = "language" | "map" | "voice";

const liquiTheme = {
  glass: {
    material: "auto",
    profile: "squircle",
    frost: 0.16,
    dispersion: 0.07,
    saturation: 1.5,
  },
  light: { accent: "#2fc67a" },
};

export function VoiceGovApp() {
  const [screen, setScreen] = useState<Screen>("language");
  const [language, setLanguage] = useState<LanguageOption>(SUPPORTED_LANGUAGES[0]);
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [transcript, setTranscript] = useState("");
  const [grievance, setGrievance] = useState<ProcessedGrievance | null>(null);
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [voiceAuto, setVoiceAuto] = useState(true);

  const copy = getUiCopy(language.code);

  useEffect(() => {
    document.documentElement.lang = language.iso639;
    document.documentElement.dir = language.dir ?? "ltr";
  }, [language.iso639, language.dir]);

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
      const data = (await res.json()) as {
        grievance?: ProcessedGrievance;
        error?: string;
      };
      if (!res.ok || !data.grievance)
        throw new Error(
          data.error || "Failed to process grievance. Please try again."
        );
      setGrievance(data.grievance);
    } catch (e) {
      setApiError(
        e instanceof Error
          ? e.message
          : "Network error while contacting /api/process-voice."
      );
    } finally {
      setBusy(false);
    }
  }

  const back = grievance
    ? null
    : screen === "map"
      ? () => setScreen("language")
      : screen === "voice"
        ? () => setScreen("map")
        : null;

  return (
    <LiquiThemeProvider theme={liquiTheme}>
      <div className="relative min-h-dvh w-full overflow-x-clip">
        <div className="ff-aurora" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="relative z-10">
          <main
            className="mx-auto w-full px-5 pb-10 pt-6"
            style={{ maxWidth: "460px" }}
          >
            <header className="no-print mb-5 flex items-center justify-between gap-3">
              {back ? (
                <GlassBackButton onClick={back} ariaLabel={copy.goBack} />
              ) : (
                <div className="h-12 w-12" aria-hidden="true" />
              )}
              <h1
                id="main-content"
                tabIndex={-1}
                className="text-[20px] font-extrabold tracking-[-0.02em] text-[#17181a]"
              >
                {copy.appBrand}
              </h1>
              {screen !== "language" ? (
                <LimeBadge>{language.nativeName}</LimeBadge>
              ) : (
                <div className="h-12 w-12" aria-hidden="true" />
              )}
            </header>

            {grievance && location ? (
              <ConfirmationFlow
                language={language}
                location={location}
                transcript={transcript}
                grievance={grievance}
                onGrievanceChange={(updated) => {
                  setGrievance(updated);
                  if (updated.ward && updated.ward !== location.ward) {
                    setLocation({ ...location, ward: updated.ward });
                  }
                }}
                onEditComplaint={() => setGrievance(null)}
                onResetAll={() => {
                  setTranscript("");
                  setGrievance(null);
                  setApiError(null);
                  setScreen("language");
                }}
                voiceAuto={voiceAuto}
                onToggleVoiceAuto={() => setVoiceAuto((v) => !v)}
              />
            ) : screen === "language" ? (
              <LanguageGrid
                selectedLanguage={language}
                onSelect={(l) => {
                  setLanguage(l);
                  setApiError(null);
                  setScreen("map");
                }}
              />
            ) : screen === "map" ? (
              <section className="ff-screen-in space-y-5">
                <div>
                  <H1>{copy.standNearTitle}</H1>
                  <Sub>{copy.standNearSub}</Sub>
                </div>
                <MapPicker
                  languageCode={language.code}
                  location={location}
                  onLocationChange={(l) => {
                    setLocation(l);
                    setApiError(null);
                  }}
                />
                <GhostPill
                  ariaExpanded={showManual}
                  ariaControls="manual-ward-panel"
                  onClick={() => setShowManual((v) => !v)}
                >
                  {showManual ? copy.hideManualPicker : copy.openManualPicker}
                </GhostPill>
                {showManual && (
                  <div id="manual-ward-panel" className="ff-screen-in">
                    <GlassCard radius={30} contentClassName="p-4">
                      <LocationDetector
                        embedded
                        languageCode={language.code}
                        location={location}
                        onLocationChange={(l) => {
                          setLocation(l);
                          setApiError(null);
                          setShowManual(false);
                        }}
                      />
                    </GlassCard>
                  </div>
                )}
                <Cta
                  label={copy.confirmLocationCta}
                  disabled={!location}
                  onClick={() => setScreen("voice")}
                />
              </section>
            ) : (
              <div className="space-y-5">
                {location && (
                  <GlassCard
                    radius={28}
                    contentClassName="flex items-center gap-3 p-4"
                    aria-label="Issue location"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] font-bold tracking-[-0.01em] text-[#17181a]">
                        {formatWardDisplay(location.ward, language.code)}
                      </p>
                      <p className="text-[13px] font-medium text-[#17181a]/75">
                        {location.authorityShort}
                      </p>
                    </div>
                    <GlassChip
                      onClick={() => setScreen("map")}
                      contentClassName="px-4 py-2 text-[14px] min-h-[44px] flex items-center text-[#17181a]"
                    >
                      {copy.changeLocation}
                    </GlassChip>
                  </GlassCard>
                )}
                <VoiceIntake
                  language={language}
                  location={location}
                  transcript={transcript}
                  onTranscriptChange={setTranscript}
                  onSubmitComplaint={submitComplaint}
                  isSubmitting={busy}
                  apiError={apiError}
                  voiceAuto={voiceAuto}
                  onToggleVoiceAuto={() => setVoiceAuto((v) => !v)}
                />
              </div>
            )}
          </main>
        </div>
      </div>
    </LiquiThemeProvider>
  );
}
