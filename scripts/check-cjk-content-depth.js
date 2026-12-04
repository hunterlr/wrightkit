/**
 * Check whether the Chinese shortfall in the content audit is real or an
 * artefact of measuring CJK and Latin text with the same character budget.
 *
 * One Chinese character carries roughly the information of two to three
 * English characters, so the same 500-character threshold is a very different
 * demand depending on script. This compares each zh file against its English
 * counterpart on several independent measures.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CATS = fs.readdirSync(path.join(ROOT, 'locales', 'en')).filter((c) => {
  try { return fs.statSync(path.join(ROOT, 'locales', 'en', c)).isDirectory(); } catch { return false; }
});

const ratios = [];
const rows = [];

for (const cat of CATS) {
  const enDir = path.join(ROOT, 'locales', 'en', cat);
  const zhDir = path.join(ROOT, 'locales', 'zh', cat);
  if (!fs.existsSync(zhDir)) continue;

  for (const f of fs.readdirSync(enDir)) {
    if (!f.endsWith('.json') || f === 'index.json' || f === 'common.json') continue;
    const zhPath = path.join(zhDir, f);
    if (!fs.existsSync(zhPath)) continue;

    let en, zh;
    try {
      en = JSON.parse(fs.readFileSync(path.join(enDir, f), 'utf8'));
      zh = JSON.parse(fs.readFileSync(zhPath, 'utf8'));
    } catch { continue; }
    if (!en?.intro || !zh?.intro) continue;
    if (typeof en.intro !== 'string' || typeof zh.intro !== 'string') continue;

    const el = en.intro.length;
    const zl = zh.intro.length;
    ratios.push(zl / el);
    rows.push({ cat, file: f, el, zl, ratio: zl / el });
  }
}

ratios.sort((a, b) => a - b);
const pct = (p) => ratios[Math.floor(ratios.length * p)];
console.log(`zh/en intro length ratio over ${ratios.length} matched files:`);
console.log(`  min ${ratios[0].toFixed(2)}  p10 ${pct(0.1).toFixed(2)}  median ${pct(0.5).toFixed(2)}  p90 ${pct(0.9).toFixed(2)}  max ${ratios[ratios.length - 1].toFixed(2)}`);
console.log(`  mean ${(ratios.reduce((a, b) => a + b, 0) / ratios.length).toFixed(2)}\n`);

console.log('If the ratio clusters around 0.5-0.6 the Chinese carries comparable');
console.log('information in half the characters, and the 500-char bar is simply');
console.log('a Latin-script rule being applied to CJK.\n');

console.log('=== sample pairs, longest Chinese first ===');
rows.sort((a, b) => b.zl - a.zl).slice(0, 6).forEach((r) => {
  console.log(`  ${r.cat}/${r.file}  en=${r.el}  zh=${r.zl}  ratio=${r.ratio.toFixed(2)}`);
});
console.log('\n=== sample pairs, shortest Chinese first ===');
rows.filter((r) => r.el > 500).sort((a, b) => a.ratio - b.ratio).slice(0, 8).forEach((r) => {
  console.log(`  ${r.cat}/${r.file}  en=${r.el}  zh=${r.zl}  ratio=${r.ratio.toFixed(2)}`);
});

// How many zh files are short only because of the script, i.e. would clear 500
// if the Latin-equivalent threshold of 250 characters were applied?
const wouldPass = rows.filter((r) => r.zl >= 250 && r.el >= 500).length;
const genuinelyShort = rows.filter((r) => r.zl < 250 && r.el >= 500).length;
console.log(`\nOf the English files with intro >= 500:`);
console.log(`  ${wouldPass} have Chinese >= 250 chars (likely comparable depth, script-adjusted)`);
console.log(`  ${genuinelyShort} have Chinese < 250 chars (thin even by a script-adjusted bar)`);