"use client";

import { Glass } from "@/components/Glass";

import { useState } from "react";
import { LanguageOption, LocationInfo, ProcessedGrievance } from "@/lib/types";

interface Props {
  language: LanguageOption;
  location: LocationInfo;
  transcript: string;
  grievance: ProcessedGrievance;
  onEditComplaint: () => void;
  onResetAll: () => void;
}

const btn = "min-h-[60px] w-full rounded-2xl px-4 text-xl font-extrabold";
const Label = ({ children }: { children: React.ReactNode }) => (
  <div className="text-base font-bold text-[#05572C]">{children}</div>
);

export function ConfirmationFlow({ language, location, transcript, grievance, onEditComplaint, onResetAll }: Props) {
  const [step, setStep] = useState(1);
  const [ticket, setTicket] = useState<{ id: string; at: string } | null>(null);
  const [copied, setCopied] = useState("");

  function submit() {
    // TODO: POST the confirmed grievance to the municipal system / database and use the id it returns
    const code = location.city.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "IND";
    const id = `VG-${new Date().getFullYear()}-${code}-${Math.floor(100000 + Math.random() * 900000)}`;
    setTicket({ id, at: new Date().toLocaleString("en-IN") });
  }

  async function copy() {
    if (!ticket) return;
    const text = `VoiceGov Grievance Ticket\nID: ${ticket.id}\nCategory: ${grievance.category}\nDepartment: ${grievance.department}\nWard: ${location.ward}, ${location.authority}\nSummary: ${grievance.summary}\nFiled: ${ticket.at}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Receipt copied.");
    } catch {
      setCopied("Copy blocked. Use Print instead.");
    }
  }

  if (ticket) {
    return (
      <section aria-label="Grievance receipt" className="space-y-4 print-only-card">
        <div className="text-center">
          <div className="mx-auto mb-2.5 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#05572C] text-white">
            <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
          </div>
          <h2 className="text-[26px] font-extrabold text-[#0A1F44]">Grievance submitted</h2>
        </div>
        <Glass radius={24} pad={0}><div className="overflow-hidden rounded-3xl">
          <div className="bg-[#0A1F44]/90 px-4 py-3 text-base font-bold text-white">Official Grievance Ticket</div>
          <div className="flex h-1.5"><i className="flex-1 bg-[#FF9933]" /><i className="flex-1 bg-white" /><i className="flex-1 bg-[#05572C]" /></div>
          <dl className="space-y-2.5 p-4 text-[#0A1F44]">
            <div><dt className="text-base font-bold text-[#1B2A4A]">Ticket ID</dt><dd className="break-all text-[28px] font-extrabold tracking-wide">{ticket.id}</dd></div>
            <div><dt className="text-base font-bold text-[#1B2A4A]">Category</dt><dd className="text-lg font-bold">{grievance.category}</dd></div>
            <div><dt className="text-base font-bold text-[#1B2A4A]">Department</dt><dd className="text-lg font-bold">{grievance.department}</dd></div>
            <div><dt className="text-base font-bold text-[#1B2A4A]">Ward and body</dt><dd className="text-lg font-bold">{location.ward}, {location.authority}</dd></div>
            <div><dt className="text-base font-bold text-[#1B2A4A]">Summary</dt><dd className="text-base">{grievance.summary}</dd></div>
            <div><dt className="text-base font-bold text-[#1B2A4A]">Filed</dt><dd className="text-base">{ticket.at}</dd></div>
            <div><dt className="text-base font-bold text-[#1B2A4A]">Status</dt><dd><span className="inline-block rounded-full bg-[#05572C] px-3.5 py-1.5 text-base font-bold text-white">Registered</span></dd></div>
          </dl>
        </div></Glass>
        <div className="no-print space-y-2.5">
          <button type="button" onClick={copy} className={`${btn} glass-btn text-[#0A1F44] !text-lg`}>Copy receipt</button>
          <button type="button" onClick={() => window.print()} className={`${btn} glass-btn text-[#0A1F44] !text-lg`}>Print receipt</button>
          <p role="status" className="text-center text-base font-semibold text-[#0A1F44]">{copied}</p>
          <button type="button" onClick={onResetAll} className={`${btn} glass-saffron text-[#0A1F44]`}>File another grievance</button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Confirm your grievance" className="space-y-4">
      <div className="text-[17px] font-bold text-[#0A1F44]">Step {step} of 3</div>
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((n) => <div key={n} className={`h-2 flex-1 rounded ${n <= step ? "bg-[#05572C]" : "bg-white/80"}`} />)}
      </div>

      <Glass radius={24} pad={18}><div className="text-[#0A1F44]">
        {step === 1 && (
          <>
            <h2 className="mb-3 text-[22px] font-extrabold">Issue category &amp; summary</h2>
            <span className="mb-3 inline-block rounded-full bg-[#0A1F44] px-3.5 py-1.5 text-base font-bold text-white">{grievance.category}</span>
            <p className="text-lg leading-normal">{grievance.summary}</p>
            <p lang={language.iso639} dir={language.dir ?? "ltr"} className="mt-3 rounded-xl bg-[#FFF3E4]/80 p-3 text-lg font-semibold">{grievance.confirmationPromptInUserLanguage}</p>
          </>
        )}
        {step === 2 && (
          <>
            <h2 className="mb-3 text-[22px] font-extrabold">Detected ward &amp; municipal body</h2>
            <Label>Ward</Label><div className="mb-2.5 text-[19px] font-extrabold">{location.ward}</div>
            <Label>Municipal body</Label><div className="mb-2.5 text-[19px] font-extrabold">{location.authority}</div>
            <Label>Department</Label><div className="text-[19px] font-extrabold">{grievance.department}</div>
          </>
        )}
        {step === 3 && (
          <>
            <h2 className="mb-3 text-[22px] font-extrabold">Final submit</h2>
            <p className="mb-2.5 text-lg leading-normal">Submit this <b>{grievance.category}</b> grievance to <b>{location.ward}</b>, {location.authority}?</p>
            <p className="text-base text-[#1B2A4A]">Language: {language.nativeName} ({language.englishName}). You will get a Ticket ID.</p>
          </>
        )}
      </div></Glass>

      <button type="button" onClick={() => (step < 3 ? setStep(step + 1) : submit())} className={`${btn} glass-saffron text-[#0A1F44]`}>
        {step === 3 ? "Submit grievance" : "Confirm & Next"}
      </button>
      <button type="button" onClick={step > 1 ? () => setStep(step - 1) : onEditComplaint} className={`${btn} glass-btn text-[#0A1F44] !min-h-[52px] !text-lg`}>
        {step > 1 ? "Back" : "Edit complaint"}
      </button>
      <span className="sr-only">{transcript}</span>
    </section>
  );
}
