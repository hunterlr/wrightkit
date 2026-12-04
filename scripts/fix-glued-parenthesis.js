/**
 * Put the missing space back between a glued acronym and its parenthesis.
 *
 * Thirteen occurrences across the Spanish and French files read "JSON( se
 * recomienda)", "ROI( Retorno de la Inversión)" and so on. Both languages put
 * a space before a parenthesis, so the gap is not optional: without it the
 * phrase reads as a typo. One of them is the title of a guide, so it reaches
 * the search result.
 *
 * The rule only fires on a short run of capitals followed immediately by a
 * bracket that itself starts a word, so sin(45), log2(n), rgba(0,0,0,0.5) and
 * Date.now() are left alone.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LANGS = ['en', 'zh', 'es', 'hi', 'fr', 'de'];

const GLUED = /(?<=[\s"'\u201C])([A-Z][A-Z0-9]{1,5})\((?=[\s\u00A1-\u024F\u4E00-\u9FFF])/g;

function walkJson(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkJson(p, acc);
    else if (e.name.endsWith('.json')) acc.push(p);
  }
  return acc;
}

let files = 0;
let fixes = 0;
const APPLY = process.argv.includes('--apply');

for (const lang of LANGS) {
  for (const file of walkJson(path.join(ROOT, 'locales', lang))) {
    const raw = fs.readFileSync(file, 'utf8');

    GLUED.lastIndex = 0;
    if (!GLUED.test(raw)) continue;
    GLUED.lastIndex = 0;

    const updated = raw.replace(GLUED, '$1 (');
    const count = (raw.match(GLUED) || []).length;
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');

    console.log(`  ${rel}`);
    const m = raw.match(GLUED);
    console.log(`     ${count} occurrence(s): ${[...new Set(m)].join(', ')}`);

    if (APPLY) {
      fs.writeFileSync(file, updated, 'utf8');
      fixes += count;
    }
    files++;
  }
}

console.log(`\n${APPLY ? 'fixed' : 'found'} ${fixes || ''} occurrences in ${files} files`);
if (!APPLY) console.log('re-run with --apply to write the changes');

/* ---- verification ---- */
if (APPLY) {
  console.log('\n=== verification ===');
  let left = 0;
  for (const lang of LANGS) {
    for (const file of walkJson(path.join(ROOT, 'locales', lang))) {
      const raw = fs.readFileSync(file, 'utf8');
      GLUED.lastIndex = 0;
      const still = raw.match(GLUED);
      if (still) { left += still.length; console.log(`  STILL PRESENT ${path.relative(ROOT, file)}`); }
    }
  }
  console.log(left === 0 ? '  no glued acronyms remain' : `  ${left} remaining`);

  // The JSON must still parse.
  let bad = 0;
  for (const lang of LANGS) {
    for (const file of walkJson(path.join(ROOT, 'locales', lang))) {
      try { JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
        bad++;
        console.log(`  PARSE ERROR ${path.relative(ROOT, file)}: ${e.message.slice(0, 80)}`);
      }
    }
  }
  console.log(bad === 0 ? '  every file still parses' : `  ${bad} file(s) failed to parse`);
}