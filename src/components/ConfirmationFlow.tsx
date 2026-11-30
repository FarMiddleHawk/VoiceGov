"use client";

import { useEffect, useRef, useState } from "react";
import { formatWardDisplay, getUiCopy } from "@/lib/i18n";
import { LanguageOption, LocationInfo, ProcessedGrievance } from "@/lib/types";
import {
  blobToBase64,
  getSpeechRecognitionCtor,
  isBackVoiceCommand,
  isConfirmVoiceCommand,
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
import { Cta, GhostPill, GlassNotice, H1 } from "@/components/ui/Controls";

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Props {
  language: LanguageOption;
  location: LocationInfo;
  transcript: string;
  grievance: ProcessedGrievance;
  onGrievanceChange: (updated: ProcessedGrievance) => void;
  onEditComplaint: () => void;
  onResetAll: () => void;
  voiceAuto: boolean;
  onToggleVoiceAuto: () => void;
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
  onGrievanceChange,
  onEditComplaint,
  onResetAll,
  voiceAuto,
  onToggleVoiceAuto,
}: Props) {
  const copy = getUiCopy(language.code);
  const copyRef = useRef(copy);
  copyRef.current = copy;

  const [step, setStep] = useState(1);
  const [ticket, setTicket] = useState<{ id: string; at: string } | null>(null);
  const [copied, setCopied] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [listeningCmd, setListeningCmd] = useState(false);
  const [processingEdit, setProcessingEdit] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState("");
  const [preferAudioFallback, setPreferAudioFallback] = useState(false);

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const recRef = useRef<any>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const stepRef = useRef(step);
  const grievanceRef = useRef(grievance);

  stepRef.current = step;
  grievanceRef.current = grievance;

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

  const displayWard = formatWardDisplay(
    grievance.ward || location.ward,
    language.code
  );

  function submit() {
    stopSpeaking();
    const code =
      location.city.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "IND";
    setTicket({
      id: `VG-${new Date().getFullYear()}-${code}-${Math.floor(
        100000 + Math.random() * 900000
      )}`,
      at: new Date().toLocaleString(language.speechLocale || "en-IN"),
    });
  }

  function advanceOrSubmit() {
    if (stepRef.current < 3) {
      setStep((s) => Math.min(3, s + 1));
    } else {
      submit();
    }
  }

  useEffect(() => {
    headingRef.current?.focus();
    setVoiceMsg("");
    stopSpeaking();

    if (voiceAuto && !ticket) {
      const promptText =
        step === 1
          ? copyRef.current.step1Speech(
              displayCategory,
              grievance.confirmationPromptInUserLanguage
            )
          : step === 2
            ? copyRef.current.step2Speech(
                displayWard,
                location.authority,
                displayDepartment
              )
            : copyRef.current.step3Speech(
                displayCategory,
                displaySummary,
                displayWard,
                location.authority
              );

      speakText(promptText, language.speechLocale, {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
      });
    }

    return () => {
      recRef.current?.abort?.();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, ticket]);

  async function applyVoiceGrievanceEdit(payload: {
    editInstruction?: string;
    audioBlob?: Blob;
  }) {
    const c = copyRef.current;
    setProcessingEdit(true);
    setVoiceMsg(c.voiceConfirmProcessing);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);

    try {
      const body: Record<string, unknown> = {
        mode: "edit-grievance",
        currentGrievance: grievanceRef.current,
        language,
        location,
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
      const data = (await res.json()) as {
        grievance?: ProcessedGrievance;
        error?: string;
      };
      if (!res.ok || !data.grievance) {
        throw new Error(data.error || c.voiceStoppedMsg);
      }

      onGrievanceChange(data.grievance);
      setVoiceMsg(c.voiceEditConfirmSuccess);

      if (voiceAuto) {
        const nextSummary =
          language.code !== "en" && data.grievance.summaryInUserLanguage
            ? data.grievance.summaryInUserLanguage
            : data.grievance.summary;
        speakText(nextSummary, language.speechLocale, {
          onStart: () => setSpeaking(true),
          onEnd: () => setSpeaking(false),
        });
      }
    } catch (err) {
      setVoiceMsg(
        err instanceof Error && err.name !== "AbortError"
          ? err.message
          : c.voiceStoppedMsg
      );
    } finally {
      window.clearTimeout(timer);
      setProcessingEdit(false);
    }
  }

  async function handleSpokenCommand(text: string) {
    if (isConfirmVoiceCommand(text)) {
      advanceOrSubmit();
      return;
    }
    if (isBackVoiceCommand(text)) {
      if (stepRef.current > 1) {
        setStep((s) => Math.max(1, s - 1));
      } else {
        onEditComplaint();
      }
      return;
    }
    await applyVoiceGrievanceEdit({ editInstruction: text });
  }

  async function startAudioCommandFallback() {
    const c = copyRef.current;
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setListeningCmd(false);
      setVoiceMsg(c.speechBrowserUnsupported);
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
        setListeningCmd(false);

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size < 400) {
          setVoiceMsg(copyRef.current.noAudioCapturedMsg);
          return;
        }

        setProcessingEdit(true);
        setVoiceMsg(copyRef.current.voiceConfirmProcessing);
        try {
          const spoken = await transcribeBlobViaApi(blob, language);
          await handleSpokenCommand(spoken);
        } catch (err) {
          setVoiceMsg(
            err instanceof Error && err.name !== "AbortError"
              ? err.message
              : copyRef.current.voiceStoppedMsg
          );
        } finally {
          setProcessingEdit(false);
        }
      };

      recorderRef.current = recorder;
      recorder.start();
      setListeningCmd(true);
      setVoiceMsg(c.voiceConfirmListening);
    } catch {
      setListeningCmd(false);
      setVoiceMsg(c.micBlockedMsg);
    }
  }

  function toggleVoiceCommand() {
    if (processingEdit) return;
    if (listeningCmd) {
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
        return;
      }
      recRef.current?.stop();
      setListeningCmd(false);
      return;
    }

    stopSpeaking();
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || preferAudioFallback) {
      void startAudioCommandFallback();
      return;
    }

    const r = new Ctor();
    r.lang = language.speechLocale;
    r.interimResults = false;
    r.continuous = false;

    let spoken = "";
    let switched = false;

    r.onresult = (e: any) => {
      for (let i = 0; i < e.results.length; i++) {
        spoken += `${e.results[i][0].transcript} `;
      }
    };

    r.onerror = (e: any) => {
      if (e.error === "network" || e.error === "service-not-allowed") {
        switched = true;
        setPreferAudioFallback(true);
        try {
          r.abort();
        } catch {
          // Ignore abort error
        }
        void startAudioCommandFallback();
        return;
      }
      setListeningCmd(false);
      setVoiceMsg(
        e.error === "not-allowed"
          ? copyRef.current.micBlockedMsg
          : copyRef.current.noSpeechMsg
      );
    };

    r.onend = () => {
      if (switched) return;
      setListeningCmd(false);
      const cleaned = spoken.trim();
      if (cleaned) {
        void handleSpokenCommand(cleaned);
      }
    };

    try {
      r.start();
      recRef.current = r;
      setListeningCmd(true);
      setVoiceMsg(copy.voiceConfirmListening);
    } catch {
      void startAudioCommandFallback();
    }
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

  function toggleListenPrompt(textToSpeak: string) {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    speakText(textToSpeak, language.speechLocale, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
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
            onClick={onResetAll}
          />
        </div>
      </section>
    );
  }

  const currentReadoutText =
    step === 1
      ? grievance.confirmationPromptInUserLanguage
      : step === 2
        ? copy.step2Speech(displayWard, location.authority, displayDepartment)
        : copy.step3Speech(displayCategory, displaySummary, displayWard, location.authority);

  return (
    <section
      aria-label={copy.stepOf3(step)}
      className="ff-screen-in space-y-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex-1">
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
        <GlassChip
          active={voiceAuto}
          onClick={onToggleVoiceAuto}
          contentClassName="px-3 py-1.5 text-[12px] min-h-[36px] flex items-center whitespace-nowrap"
        >
          {voiceAuto ? copy.voiceAutoOnChip : copy.voiceAutoOffChip}
        </GlassChip>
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
            {grievance.issues && grievance.issues.length > 1 ? (
              <div className="flex flex-wrap gap-2">
                {grievance.issues.map((item, idx) => (
                  <LimeBadge key={`${item.category}-${idx}`}>
                    {language.code !== "en" && item.categoryInUserLanguage
                      ? item.categoryInUserLanguage
                      : item.category}
                  </LimeBadge>
                ))}
              </div>
            ) : (
              <LimeBadge>{displayCategory}</LimeBadge>
            )}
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
                  onClick={() => toggleListenPrompt(currentReadoutText)}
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
            <div className="mt-3 flex justify-end">
              <GlassChip
                active={speaking}
                onClick={() => toggleListenPrompt(currentReadoutText)}
                contentClassName="px-3.5 py-1.5 text-[12px] min-h-[36px] flex items-center text-[#17181a]"
              >
                {speaking ? copy.stopAudioChip : copy.listenChip(language)}
              </GlassChip>
            </div>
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
            <p className="mb-3 text-[13px] font-bold uppercase tracking-wide text-[#0f5f37]">
              {copy.step3SummaryHeading}
            </p>
            <LiquiGlass
              radius={22}
              profile="squircle"
              frost={0.16}
              refraction={44}
              bezel={12}
              style={GLASS_PILL_VARS}
              className="mb-3.5 w-full"
              contentClassName="p-4"
            >
              <Row k={copy.categoryKey} v={displayCategory} />
              <Row k={copy.summaryKey} v={displaySummary} />
              <Row k={copy.wardAndBodyKey} v={`${displayWard}, ${location.authority}`} />
              <Row k={copy.departmentKey} v={displayDepartment} />
            </LiquiGlass>
            <p className="text-[14px] font-medium text-[#17181a]/75">
              {copy.finalLanguageLine(language)}
            </p>
            <div className="mt-3 flex justify-end">
              <GlassChip
                active={speaking}
                onClick={() => toggleListenPrompt(currentReadoutText)}
                contentClassName="px-3.5 py-1.5 text-[12px] min-h-[36px] flex items-center text-[#17181a]"
              >
                {speaking ? copy.stopAudioChip : copy.listenChip(language)}
              </GlassChip>
            </div>
          </>
        )}
      </GlassCard>

      {/* Hands-free Voice Confirmation & Voice Edit Control */}
      <GlassCard radius={28} contentClassName="flex items-center gap-3.5 p-4">
        <GlassActionOrb
          sizeClass="w-14 h-14"
          onClick={toggleVoiceCommand}
          ariaLabel={listeningCmd ? copy.micStopAria : copy.voiceConfirmPrompt}
          style={{
            animation: listeningCmd ? "vgglow 1.3s infinite" : undefined,
          }}
        >
          {listeningCmd ? (
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="3" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="9" y="3" width="6" height="12" rx="3" />
              <path d="M5 11a7 7 0 0014 0M12 18v3" />
            </svg>
          )}
        </GlassActionOrb>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-bold leading-snug text-[#17181a]">
            {processingEdit
              ? copy.voiceConfirmProcessing
              : listeningCmd
                ? copy.voiceConfirmListening
                : copy.voiceConfirmPrompt}
          </p>
        </div>
      </GlassCard>

      {voiceMsg && <GlassNotice>{voiceMsg}</GlassNotice>}

      <Cta
        label={step === 3 ? copy.submitGrievanceCta : copy.confirmAndNextCta}
        disabled={processingEdit || listeningCmd}
        onClick={advanceOrSubmit}
      />
      <GhostPill onClick={step > 1 ? () => setStep(step - 1) : onEditComplaint}>
        {step > 1 ? copy.backBtn : copy.editComplaintBtn}
      </GhostPill>
    </section>
  );
}
