"use client";

import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { getUiCopy } from "@/lib/i18n";
import { LanguageOption } from "@/lib/types";
import { GLASS_PILL_VARS, LiquiGlass } from "@/components/ui/glass";
import { H1, Sub } from "@/components/ui/Controls";

const ACTIVE = {
  "--lq-tint": "rgba(220, 247, 194, 0.88)",
  "--lq-tint-deep": "rgba(182, 236, 148, 0.6)",
  "--lq-rim-hi": "rgba(255, 255, 255, 0.98)",
  "--lq-rim-lo": "rgba(47, 198, 122, 0.45)",
  boxShadow: "0 8px 22px rgba(47, 198, 122, 0.2)",
};

export function LanguageGrid({
  selectedLanguage,
  onSelect,
}: {
  selectedLanguage: LanguageOption;
  onSelect: (l: LanguageOption) => void;
}) {
  const copy = getUiCopy(selectedLanguage.code);

  return (
    <section aria-labelledby="language-heading" className="ff-screen-in">
      <div id="language-heading">
        <H1>{copy.chooseLanguageTitle}</H1>
        <Sub>{copy.chooseLanguageSub}</Sub>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        {SUPPORTED_LANGUAGES.map((l) => {
          const on = l.code === selectedLanguage.code;
          return (
            <LiquiGlass
              key={l.code}
              radius={24}
              profile="squircle"
              frost={0.16}
              refraction={52}
              bezel={14}
              specular={0.97}
              dispersion={0.07}
              onClick={() => onSelect(l)}
              onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
                if (e.key === "Enter") onSelect(l);
                if (e.key === " ") {
                  e.preventDefault();
                  onSelect(l);
                }
              }}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              lang={l.iso639}
              style={on ? ACTIVE : GLASS_PILL_VARS}
              className="cursor-pointer select-none transition-transform active:scale-[0.97]"
              contentClassName="flex min-h-[84px] flex-col justify-center gap-0.5 px-4 py-3 text-left"
            >
              <span
                dir={l.dir ?? "ltr"}
                className="text-[20px] font-bold leading-snug text-[#17181a]"
              >
                {l.nativeName}
              </span>
              <span className="text-[13px] font-medium text-[#17181a]/70">
                {l.englishName}
              </span>
            </LiquiGlass>
          );
        })}
      </div>
    </section>
  );
}
