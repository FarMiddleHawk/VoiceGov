"use client";

import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { LanguageOption } from "@/lib/types";

interface Props {
  selectedLanguage: LanguageOption;
  onSelect: (language: LanguageOption) => void;
}

export function LanguageGrid({ selectedLanguage, onSelect }: Props) {
  return (
    <section aria-labelledby="language-heading">
      <h2 id="language-heading" className="text-[26px] font-extrabold leading-tight text-[#0A1F44]">
        Choose your language
      </h2>
      <p className="mb-4 mt-1 text-[17px] text-[#1B2A4A]">भाषा चुनें · Tap to continue</p>
      <div className="grid grid-cols-2 gap-2.5">
        {SUPPORTED_LANGUAGES.map((l) => {
          const on = l.code === selectedLanguage.code;
          return (
            <button
              key={l.code}
              type="button"
              lang={l.iso639}
              dir={l.dir ?? "ltr"}
              aria-pressed={on}
              onClick={() => onSelect(l)}
              className={`flex min-h-[84px] flex-col items-start justify-center gap-0.5 rounded-2xl px-3.5 py-2.5 text-left transition active:scale-[0.97] ${
                on ? "border-2 border-[#0A1F44] bg-[#0A1F44] text-white shadow-lg" : "glass-btn text-[#0A1F44]"
              }`}
            >
              <span className="text-[22px] font-bold leading-snug">{l.nativeName}</span>
              <span className="text-[15px]">{l.englishName}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
