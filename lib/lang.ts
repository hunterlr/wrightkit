export type SupportedLang = "en" | "zh";

export const supportedLangs: SupportedLang[] = ["en", "zh"];
export const allLangs = ["en", "zh", "es", "fr", "de", "pt"];

export function isValidLang(lang: string): lang is SupportedLang {
  return supportedLangs.includes(lang as SupportedLang);
}

export function getLangPrefix(lang: string): string {
  return lang === "en" ? "" : `/${lang}`;
}
