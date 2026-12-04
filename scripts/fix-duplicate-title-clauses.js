/**
 * Remove the promotional clause from titles that still carry it.
 *
 * Before the layout template was reduced to '%s | WrightKit' the template
 * itself appended a phrase such as "Herramientas gratuitas en línea". Sixteen
 * page titles repeat that phrase inside their own text, so it now appears twice:
 *
 *   Herramientas para Desarrolladores - Herramientas gratuitas en línea | WrightKit
 *
 * Removing the duplicate clause keeps every keyword, shortens the title and
 * loses nothing a reader would miss.
 *
 * The remainder of the over-length titles are not duplicated, they are simply
 * long: 36 of them are article-style guide headlines that would be cut
 * mid-phrase, and the rest are two-clause tool titles where the second clause
 * is a genuine benefit. Those are reported rather than truncated.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'out');
const LANGS = ['en', 'zh', 'es', 'hi', 'fr', 'de'];

const PHRASES = [
  ' - Herramientas gratuitas en línea',
  ' - Herramienta Gratuita en Línea',
  ' - Herramientas Gratuitas en Línea',
  ' - Herramientas Gratuitas Online',
  ' - Free Online Tools',
  ' - Free Online Tool',
  ' - Outils en ligne gratuits',
  ' - Outil en Ligne Gratuit',
  ' - Outil Gratuit en Ligne',
  ' - Kostenlose Online-Tools',
  ' - Kostenloses Online-Tool',
  ' - मुफ्त ऑनलाइन टूल',
  ' - मुफ़्त ऑनलाइन टूल',
  ' - 免费在线工具',
];

const decode = (s) => s
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");

/* ---- 1. collect the over-length titles that contain a duplicate clause ---- */

function walkHtml(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, acc);
    else if (e.name === 'index.html') acc.push(p);
  }
  return acc;
}

const targets = [];
for (const f of walkHtml(OUT)) {
  const rel = path.relative(OUT, f).replace(/\\/g, '/');
  const html = fs.readFileSync(f, 'utf8');
  const t = decode((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  if (t.length <= 60) continue;
  const own = t.replace(/\s*\|\s*WrightKit\s*$/, '');
  const hit = PHRASES.find((p) => own.includes(p));
  if (hit) targets.push({ rel, own, hit });
}

console.log(`titles to shorten: ${targets.length}\n`);

/* ---- 2. apply the same removal to the source ---- */

// Candidate sources: a tool's seoTitle in its locale file, or a literal title
// in a page component.
function localeFileFor(route) {
  const seg = route.replace(/index\.html$/, '').replace(/\/$/, '');
  const parts = seg.split('/');
  const cat = parts[0];
  const tool = parts[1];
  if (!cat || !tool) return null;
  for (const lang of LANGS) {
    const file = path.join(ROOT, 'locales', lang, cat, `${tool}.json`);
    if (fs.existsSync(file)) return { file, field: 'seoTitle' };
  }
  return null;
}

function componentFileFor(route) {
  const seg = route.replace(/index\.html$/, '').replace(/\/$/, '');
  const parts = seg.split('/');
  const page = parts[0];
  if (!page) return null;
  for (const lang of ['(en)', ...LANGS]) {
    const file = path.join(ROOT, 'app', lang, page, 'page.tsx');
    if (fs.existsSync(file)) return file;
  }
  return null;
}

const edits = new Map(); // absolute path -> [{ field, from, to }]

for (const t of targets) {
  const trimmed = t.own.split(t.hit).join('').trim();
  if (trimmed === t.own) continue;

  const loc = localeFileFor(t.rel);
  if (loc) {
    const data = JSON.parse(fs.readFileSync(loc.file, 'utf8'));
    if (typeof data.seoTitle === 'string' && data.seoTitle.includes(t.hit)) {
      if (!edits.has(loc.file)) edits.set(loc.file, []);
      edits.get(loc.file).push({ field: 'seoTitle', from: data.seoTitle, to: trimmed });
      continue;
    }
  }

  const comp = componentFileFor(t.rel);
  if (comp) {
    const src = fs.readFileSync(comp, 'utf8');
    if (src.includes(t.own)) {
      if (!edits.has(comp)) edits.set(comp, []);
      edits.get(comp).push({ field: 'literal', from: t.own, to: trimmed });
      continue;
    }
  }

  console.log(`  NO SOURCE FOUND  ${t.rel}  ${JSON.stringify(t.own)}`);
}

console.log(`\nfiles to edit: ${edits.size}`);

let changed = 0;
for (const [file, list] of edits) {
  if (file.endsWith('.json')) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const e of list) {
      if (data[e.field] !== e.from) { console.log(`  skip (already changed) ${path.relative(ROOT, file)}`); continue; }
      data[e.field] = e.to;
      changed++;
      console.log(`  ${path.relative(ROOT, file)}`);
      console.log(`     ${JSON.stringify(e.from)}`);
      console.log(`  -> ${JSON.stringify(e.to)}`);
    }
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
  } else {
    let src = fs.readFileSync(file, 'utf8');
    for (const e of list) {
      if (!src.includes(e.from)) { console.log(`  literal not found in ${path.relative(ROOT, file)}`); continue; }
      src = src.split(e.from).join(e.to);
      changed++;
      console.log(`  ${path.relative(ROOT, file)}`);
      console.log(`     ${JSON.stringify(e.from)}`);
      console.log(`  -> ${JSON.stringify(e.to)}`);
    }
    fs.writeFileSync(file, src, 'utf8');
  }
}

console.log(`\ntitles shortened: ${changed}`);