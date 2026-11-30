import { UiCopy, UiStringMap } from "./i18n-types";
import { TRANSLATIONS_GROUP_1 } from "./translations/group1";
import { TRANSLATIONS_GROUP_2 } from "./translations/group2";
import { TRANSLATIONS_GROUP_3 } from "./translations/group3";
import { LanguageOption } from "./types";

export type { UiCopy, UiStringMap };

const ALL_TRANSLATIONS: Record<string, UiStringMap> = {
  ...TRANSLATIONS_GROUP_1,
  ...TRANSLATIONS_GROUP_2,
  ...TRANSLATIONS_GROUP_3,
};

function interpolate(tpl: string, vars: Record<string, string | number>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : ""
  );
}

export function getUiCopy(languageCode: string): UiCopy {
  const base = ALL_TRANSLATIONS[languageCode] ?? TRANSLATIONS_GROUP_1.en;

  return {
    ...base,
    describeSub: (lang: LanguageOption) =>
      interpolate(base.describeSubTpl, {
        lang: lang.englishName,
        native: lang.nativeName,
      }),
    tapToSpeakStatus: (lang: LanguageOption) =>
      interpolate(base.tapToSpeakTpl, {
        lang: lang.englishName,
        native: lang.nativeName,
      }),
    complaintPlaceholder: (lang: LanguageOption) =>
      interpolate(base.complaintPlaceholderTpl, {
        lang: lang.englishName,
        native: lang.nativeName,
      }),
    loadedSampleMsg: (lang: LanguageOption) =>
      interpolate(base.loadedSampleTpl, {
        lang: lang.englishName,
        native: lang.nativeName,
      }),
    recordingAudioMsg: (lang: LanguageOption) =>
      interpolate(base.recordingAudioTpl, {
        lang: lang.englishName,
        native: lang.nativeName,
      }),
    transcribingAudioMsg: (lang: LanguageOption) =>
      interpolate(base.transcribingAudioTpl, {
        lang: lang.englishName,
        native: lang.nativeName,
      }),
    stepOf3: (step: number) => interpolate(base.stepOf3Tpl, { step }),
    listenChip: (lang: LanguageOption) =>
      interpolate(base.listenTpl, {
        lang: lang.englishName,
        native: lang.nativeName,
      }),
    step1Speech: (category: string, prompt: string) =>
      interpolate(base.step1SpeechTpl, { category, prompt }),
    step2Speech: (ward: string, authority: string, department: string) =>
      interpolate(base.step2SpeechTpl, { ward, authority, department }),
    step3Speech: (
      category: string,
      summary: string,
      ward: string,
      authority: string
    ) =>
      interpolate(base.step3SpeechTpl, {
        category,
        summary,
        ward,
        authority,
      }),
    finalLanguageLine: (lang: LanguageOption) =>
      interpolate(base.finalLanguageTpl, {
        lang: lang.englishName,
        native: lang.nativeName,
      }),
  };
}

export function formatWardDisplay(ward: string, languageCode: string): string {
  if (languageCode === "en") return ward;
  const map = ALL_TRANSLATIONS[languageCode];
  if (!map) return ward;
  return ward
    .replace(/\bWard\b/gi, map.wardWord)
    .replace(/\bDivision\b/gi, map.divisionWord)
    .replace(/\bCircle\b/gi, map.circleWord)
    .replace(/\bZone\b/gi, map.zoneWord);
}
