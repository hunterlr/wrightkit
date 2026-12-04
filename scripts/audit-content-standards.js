/**
 * Audit every tool's content file against the standards in
 * docs/TOOL-STANDARDS.md, not just the newly added ones.
 *
 * The validator that guards new tools was only ever pointed at the tools added
 * in the last session, so this reports the state of the whole catalogue.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LANGS = ['en', 'zh', 'es', 'hi', 'fr', 'de'];

const fails = {
  missingIntro: [], shortIntro: [],
  missingWhatIs: [], shortWhatIs: [],
  fewSteps: [], shortStep: [],
  fewFaq: [], shortFaq: [],
  fewKeywords: [],
  fewExamples: [],
};

let files = 0;
const byLang = {};

for (const lang of LANGS) {
  const base = path.join(ROOT, 'locales', lang);
  if (!fs.existsSync(base)) continue;
  byLang[lang] = { files: 0, ok: 0, introShort: 0, whatIsShort: 0, faqShort: 0 };

  for (const cat of fs.readdirSync(base)) {
    const dir = path.join(base, cat);
    let isDir = false;
    try { isDir = fs.statSync(dir).isDirectory(); } catch { continue; }
    if (!isDir) continue;

    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.json') || f === 'index.json' || f === 'common.json' || f === 'guides.json' || f === 'guide-content.json') continue;

      let d;
      try { d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { continue; }
      if (!d || typeof d !== 'object') continue;
      files++;
      byLang[lang].files++;

      const label = `${lang}/${cat}/${f}`;
      const issues = [];

      const introLen = typeof d.intro === 'string' ? d.intro.length : 0;
      const whatLen = typeof d.whatIs === 'string' ? d.whatIs.length : 0;
      const steps = Array.isArray(d.howToUse) ? d.howToUse : [];
      const faq = Array.isArray(d.faq) ? d.faq : [];
      const kw = Array.isArray(d.keywords) ? d.keywords : [];
      const ex = Array.isArray(d.examples) ? d.examples : [];

      if (introLen === 0) { fails.missingIntro.push(label); issues.push('intro'); }
      else if (introLen < 500) { fails.shortIntro.push(label); byLang[lang].introShort++; issues.push('intro'); }

      if (whatLen === 0) { fails.missingWhatIs.push(label); issues.push('whatIs'); }
      else if (whatLen < 800) { fails.shortWhatIs.push(label); byLang[lang].whatIsShort++; issues.push('whatIs'); }

      if (steps.length < 5) { fails.fewSteps.push(label); issues.push('steps'); }
      else if (steps.some((s) => typeof s !== 'string' || s.length < 30)) { fails.shortStep.push(label); issues.push('steps'); }

      if (faq.length < 5) { fails.fewFaq.push(label); issues.push('faq'); }
      else if (faq.some((x) => !x || typeof x.a !== 'string' || x.a.length < 150)) { fails.shortFaq.push(label); byLang[lang].faqShort++; issues.push('faq'); }

      if (kw.length < 15) { fails.fewKeywords.push(label); issues.push('keywords'); }
      if (ex.length < 3) { fails.fewExamples.push(label); issues.push('examples'); }

      if (issues.length === 0) byLang[lang].ok++;
    }
  }
}

console.log(`content files audited: ${files}\n`);
console.log('=== by language ===');
for (const [lang, s] of Object.entries(byLang)) {
  const pct = Math.round((s.ok / s.files) * 100);
  console.log(`  ${lang}: ${s.ok}/${s.files} fully compliant (${pct}%)  intro<500:${s.introShort}  whatIs<800:${s.whatIsShort}  faq<150:${s.faqShort}`);
}

console.log('\n=== violation counts across all languages ===');
for (const [kind, list] of Object.entries(fails)) {
  console.log(`  ${kind.padEnd(16)} ${list.length}`);
}

const fullyClean = files - new Set(Object.values(fails).flat()).size;
console.log(`\nfiles with no violation: ${fullyClean} / ${files} (${Math.round((fullyClean / files) * 100)}%)`);

console.log('\n=== worst categories (intro < 500) ===');
const catFail = {};
for (const l of fails.shortIntro) {
  const cat = l.split('/')[1];
  catFail[cat] = (catFail[cat] || 0) + 1;
}
Object.entries(catFail).sort((a, b) => b[1] - a[1]).slice(0, 12)
  .forEach(([c, n]) => console.log(`  ${String(n).padStart(4)}  ${c}`));

fs.writeFileSync('C:/Users/Administrator/AppData/Local/Temp/content-audit.txt',
  Object.entries(fails).map(([k, v]) => `=== ${k} (${v.length}) ===\n${v.slice(0, 400).join('\n')}`).join('\n\n'),
  'utf8');
console.log('\nfull list written to %TEMP%/content-audit.txt');