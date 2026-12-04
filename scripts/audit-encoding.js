/**
 * Comprehensive text-encoding / character-integrity audit.
 *
 * Catches the classes of corruption that actually show up in multilingual
 * content: mojibake from double-decoding, truncated UTF-8, lone
 * surrogates, stray non-Latin scripts, and invisible characters.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

// Scripts that must never appear in this project.
const SCRIPTS = [
  { name: 'Cyrillic',   re: /[\u0400-\u04FF\u0500-\u052F]/g },
  { name: 'Greek',      re: /[\u0370-\u03FF\u1F00-\u1FFF]/g },
  { name: 'Hebrew',     re: /[\u0590-\u05FF\uFB1D-\uFB4F]/g },
  { name: 'Arabic',     re: /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g },
  { name: 'Armenian',   re: /[\u0530-\u058F]/g },
  { name: 'Thai',       re: /[\u0E00-\u0E7F]/g },
  { name: 'Hangul',     re: /[\uAC00-\uD7AF\u1100-\u11FF]/g },
  { name: 'Kana',       re: /[\u3040-\u30FF]/g },
];

const DEVANAGARI = /[\u0900-\u097F]/g;
const CJK = /[\u4E00-\u9FFF\u3400-\u4DBF]/g;
const LATIN_EXT = /[\u00C0-\u024F\u1E00-\u1EFF]/g;

// Invisible / suspicious characters.
const INVISIBLE = {
  'ZWSP (U+200B)': /\u200B/g,
  'ZWJ (U+200D)': /\u200D/g,
  'ZWNJ (U+200C)': /\u200C/g,
  'BOM/ZWNBSP (U+FEFF)': /\uFEFF/g,
  'soft hyphen (U+00AD)': /\u00AD/g,
  'word joiner (U+2060)': /\u2060/g,
  'replacement (U+FFFD)': /\uFFFD/g,
};

// Classic UTF-8-decoded-as-Latin1 artifacts.
const MOJIBAKE = [
  /Ã[\u0080-\u00BF]/g,      // Ã© Ã¨ ...
  /â[\u0080-\u00BF]{1,2}/g, // â€™ â€œ ...
  /Â[\u0080-\u00BF]/g,      // Â« Â·
  /ï»½/g,                  // ï»½  (UTF-8 BOM misread)
  /ð[\u0080-\u00BF]{1,3}/g, // ðŸ (emoji misread)
  /[\u00C2-\u00C3]\u0080/g,
];

// Files where non-Latin scripts are the actual subject matter, so their
// presence is intentional rather than a leak.
const INTENTIONAL = [
  'font-to-unicode',      // demonstrates font glyph decoding
  'url-encode-decode',    // encodes CJK/emoji examples
  'fancy-text-generator', // leetspeak/glitch character tables
  'ascii-art-generator',
  'script-to-unicode',
  'font-to-unicode-converter',
  'text-to-unicode',
];
const isIntentional = (url) => INTENTIONAL.some((slug) => url.includes(slug));

// Listing pages render every tool description at once, so they carry the
// intentional examples of the tools above. Flagging them there is noise.
const isListing = (url) => /\/(all-tools|)\/?$/.test(url) || /\/[a-z-]+\/?$/.test(url) && url.split('/').filter(Boolean).length <= 2;

/**
 * True when the hit sits inside a passage that is *about* unusual
 * characters, or is a legitimate technical reference, rather than an
 * accidental contamination.
 */
function isIntentionalContext(text, index) {
  const window = text.slice(Math.max(0, index - 260), index + 260);
  return (
    /zibberish|zalgo|glitch text|fancy font|fantasy font/i.test(window) ||
    // Mathematical Alphanumeric Symbols = the "fancy text" alphabet
    /[\uD835][\uDC00-\uDFFF]/.test(window) ||
    // The known multilingual sample used by the font/unicode tools
    /[\u0627-\u0648]/.test(window) && /[\u0430-\u044F]/.test(window) ||
    // Japanese date notation: YYYY年MM月DD日
    /YYYY\u5E74MM\u6708DD\u65E5/.test(window) ||
    // Land-area unit names: tsubo (坪), mu (亩)
    /tsubo|\u576A|China uses mu|China verwendet Mu|China verwendet Mu/.test(window) ||
    // Entity-encoder sample text
    /\u65E5\u672C\u8A9E|Encode: \u00A9/.test(window) ||
    // Chinese technical terms used inline (解码 = decode, 输入 = input)
    /\u89E3\u7801|\u8F93\u5165|\u683C\u5F0F/.test(window) ||
    // Leetspeak / fancy-font substitution tables map ASCII keys to exotic
    // letters, e.g. l:'ן'. The table shape gives it away.
    /[a-zA-Z]:\s*'[^']{1,3}'\s*,\s*[a-zA-Z]:/.test(window) ||
    // Greek gamma is standard colour-science terminology (gamma correction)
    /\u03B3\s*-|\u03B3-|gamma|Gamma/.test(window) 
    ||
    // Capital sigma is the summation sign in a displayed formula, for example
    // the ordinary least squares slope written as
    // (n\u03A3xy - \u03A3x\u03A3y) / (n\u03A3xx - (\u03A3x)\u00B2).
    /\u03A3/.test(window) && /[=+\-/*\u00B2]/.test(window)
  );
}
const relOf = (f) => path.relative(ROOT, f).replace(/\\/g, '/');

const findings = [];
function report(file, kind, detail, sample) {
  findings.push({ file: path.relative(ROOT, file).replace(/\\/g, '/'), kind, detail, sample });
}

function walk(dir, exts, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', '.next', 'out', '.playwright-cli', '.tmp-test'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, exts, acc);
    else if (exts.some((x) => e.name.endsWith(x))) acc.push(p);
  }
  return acc;
}

function auditText(file, text, langHint) {
  // 1. Invalid / non-character code points
  for (const [name, re] of Object.entries(INVISIBLE)) {
    const m = text.match(re);
    if (m) {
      const i = text.search(re);
      report(file, 'invisible-char', `${name} x${m.length}`, JSON.stringify(text.slice(Math.max(0, i - 40), i + 40)));
    }
  }

  // 2. Lone surrogates and non-characters
  const lone = text.match(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g);
  if (lone) report(file, 'lone-surrogate', `x${lone.length}`);
  const nonChar = text.match(/[\uFDD0-\uFDEF\uFFFE\uFFFF]/g);
  if (nonChar) report(file, 'non-character', `U+${nonChar[0].charCodeAt(0).toString(16)}`);

  // 3. Control characters other than \t \n \r
  const ctl = text.match(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g);
  if (ctl) {
    const i = text.search(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/);
    report(file, 'control-char', `U+${ctl[0].charCodeAt(0).toString(16).padStart(4, '0')} x${ctl.length}`, JSON.stringify(text.slice(Math.max(0, i - 30), i + 30)));
  }

  // 4. Mojibake
  for (const re of MOJIBAKE) {
    const m = text.match(re);
    if (m) {
      const i = text.search(re);
      report(file, 'mojibake', `${JSON.stringify(m[0])} x${m.length}`, JSON.stringify(text.slice(Math.max(0, i - 40), i + 40)));
    }
  }

  // 5. Scripts that must never appear (skipped where they are the subject
  //    matter, e.g. the font-to-unicode examples)
  const exempt = langHint === 'zh' || isIntentional(relOf(file));
  if (!exempt) {
    for (const { name, re } of SCRIPTS) {
      const m = text.match(re);
      if (m) {
        const i = text.search(re);
        if (isIntentionalContext(text, i)) continue;
        report(file, 'stray-script', `${name} "${m[0]}" x${m.length}`, JSON.stringify(text.slice(Math.max(0, i - 45), i + 45)));
      }
    }
  }

  // 6. Script mismatch by language hint
  if (langHint && langHint !== 'zh' && !isIntentional(relOf(file))) {
    const cjk = text.match(CJK);
    if (cjk) {
      const i = text.search(CJK);
      if (!isIntentionalContext(text, i)) {
        report(file, 'script-mismatch', `CJK "${cjk.slice(0, 3).join('')}" in ${langHint}`, JSON.stringify(text.slice(Math.max(0, i - 45), i + 45)));
      }
    }
  }
  if (langHint && !['hi', 'zh'].includes(langHint) && !isIntentional(relOf(file))) {
    const dev = text.match(DEVANAGARI);
    if (dev) {
      const i = text.search(DEVANAGARI);
      report(file, 'script-mismatch', `Devanagari in ${langHint} x${dev.length}`, JSON.stringify(text.slice(Math.max(0, i - 45), i + 45)));
    }
  }
}

// ---- source files ----
const srcFiles = walk(ROOT, ['.json', '.ts', '.tsx']);
for (const f of srcFiles) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const langMatch = rel.match(/^locales\/([a-z]{2})\//);
  const langHint = langMatch ? langMatch[1] : null;
  const buf = fs.readFileSync(f);

  // Truncated UTF-8 (a multibyte sequence cut in half).
  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b >= 0xc0 && b <= 0xfd) {
      const need = b >= 0xf0 ? 3 : b >= 0xe0 ? 2 : 1;
      const cont = buf.slice(i + 1, i + 1 + need);
      if (cont.length < need || [...cont].some((c) => !(c >= 0x80 && c <= 0xbf))) {
        report(f, 'truncated-utf8', `byte 0x${b.toString(16)} at offset ${i}`, JSON.stringify(buf.slice(Math.max(0, i - 30), i + 20).toString('utf8')));
        i += need;
      }
    }
  }
  auditText(f, buf.toString('utf8'), langHint);
}

// ---- built output ----
const outFiles = walk(path.join(ROOT, 'out'), ['.html']);
for (const f of outFiles) {
  const rel = path.relative(path.join(ROOT, 'out'), f).replace(/\\/g, '/');
  const langMatch = rel.match(/^(zh|es|hi|fr|de)\//);
  const langHint = langMatch ? langMatch[1] : 'en';
  const text = fs.readFileSync(f, 'utf8');
  if (text.includes('\uFFFD')) report(f, 'built:replacement-char', rel);
  for (const re of MOJIBAKE) {
    if (re.test(text)) {
      re.lastIndex = 0;
      const m = text.match(re);
      const i = text.search(re);
      report(f, 'built:mojibake', `${JSON.stringify(m[0])} in ${rel}`, JSON.stringify(text.slice(Math.max(0, i - 50), i + 50)));
      break;
    }
  }
  // Non-Latin scripts are legitimate inside these tools' own examples.
  if (langHint !== 'zh' && !isIntentional(rel)) {
    for (const { name, re } of SCRIPTS) {
      if (re.test(text)) {
        re.lastIndex = 0;
        const i = text.search(re);
        if (isIntentionalContext(text, i)) { re.lastIndex = 0; continue; }
        const m = text.match(re);
        report(f, 'built:stray-script', `${name} "${m[0]}" in ${rel}`, JSON.stringify(text.slice(Math.max(0, i - 50), i + 50)));
        break;
      }
    }
  }
}

// ---- report ----
console.log(`scanned ${srcFiles.length} source files, ${outFiles.length} built pages\n`);
if (findings.length === 0) {
  console.log('NO ENCODING ISSUES FOUND');
} else {
  const byKind = {};
  for (const f of findings) (byKind[f.kind] = byKind[f.kind] || []).push(f);
  for (const [kind, list] of Object.entries(byKind).sort((a, b) => b[1].length - a[1].length)) {
    console.log(`--- ${kind}: ${list.length} ---`);
    for (const f of list.slice(0, 10)) {
      console.log(`   ${f.file}`);
      console.log(`      ${f.detail}${f.sample ? '\n      ' + f.sample : ''}`);
    }
    if (list.length > 10) console.log(`   ...+${list.length - 10} more`);
    console.log('');
  }
  console.log(`TOTAL: ${findings.length} finding(s)`);
}
process.exit(findings.length ? 1 : 0);