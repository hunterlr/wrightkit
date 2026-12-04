/**
 * Audit lib/component-strings.json, the single source of all UI copy.
 *
 * Three failure modes matter here, all of which render on the wrong language:
 *
 *  1. A key that itself contains CJK. The lookup key travels to every
 *     language, so the CJK is displayed wherever no translation exists, and
 *     the default value usually repeats it.
 *  2. A value containing CJK in a language that is not Chinese.
 *  3. A value byte-identical to the English one, i.e. a missed translation.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FILE = path.join(ROOT, 'lib', 'component-strings.json');
const cs = JSON.parse(fs.readFileSync(FILE, 'utf8'));

const LANGS = ['en', 'zh', 'es', 'hi', 'fr', 'de'];
const CJK = /[\u4E00-\u9FFF\u3000-\u303F\uFF00-\uFFEF]/;
const DEV = /[\u0900-\u097F]/;

const out = [];
const w = (s) => out.push(s);

// The Chinese table is expected to be Chinese; it is the reference language
// for this particular check.
const others = LANGS.filter((l) => l !== 'zh');

w('=== 1. keys that contain CJK (rendered on every language) ===\n');
let keyHits = 0;
for (const [k] of Object.entries(cs.en || {})) {
  if (!CJK.test(k)) continue;
  keyHits++;
  w(`  ${JSON.stringify(k)}`);
  for (const l of LANGS) {
    const has = cs[l] && k in cs[l];
    w(`     ${l}: ${has ? JSON.stringify(cs[l][k]) : '(MISSING)'}`);
  }
  w('');
}
if (!keyHits) w('  none\n');
w(`total: ${keyHits}\n`);

w('\n=== 2. CJK inside a non-Chinese value ===\n');
let valHits = 0;
for (const l of others) {
  const table = cs[l] || {};
  for (const [k, v] of Object.entries(table)) {
    if (typeof v !== 'string') continue;
    if (!CJK.test(v)) continue;
    valHits++;
    const clean = v.replace(CJK, '').replace(/\s{2,}/g, ' ').trim();
    w(`  ${l}  ${JSON.stringify(k)}`);
    w(`      value: ${JSON.stringify(v)}`);
    if (CJK.test(k)) w(`      (key itself is contaminated)`);
    else w(`      without CJK: ${JSON.stringify(clean)}`);
    w('');
  }
}
if (!valHits) w('  none\n');
w(`total: ${valHits}\n`);

w('\n=== 3. Devanagari inside en / es / fr / de values ===\n');
let devHits = 0;
for (const l of ['en', 'es', 'fr', 'de']) {
  for (const [k, v] of Object.entries(cs[l] || {})) {
    if (typeof v === 'string' && DEV.test(v)) {
      devHits++;
      w(`  ${l}  ${JSON.stringify(k)} -> ${JSON.stringify(v)}`);
    }
  }
}
if (!devHits) w('  none\n');
w(`total: ${devHits}\n`);

w('\n=== 4. values identical to English (untranslated) ===\n');
// English is the source, so it is compared against the translations only.
const translations = LANGS.filter((l) => l !== 'zh' && l !== 'en');
const enTable = cs.en || {};
const dupes = {};
for (const l of translations) {
  const table = cs[l] || {};
  let n = 0;
  const list = [];
  for (const [k, v] of Object.entries(table)) {
    if (typeof v !== 'string' || v.length < 2) continue;
    if (enTable[k] === v) { n++; if (list.length < 40) list.push(`     ${JSON.stringify(k)} -> ${JSON.stringify(v)}`); }
  }
  dupes[l] = n;
  if (n) {
    w(`  ${l} (${n})`);
    w(list.join('\n'));
    if (n > list.length) w(`     ...+${n - list.length} more`);
    w('');
  }
}
w(`  counts: ${JSON.stringify(dupes)}`);
w(`  total: ${Object.values(dupes).reduce((a, b) => a + b, 0)}`);

w(`\n=== summary ===\n`);
w(`  keys with CJK:            ${keyHits}`);
w(`  non-zh values with CJK:   ${valHits}`);
w(`  Devanagari in latin lang: ${devHits}`);
w(`  untranslated values:      ${Object.values(dupes).reduce((a, b) => a + b, 0)}`);
w(`  total keys per language:  ${Object.entries(cs).map(([l, t]) => `${l}=${Object.keys(t || {}).length}`).join(' ')}`);

fs.writeFileSync('C:/Users/Administrator/AppData/Local/Temp/strings-audit.txt', out.join('\n'), 'utf8');
console.log('written');