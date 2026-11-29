"use client";

import { useEffect, useRef, useState } from "react";
import { formatWardDisplay, getUiCopy } from "@/lib/i18n";
import { LanguageOption, LocationInfo, ProcessedGrievance } from "@/lib/types";
import {
  GlassCard,
  GlassChip,
  GLASS_PILL_VARS,
  LimeBadge,
  LiquiGlass,
} from "@/components/ui/glass";
import { Cta, GhostPill, GlassNotice, H1 } from "@/components/ui/Controls";

interface Props {
  language: LanguageOption;
  location: LocationInfo;
  transcript: string;
  grievance: ProcessedGrievance;
  onEditComplaint: () => void;
  onResetAll: () => void;
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="mb-3 last:mb-0">
    <div className="text-[12px] font-bold uppercase tracking-wide text-[#0f5f37]">
      {k}
    </div>
    <div className="text-[17px] font-bold leading-snug tracking-[-0.01em] text-[#17181a]">
      {v}
    </div>
  </div>
);

export function ConfirmationFlow({
  language,
  location,
  grievance,
  onEditComplaint,
  onResetAll,
}: Props) {
  const copy = getUiCopy(language.code);
  const [step, setStep] = useState(1);
  const [ticket, setTicket] = useState<{ id: string; at: string } | null>(null);
  const [copied, setCopied] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  const displayCategory =
    language.code !== "en" && grievance.categoryInUserLanguage
      ? grievance.categoryInUserLanguage
      : grievance.category;

  const displayDepartment =
    language.code !== "en" && grievance.departmentInUserLanguage
      ? grievance.departmentInUserLanguage
      : grievance.department;

  const displaySummary =
    language.code !== "en" && grievance.summaryInUserLanguage
      ? grievance.summaryInUserLanguage
      : grievance.summary;

  const displayWard = formatWardDisplay(location.ward, language.code);

  useEffect(() => {
    headingRef.current?.focus();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [step, ticket]);

  function submit() {
    const code =
      location.city.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "IND";
    setTicket({
      id: `VG-${new Date().getFullYear()}-${code}-${Math.floor(
        100000 + Math.random() * 900000
      )}`,
      at: new Date().toLocaleString(language.code === "ta" ? "ta-IN" : "en-IN"),
    });
  }

  async function copyReceipt() {
    if (!ticket) return;
    const text = `VoiceGov Grievance Ticket\nID: ${ticket.id}\n${copy.categoryKey}: ${displayCategory}\n${copy.departmentKey}: ${displayDepartment}\n${copy.wardAndBodyKey}: ${displayWard}, ${location.authority}\n${copy.summaryKey}: ${displaySummary}\n${copy.filedKey}: ${ticket.at}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(copy.copiedMsg);
    } catch {
      setCopied(copy.copyBlockedMsg);
    }
  }

  function toggleListenPrompt() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      grievance.confirmationPromptInUserLanguage
    );
    u.lang = language.speechLocale;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  }

  if (ticket) {
    return (
      <section aria-label={copy.submittedTitle} className="ff-screen-in space-y-5">
        <div className="text-center">
          <div
            className="mx-auto mb-3 flex h-[72px] w-[72px] items-center justify-center rounded-full text-white shadow-[0_0_24px_rgba(47,198,122,0.5)]"
            style={{ background: "linear-gradient(135deg, #2fd88a, #b5ea5e)" }}
          >
            <svg
              aria-hidden="true"
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
          <H1>{copy.submittedTitle}</H1>
        </div>
        <GlassCard radius={36} contentClassName="p-5">
          <LimeBadge>{copy.officialTicketBadge}</LimeBadge>
          <div className="mt-3 text-[12px] font-bold uppercase tracking-wide text-[#0f5f37]">
            {copy.ticketIdKey}
          </div>
          <div className="mb-4 break-all text-[27px] font-extrabold tracking-[-0.02em] text-[#17181a]">
            {ticket.id}
          </div>
          <Row k={copy.categoryKey} v={displayCategory} />
          <Row k={copy.departmentKey} v={displayDepartment} />
          <Row k={copy.wardAndBodyKey} v={`${displayWard}, ${location.authority}`} />
          <Row k={copy.summaryKey} v={displaySummary} />
          <Row k={copy.filedKey} v={ticket.at} />
          <LimeBadge>{copy.registeredBadge}</LimeBadge>
        </GlassCard>
        <div className="no-print space-y-2.5">
          <GhostPill onClick={copyReceipt}>{copy.copyReceiptBtn}</GhostPill>
          <GhostPill onClick={() => window.print()}>{copy.printReceiptBtn}</GhostPill>
          {copied && <GlassNotice className="text-center">{copied}</GlassNotice>}
          <Cta
            label={copy.fileAnotherCta}
            hintPrefix={copy.slideHintPrefix}
            onClick={onResetAll}
          />
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={copy.stepOf3(step)}
      className="ff-screen-in space-y-5"
    >
      <div>
        <div className="text-[13px] font-bold text-[#17181a]/70">
          {copy.stepOf3(step)}
        </div>
        <div className="mt-2 flex gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-2 flex-1 rounded-full"
              style={{
                background:
                  n <= step
                    ? "linear-gradient(90deg, #2fd88a, #b5ea5e)"
                    : "rgba(23,24,26,0.12)",
              }}
            />
          ))}
        </div>
      </div>

      <GlassCard radius={36} contentClassName="p-5">
        {step === 1 && (
          <>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mb-3 text-[24px] font-bold leading-tight tracking-[-0.025em] outline-none"
            >
              {copy.step1Title}
            </h2>
            <LimeBadge>{displayCategory}</LimeBadge>
            <p className="mt-3 text-[16px] leading-relaxed text-[#17181a]">
              {displaySummary}
            </p>
            <LiquiGlass
              radius={22}
              profile="squircle"
              frost={0.16}
              refraction={44}
              bezel={12}
              style={GLASS_PILL_VARS}
              className="mt-3.5 w-full"
              contentClassName="p-3.5 space-y-2.5"
            >
              <p
                lang={language.iso639}
                dir={language.dir ?? "ltr"}
                className="text-[16px] font-semibold leading-snug text-[#17181a]"
              >
                {grievance.confirmationPromptInUserLanguage}
              </p>
              <div className="flex justify-end">
                <GlassChip
                  active={speaking}
                  onClick={toggleListenPrompt}
                  contentClassName="px-3.5 py-1.5 text-[12px] min-h-[36px] flex items-center text-[#17181a]"
                >
                  {speaking ? copy.stopAudioChip : copy.listenChip(language)}
                </GlassChip>
              </div>
            </LiquiGlass>
          </>
        )}
        {step === 2 && (
          <>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mb-3 text-[24px] font-bold leading-tight tracking-[-0.025em] outline-none"
            >
              {copy.step2Title}
            </h2>
            <Row k={copy.wardKey} v={displayWard} />
            <Row k={copy.municipalBodyKey} v={location.authority} />
            <Row k={copy.departmentKey} v={displayDepartment} />
          </>
        )}
        {step === 3 && (
          <>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mb-3 text-[24px] font-bold leading-tight tracking-[-0.025em] outline-none"
            >
              {copy.step3Title}
            </h2>
            <p className="mb-2 text-[16px] leading-relaxed">
              {copy.finalSubmitPrompt(
                displayCategory,
                displayWard,
                location.authority
              )}
            </p>
            <p className="text-[14px] font-medium text-[#17181a]/75">
              {copy.finalLanguageLine(language)}
            </p>
          </>
        )}
      </GlassCard>

      <Cta
        label={step === 3 ? copy.submitGrievanceCta : copy.confirmAndNextCta}
        hintPrefix={copy.slideHintPrefix}
        onClick={() => (step < 3 ? setStep(step + 1) : submit())}
      />
      <GhostPill onClick={step > 1 ? () => setStep(step - 1) : onEditComplaint}>
        {step > 1 ? copy.backBtn : copy.editComplaintBtn}
      </GhostPill>
    </section>
  );
}
