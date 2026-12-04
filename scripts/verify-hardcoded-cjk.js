/**
 * Confirm the two hard-coded CJK leaks are gone from the rendered output.
 *
 * These strings were baked into a component rather than a locale file, so no
 * amount of translation work would have removed them: the Chinese character
 * was appended in JSX and rendered identically for all six languages.
 */
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:4173';

const PAGES = [
  // [path, forbidden, description]
  ['/developer-tools/color-contrast-checker/', '\u793A\u4F8B\u6587\u672C', 'sample text must not carry CJK'],
  ['/es/developer-tools/color-contrast-checker/', '\u6587\u672C', 'es sample text: no stray CJK'],
  ['/fr/developer-tools/color-contrast-checker/', '\u6587\u672C', 'fr sample text: no stray CJK'],
  ['/de/developer-tools/color-contrast-checker/', '\u793A\u4F8B\u6587\u672C', 'de sample text: no CJK'],
  ['/hi/developer-tools/color-contrast-checker/', '\u793A\u4F8B\u6587\u672C', 'hi sample text: no CJK'],
  ['/finance/stock-bonus-calculator/', '\u80A1', 'en shares label: no 股'],
  ['/zh/finance/stock-bonus-calculator/', '\uff08\u80A1\uff09', 'zh shares label: no (股)'],
  ['/hi/finance/stock-bonus-calculator/', '\u80A1', 'hi shares label: no 股'],
  ['/de/finance/stock-bonus-calculator/', '\u80A1', 'de shares label: no 股'],
];

const CJK = /[\u4E00-\u9FFF\u3000-\u303F\uFF00-\uFFEF]/;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  let pass = 0, fail = 0;

  for (const [url, forbidden, desc] of PAGES) {
    // The zh pages are legitimately Chinese, so strip the language switcher,
    // which must render each language in its own script.
    const isZh = /^\/zh\//.test(url);
    try {
      await p.goto(BASE + url, { waitUntil: 'load', timeout: 30000 });
      await p.waitForTimeout(500);
      const text = await p.locator('body').innerText();
      const visible = text.split('\n').filter((l) => !/^(中文|English|Español|हिन्दी|Français|Deutsch|EN|ES|HI|FR|DE|ZH)$/.test(l.trim())).join('\n');

      const problems = [];
      if (visible.includes(forbidden)) problems.push(`forbidden ${JSON.stringify(forbidden)}`);
      if (!isZh) {
        const cjk = visible.match(CJK);
        if (cjk) problems.push(`CJK x${cjk.length}: ${cjk.slice(0, 6).join('')}`);
      }
      if (problems.length) { fail++; console.log(`FAIL  ${url}\n        ${problems.join('\n        ')}`); }
      else { pass++; console.log(`PASS  ${url}  (${desc})`); }
    } catch (e) {
      fail++;
      console.log(`ERR   ${url}: ${e.message.slice(0, 80)}`);
    }
  }

  // Show the corrected label so the result is visible, not just asserted.
  await p.goto(`${BASE}/hi/finance/stock-bonus-calculator/`, { waitUntil: 'load' });
  await p.waitForTimeout(400);
  const labels = await p.locator('label').allInnerTexts();
  console.log(`\nhi/finance/stock-bonus-calculator labels:`);
  labels.slice(0, 4).forEach((l) => console.log(`  ${JSON.stringify(l)}`));

  await p.goto(`${BASE}/es/developer-tools/color-contrast-checker/`, { waitUntil: 'load' });
  await p.waitForTimeout(400);
  const sample = await p.locator('span').filter({ hasText: /muestra|Sample|Beispiel|Exemple/i }).first().innerText().catch(() => '(not found)');
  console.log(`\nes/developer-tools/color-contrast-checker sample text: ${JSON.stringify(sample)}`);

  console.log(`\n${pass} passed, ${fail} failed`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();