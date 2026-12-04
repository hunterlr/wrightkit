/**
 * Builds the <meta name="description"> value for tool pages.
 *
 * Search engines flag pages whose description is a single short clause. The
 * Chinese copy was written as one-sentence `seoDescription` values (~47 chars
 * on average, all 313 pages under 100), while other languages sit at 136-143;
 * Bing Webmaster Tools reports this site-wide as "Meta descriptions on many
 * pages are too short".
 *
 * Rather than hand-writing 287 more Chinese sentences, take the tool's own
 * `intro` (already accurate, written per tool) and keep whole sentences until
 * the description is wide enough, then append a short, always-true tail. The
 * result is unique per page and never claims anything the copy does not say.
 *
 * Widths differ by script: a Chinese character is roughly two Latin characters
 * wide in a SERP snippet, so `zh` targets ~72-84 characters and Latin targets
 * ~135-158.
 */

export type DescriptionLang = "en" | "zh" | "es" | "fr" | "de" | "hi";

const TAILS: Record<DescriptionLang, string> = {
  en: "Free, no sign-up, no install.",
  zh: "免费、无需注册、无需安装，打开即用。",
  es: "Gratis, sin registro y sin instalar nada.",
  fr: "Gratuit, sans inscription et sans installation.",
  de: "Kostenlos, ohne Anmeldung und ohne Installation.",
  hi: "मुफ़्त, बिना साइन-अप और बिना इंस्टॉल।",
};

const LIMITS: Record<DescriptionLang, { min: number; max: number }> = {
  en: { min: 118, max: 158 },
  zh: { min: 74, max: 88 },
  es: { min: 118, max: 158 },
  fr: { min: 118, max: 158 },
  de: { min: 118, max: 158 },
  hi: { min: 118, max: 158 },
};

const CJK_LANGS = new Set<DescriptionLang>(["zh"]);

/** Split into sentences, keeping the terminator with its sentence. */
function sentences(text: string, cjk: boolean): string[] {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (!trimmed) return [];
  const parts = cjk
    ? trimmed.split(/(?<=[。！？；])/)
    : trimmed.split(/(?<=[.!?])\s+/);
  return parts.map((s) => s.trim()).filter(Boolean);
}

function clampToMax(text: string, max: number, cjk: boolean): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  // Cut at a boundary that reads as a finished sentence. A dangling comma is
  // turned into a full stop so a SERP snippet never ends in "……计算，".
  const candidates = cjk
    ? ["。", "！", "？", "；", "，", "、"].map((ch) => ({ index: cut.lastIndexOf(ch), end: 1 }))
    : [". ", "! ", "? ", "; ", ", ", " "].map((ch) => ({ index: cut.lastIndexOf(ch), end: ch.length }));
  for (const c of candidates) {
    if (c.index < max * 0.55) continue;
    let prefix = cut.slice(0, c.index + c.end).trim();
    if (/[，、,;；]$/.test(prefix)) {
      prefix = prefix.slice(0, -1) + (cjk ? "。" : ".");
    }
    return prefix;
  }
  return cut.trim();
}

export function composeDescription({
  lang,
  provided,
  fallback,
  siteDefault,
}: {
  lang: DescriptionLang;
  provided?: string;
  fallback?: string;
  siteDefault: string;
}): string {
  const { min, max } = LIMITS[lang] ?? LIMITS.en;
  const cjk = CJK_LANGS.has(lang);
  const clean = (s?: string) => (s || "").replace(/\s+/g, " ").trim();

  const primary = clean(provided);
  const secondary = clean(fallback);

  // A description that already fills the snippet is used as written.
  if (primary.length >= min) return clampToMax(primary, max, cjk);

  const source = secondary.length > primary.length ? secondary : primary;
  if (!source) return siteDefault;

  if (source.length <= max) {
    // Short but real: pad with the neutral tail rather than inventing detail.
    const withTail = `${source}${cjk ? "" : " "}${TAILS[lang]}`;
    return withTail.length <= max ? withTail : clampToMax(source, max, cjk);
  }

  // Keep whole sentences from the tool's own intro until the width is filled.
  const list = sentences(source, cjk);
  let out = "";
  let used = 0;
  for (const sentence of list) {
    const candidate = out ? `${out}${cjk ? "" : " "}${sentence}` : sentence;
    if (candidate.length > max) break;
    out = candidate;
    used++;
    if (out.length >= min) break;
  }

  // Still short of the snippet width: continue into the next sentence and cut
  // at a punctuation boundary instead of stopping mid-clause.
  if (out.length < min && used < list.length) {
    const rest = list.slice(used).join(cjk ? "" : " ");
    out = clampToMax(`${out}${cjk ? "" : " "}${rest}`, max, cjk);
  }

  if (!out) return clampToMax(source, max, cjk);
  if (out.length >= min) return out;

  const withTail = `${out}${cjk ? "" : " "}${TAILS[lang]}`;
  return withTail.length <= max ? withTail : out;
}
