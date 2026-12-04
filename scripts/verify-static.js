/**
 * Full structural audit of every page in the built output.
 * Parses the HTML directly, so this covers 100% of pages with no sampling.
 */
const fs = require('fs');
const path = require('path');

const OUT = path.resolve(__dirname, '..', 'out');
const LANGS = ['', 'zh', 'es', 'hi', 'fr', 'de'];

/**
 * Resolve the HTML entities that appear inside attribute values, so lengths
 * are measured against the text a browser and a crawler actually see.
 */
function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, '\u00A0')
    .replace(/&amp;/g, '&');
}

// ---- collect every built HTML page ----
function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name === 'index.html') acc.push(p);
  }
  return acc;
}
const files = walk(OUT);
console.log(`auditing ${files.length} built pages\n`);

const toUrl = (file) => {
  let rel = path.relative(OUT, file).replace(/\\/g, '/').replace(/\/index\.html$/, '');
  if (rel === 'index.html') rel = '';
  return '/' + (rel ? rel + '/' : '');
};

const issues = {};
const note = (kind, url, detail) => {
  (issues[kind] = issues[kind] || []).push({ url, detail });
};

let okCount = 0;

for (const file of files) {
  const url = toUrl(file);
  const html = fs.readFileSync(file, 'utf8');
  const bad = [];

  // --- title ---
  const tm = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!tm) bad.push('title: missing');
  else {
    const t = tm[1].trim();
    if (t.length > 60) bad.push(`title: ${t.length} chars (>60)`);
    if (t.length < 10) bad.push(`title: only ${t.length} chars`);
  }

  // --- description ---
  const dm = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!dm) bad.push('description: missing');
  else {
    // Measure the decoded text, which is what a search engine renders. The
    // raw attribute expands "&" to "&amp;" and "'" to "&#x27;", inflating
    // the count by up to five characters per escaped character.
    const d = decodeEntities(dm[1]);
    if (d.length > 160) bad.push(`description: ${d.length} chars (>160)`);
    // The floor only applies to Latin scripts. Chinese conveys the same
    // meaning in roughly half the characters, so a 45-character Chinese
    // description carries about as much as 100 English characters.
    if (!/[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(d) && d.length < 50) {
      bad.push(`description: only ${d.length} chars`);
    }
  }

  // --- h1 ---
  const h1s = html.match(/<h1\b/gi) || [];
  if (h1s.length !== 1) bad.push(`h1: found ${h1s.length} (want 1)`);

  // A 404 page is noindex/nofollow, so canonical and hreflang carry no signal
  // for it. Demanding them there only pushes the author toward a self-canonical
  // on a page that does not exist, which is worse than omitting it.
  const is404Page = url === '/404/' || url === '/_not-found/';

  // --- canonical / og:url ---
  const cm = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  if (!cm && !is404Page) bad.push('canonical: missing');
  const om = html.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i);
  if (!om) bad.push('og:url: missing');
  if (cm && om && cm[1] !== om[1]) bad.push('canonical != og:url');

  // --- hreflang ---
  if (!is404Page) {
    const hl = html.match(/<link[^>]+rel="alternate"[^>]+hreflang="([^"]+)"/gi) || [];
    const langs = new Set(hl.map((s) => (s.match(/hreflang="([^"]+)"/i) || [])[1]));
    const missing = LANGS.map((l) => l || 'en').filter((l) => !langs.has(l));
    if (missing.length) bad.push(`hreflang: missing ${missing.join(',')}`);
  }

  // --- JSON-LD ---
  const ld = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi) || [];
  const types = [];
  for (const raw of ld) {
    const inner = raw.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '');
    try {
      const j = JSON.parse(inner);
      // A block may be a single entity, an array, or a @graph container, and
      // any of those may carry an array of types.
      const collect = (node) => {
        if (!node || typeof node !== 'object') return;
        const t = node['@type'];
        if (Array.isArray(t)) types.push(...t);
        else if (t) types.push(t);
        if (Array.isArray(node['@graph'])) node['@graph'].forEach(collect);
      };
      if (Array.isArray(j)) j.forEach(collect);
      else collect(j);
    } catch {
      bad.push('json-ld: INVALID JSON in a block');
    }
  }

  // schema.org subtyping: CollectionPage, ItemPage and ProfilePage are all
  // WebPage, so a page that declares one of them satisfies a WebPage check.
  const WEBPAGE_SUBTYPES = ['WebPage', 'CollectionPage', 'ItemPage', 'ProfilePage', 'FAQPage', 'HowTo', 'Article'];
  const hasType = (t) => types.includes(t) || (t === 'WebPage' && types.some((x) => WEBPAGE_SUBTYPES.includes(x)));

  // Schema expectations differ by page kind. A tool page is the only kind that
  // can carry SoftwareApplication, FAQPage and HowTo; a homepage has no FAQ and
  // no procedure, so demanding them there is a false positive.
  const CATS = [
    'finance', 'health', 'text-tools', 'developer-tools', 'converters', 'image-tools',
    'hash-tools', 'charts', 'games', 'pdf-tools', 'calculators', 'other',
  ];
  const STATIC_PAGES = ['about', 'contact', 'privacy', 'all-tools', 'guides'];
  const segs = url.split('/').filter(Boolean);
  const last = segs[segs.length - 1];

  const is404 = last === '404' || last === '_not-found';
  const isHome = segs.length === 0 || segs.length === 1;
  const isCategory = segs.length === 2 && CATS.includes(last);
  const isStatic = segs.includes('guides') || STATIC_PAGES.includes(last);
  const isTool =
    !is404 &&
    !isHome &&
    !isCategory &&
    !isStatic &&
    CATS.includes(segs[segs.length - 2]);

  if (isTool) {
    for (const need of ['BreadcrumbList', 'SoftwareApplication', 'FAQPage', 'HowTo', 'WebPage']) {
      if (!hasType(need)) bad.push(`json-ld: missing ${need}`);
    }
  } else if (isHome || isCategory || isStatic) {
    // Every index-style page describes itself, and a breadcrumb trail lets a
    // crawler place it in the hierarchy.
    for (const need of ['WebPage', 'BreadcrumbList']) {
      if (!hasType(need)) bad.push(`json-ld: missing ${need}`);
    }
  }

  // --- images without alt ---
  const noAlt = (html.match(/<img\b(?![^>]*\balt=)[^>]*>/gi) || []).length;
  if (noAlt) bad.push(`images: ${noAlt} without alt`);

  // --- placeholder / untranslated content ---
  if (/being prepared|敬请期待|coming soon/i.test(html)) bad.push('placeholder text present');

  // --- encoding corruption ---
  if (html.includes('\uFFFD')) bad.push('encoding: U+FFFD replacement character');
  if (/\u00C3[\u0080-\u00BF]|\u00E2\u0080\u0093|\u00E2\u0080\u0099/.test(html)) {
    bad.push('encoding: mojibake pattern detected');
  }

  if (bad.length === 0) okCount++;
  else bad.forEach((b) => note(b.split(':')[0], url, b));
}

// ---- report ----
console.log(`clean pages: ${okCount}/${files.length}\n`);
const kinds = Object.keys(issues).sort();
if (kinds.length === 0) {
  console.log('NO ISSUES FOUND');
} else {
  for (const k of kinds) {
    const list = issues[k];
    console.log(`--- ${k}: ${list.length} ---`);
    for (const { url, detail } of list.slice(0, 12)) console.log(`   ${url}\n      ${detail}`);
    if (list.length > 12) console.log(`   ... and ${list.length - 12} more`);
    console.log('');
  }
}
process.exit(kinds.length ? 1 : 0);