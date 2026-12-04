/**
 * Live regression check for the encoding repairs.
 *
 * Mojibake must be identified structurally: a UTF-8 byte sequence decoded as
 * Latin-1 always yields a lead byte in U+00C0-U+00FF followed by one or two
 * characters in the C1 range (U+0080-U+00BF). A legitimate letter such as the
 * French "â" in "tâche" is followed by an ordinary ASCII letter and must not
 * be flagged.
 */
const https = require('https');
const fs = require('fs');

const BASE = process.env.LIVE_BASE || 'https://wrightkit.pages.dev';

const get = (p) => new Promise((res, rej) =>
  https.get(BASE + p, { headers: { 'accept-encoding': 'identity' } }, (r) => {
    const chunks = [];
    r.on('data', (c) => chunks.push(c));
    r.on('end', () => res({ status: r.statusCode, buf: Buffer.concat(chunks) }));
  }).on('error', rej)
);

// Lead byte in U+00C0..U+00FF followed by at least one C1 control -> mojibake.
const MOJIBAKE = /[\u00C0-\u00FF][\u0080-\u00BF]/;
// Anything in the C1 range at all is invalid in HTML/XML content.
const C1 = /[\u0080-\u009F]/;

const CHECKS = [
  ['/other/pomodoro-timer/', 'en pomodoro', ['Pomodoro Timer \u2014 Free Online Focus']],
  ['/de/other/pomodoro-timer/', 'de pomodoro', ['Pomodoro-Timer \u2014 Kostenloser']],
  ['/fr/other/pomodoro-timer/', 'fr pomodoro', ['Minuterie Pomodoro \u2014 Mise au point']],
  ['/es/other/pomodoro-timer/', 'es pomodoro', ['Temporizador Pomodoro \u2014 Enfoque']],
  ['/hi/other/pomodoro-timer/', 'hi pomodoro', ['\u092A\u094B\u092E\u094B\u0921\u094B\u0930\u094B']],
  ['/converters/scientific-notation-converter/', 'en scientific', ['your input format']],
  ['/es/converters/scientific-notation-converter/', 'es scientific', ['formato de su entrada']],
  ['/fr/converters/scientific-notation-converter/', 'fr scientific', ["format d'entr\u00E9e"]],
  ['/de/converters/scientific-notation-converter/', 'de scientific', ['Ihr Eingabeformat']],
  ['/zh/converters/scientific-notation-converter/', 'zh scientific', ['\u8F6C\u6362\u5668\u81EA\u52A8\u68C0\u6D4B']],
  ['/hi/finance/stock-bonus-calculator/', 'hi stock bonus', ['\u0915\u093F\u0938\u0940 \u092D\u0940 \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924']],
  ['/developer-tools/json-repair/', 'en json-repair', ['JSON']],
  ['/hash-tools/bcrypt-generator/', 'en bcrypt', ['bcrypt']],
];

(async () => {
  let pass = 0, fail = 0;
  for (const [p, name, must] of CHECKS) {
    let r;
    try { r = await get(p); } catch (e) { console.log(`ERR   ${name}: ${e.message}`); fail++; continue; }

    const text = r.buf.toString('utf8');
    const problems = [];
    if (r.status !== 200) problems.push(`status=${r.status}`);
    if (text.includes('\uFFFD')) problems.push('U+FFFD');
    if (C1.test(text)) problems.push('C1 control');
    const mo = text.match(MOJIBAKE);
    if (mo) problems.push(`mojibake ${JSON.stringify(mo[0])} x${mo.length}`);
    for (const m of must) if (!text.includes(m)) problems.push(`missing ${JSON.stringify(m)}`);

    // CJK must not appear in Latin-script or Devanagari page *prose*. The
    // language switcher deliberately renders each language in its own
    // script ("中文", "हिन्दी"), so those labels are excluded before counting.
    const langSegment = p.split('/').filter(Boolean)[0];
    const latinOrHindi = !['zh'].includes(langSegment);
    if (latinOrHindi) {
      const prose = text
        .replace(/<div class="lang-switch[^]*?<\/div>/g, '')
        .replace(/hrefLang="[^"]*"[^>]*>[^<]*</g, '');
      const cjk = prose.match(/[\u4E00-\u9FFF\u3000-\u303F\uFF00-\uFFEF]/g);
      if (cjk) problems.push(`CJK in prose x${cjk.length}: ${cjk.slice(0, 8).join('')}`);
    }

    if (problems.length === 0) { pass++; console.log(`PASS  ${name}`); }
    else { fail++; console.log(`FAIL  ${name}\n        ${problems.join('\n        ')}`); }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();