// Validate every new locale JSON file for parse errors AND content standards.
const fs = require('fs');
const path = require('path');

const LANGS = ['en', 'zh', 'es', 'hi', 'fr', 'de'];
const TOOLS = [
  ['developer-tools', 'json-repair'],
  ['calculators', 'quadratic-equation-solver'],
  ['pdf-tools', 'pdf-metadata-remover'],
  ['health', 'blood-alcohol-content-calculator'],
  ['hash-tools', 'bcrypt-generator'],
  ['games', 'memory-match-game'],
  ['games', 'reaction-time-test'],
  ['charts', 'scatter-plot-generator'],
  ['image-tools', 'image-flip-rotate'],
  ['pdf-tools', 'pdf-page-reorder'],
  ['hash-tools', 'crc32-calculator'],
  ['calculators', 'standard-deviation-calculator'],
  ['calculators', 'aspect-ratio-calculator'],
  ['developer-tools', 'curl-command-builder'],
  ['text-tools', 'email-extractor'],
];

const REQUIRED = ['title', 'seoTitle', 'seoDescription', 'seoKeywords', 'intro', 'whatIs', 'howToUse', 'faq', 'keywords', 'examples'];
let problems = 0;

for (const lang of LANGS) {
  for (const [cat, slug] of TOOLS) {
    const file = path.join('locales', lang, cat, slug + '.json');
    const label = `${lang}/${cat}/${slug}.json`;

    if (!fs.existsSync(file)) { console.log(`MISSING  ${label}`); problems++; continue; }

    let data;
    const raw = fs.readFileSync(file, 'utf8');
    try {
      data = JSON.parse(raw);
    } catch (e) {
      // Point at the offending line to make the fix obvious.
      const m = /position (\d+)/.exec(e.message);
      let where = '';
      if (m) {
        const pos = Number(m[1]);
        const line = raw.slice(0, pos).split('\n').length;
        where = ` (near line ${line}: "${raw.split('\n')[line - 1]?.slice(Math.max(0, pos - 60), pos + 40)}")`;
      }
      console.log(`PARSE    ${label}: ${e.message}${where}`);
      problems++;
      continue;
    }

    const issues = [];
    for (const k of REQUIRED) {
      if (!(k in data)) issues.push('missing key: ' + k);
    }
    if (data.title && data.title.length > 80) issues.push(`title too long (${data.title.length})`);
    if (data.seoTitle && data.seoTitle.length > 60) issues.push(`seoTitle ${data.seoTitle.length} > 60`);
    if (data.seoDescription && data.seoDescription.length > 160) issues.push(`seoDescription ${data.seoDescription.length} > 160`);
    if (data.intro && data.intro.length < 500) issues.push(`intro ${data.intro.length} < 500`);
    if (data.whatIs && data.whatIs.length < 800) issues.push(`whatIs ${data.whatIs.length} < 800`);
    if (!Array.isArray(data.howToUse) || data.howToUse.length < 5) issues.push('howToUse < 5');
    if (Array.isArray(data.howToUse)) data.howToUse.forEach((s, i) => { if (s.length < 30) issues.push(`howToUse[${i}] ${s.length} < 30`); });
    if (!Array.isArray(data.faq) || data.faq.length < 5) issues.push('faq < 5');
    if (Array.isArray(data.faq)) data.faq.forEach((f, i) => {
      if (!f.q || !f.a) issues.push(`faq[${i}] missing q/a`);
      else if (f.a.length < 150) issues.push(`faq[${i}].a ${f.a.length} < 150`);
    });
    if (!Array.isArray(data.keywords) || data.keywords.length < 15) issues.push('keywords < 15');
    if (!Array.isArray(data.examples) || data.examples.length < 3) issues.push('examples < 3');
    if (cat === 'health' && (!data.disclaimer || data.disclaimer.length < 100)) issues.push('disclaimer missing/short');

    if (issues.length) { console.log(`CHECK    ${label}\n           - ` + issues.join('\n           - ')); problems++; }
    else {
      const len = (s) => (s ? s.length : 0);
      console.log(`ok       ${label}  intro=${len(data.intro)} whatIs=${len(data.whatIs)} faq=${data.faq.length} kw=${data.keywords.length}`);
    }
  }
}

console.log('\n' + (problems ? problems + ' file(s) with problems' : `All ${TOOLS.length * LANGS.length} files valid and within content standards`));
process.exit(problems ? 1 : 0);