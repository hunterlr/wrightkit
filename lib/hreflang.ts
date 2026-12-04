import { SITE_URL } from './site';

const ALL_LANGS = ['en', 'es', 'hi', 'fr', 'de', 'zh'] as const;
type Lang = typeof ALL_LANGS[number];

function langPrefix(lang: Lang): string {
  return lang === 'en' ? '' : `/${lang}`;
}

export function makeAlternates(lang: string, path: string) {
  const langs: Record<string, string> = {};
  for (const l of ALL_LANGS) {
    langs[l] = `${SITE_URL}${langPrefix(l as Lang)}${path}`;
  }
  // x-default: always point to English version (default/fallback)
    langs['x-default'] = `${SITE_URL}${langPrefix('en' as Lang)}${path}`;
  return {
    canonical: `${SITE_URL}${langPrefix(lang as Lang)}${path}`,
    languages: langs,
  };
}
