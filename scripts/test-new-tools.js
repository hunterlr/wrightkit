// Smoke-test the 5 new tools against the built static output.
const { chromium } = require('playwright');
const BASE = process.env.BASE_URL || 'http://localhost:4173';

let pass = 0, fail = 0;
function ok(cond, label, extra = '') {
  if (cond) { pass++; console.log('PASS  ' + label); }
  else { fail++; console.log('FAIL  ' + label + (extra ? '  -> ' + extra : '')); }
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  // --- 1. Quadratic solver: two distinct real roots ---
  await page.goto(BASE + '/calculators/quadratic-equation-solver/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const setCoeffs = async (a, b, c) => {
    const inputs = page.locator('input[inputmode="decimal"]');
    await inputs.nth(0).fill(a);
    await inputs.nth(1).fill(b);
    await inputs.nth(2).fill(c);
    await page.getByRole('button', { name: /solve/i }).click();
    await page.waitForTimeout(300);
  };
  await setCoeffs('1', '-5', '6');
  let body = await page.locator('body').innerText();
  ok(/\b3\b/.test(body) && /\b2\b/.test(body), 'quadratic: roots 3 and 2 found', body.slice(0, 200));

  await setCoeffs('1', '2', '5');
  body = await page.locator('body').innerText();
  ok(/-1\s*\+\s*2i/.test(body) || /2i/.test(body), 'quadratic: complex roots reported', body.slice(0, 300));

  await setCoeffs('0', '2', '-4');
  // Scope to the result panel: the page intro legitimately contains "x".
  const panel = page.locator('text=Working').locator('xpath=ancestor::div[contains(@style,"primary-light")]');
  const panelText = await panel.innerText().catch(() => '');
  // The working line reads "x = −(−4) / 2 = 2" (U+2212 minus), so assert on
// the trailing result rather than matching a literal "x = 2".
  ok(/linear equation/.test(panelText) && /=\s*2\s*$/.test(panelText.trim()),
    'quadratic: a=0 degrades to the linear root 2',
    JSON.stringify(panelText));
  ok(!/NaN|undefined|Infinity/.test(panelText), 'quadratic: no NaN/undefined in the result panel');

  // --- 2. JSON repair ---
  await page.goto(BASE + '/developer-tools/json-repair/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.locator('textarea').first().fill('{"name":"Ada","role":"engineer",}');
  await page.getByRole('button', { name: /^repair$/i }).click();
  await page.waitForTimeout(400);
  body = await page.locator('body').innerText();
  ok(/valid json/i.test(body), 'json-repair: reports valid after fixing trailing comma');
  let outVal = await page.locator('textarea').nth(1).inputValue();
  ok(JSON.parse(outVal).role === 'engineer', 'json-repair: output parses with intact data', outVal);

  // A truncated document must be reported honestly, not silently accepted.
  await page.locator('textarea').first().fill('{"a":1,"b":{"c":2');
  await page.getByRole('button', { name: /^repair$/i }).click();
  await page.waitForTimeout(400);
  body = await page.locator('body').innerText();
  ok(/could not fully repair/i.test(body), 'json-repair: truncated input is rejected', body.slice(0, 200));

  // --- 3. bcrypt generator ---
  await page.goto(BASE + '/hash-tools/bcrypt-generator/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.locator('input[type="password"]').fill('test-password-123');
  await page.getByRole('button', { name: /generate hash/i }).click();
  await page.waitForTimeout(2500);
  body = await page.locator('body').innerText();
  const m = body.match(/\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}/);
  ok(!!m, 'bcrypt: produced a well-formed hash', m ? m[0].slice(0, 20) + '...' : body.slice(0, 300));

  // Verify mode: correct password must match, wrong must not.
  if (m) {
    await page.getByRole('button', { name: /^verify$/i }).click();
    await page.locator('input[placeholder="$2b$12$..."]').fill(m[0]);
    await page.getByRole('button', { name: /verify password/i }).click();
    await page.waitForTimeout(2500);
    body = await page.locator('body').innerText();
    ok(/matches this hash/i.test(body), 'bcrypt: correct password verifies');

    await page.locator('input[type="password"]').fill('wrong-password');
    await page.getByRole('button', { name: /verify password/i }).click();
    await page.waitForTimeout(2500);
    body = await page.locator('body').innerText();
    ok(/does not match/i.test(body), 'bcrypt: wrong password is rejected');
  }

  // --- 4. BAC calculator ---
  await page.goto(BASE + '/health/blood-alcohol-content-calculator/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /^add$/i }).click();
  await page.getByRole('button', { name: /^add$/i }).click();
  await page.waitForTimeout(300);
  body = await page.locator('body').innerText();
  ok(/Estimated BAC now/i.test(body), 'bac: renders result panel');
  ok(!/NaN|Infinity/.test(body), 'bac: no NaN/Infinity in output');
  ok(/never use it to decide/i.test(body), 'bac: carries the safety warning');

  // --- 5. PDF metadata remover ---
  await page.goto(BASE + '/pdf-tools/pdf-metadata-remover/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  ok(await page.locator('input[type="file"]').count() > 0, 'pdf: file input present');
  body = await page.locator('body').innerText();
  ok(/never uploaded/i.test(body), 'pdf: states files are not uploaded');

  // --- 6. Content architecture on a rendered page ---
  await page.goto(BASE + '/developer-tools/json-repair/', { waitUntil: 'load' });
  await page.waitForTimeout(600);
  body = await page.locator('body').innerText();
  const faqCount = (body.match(/^\s*Q:/gm) || []).length;
  const h2s = await page.locator('h2').allInnerTexts();
  ok(h2s.some(h => /what is/i.test(h)), 'page: renders the What Is section', h2s.join(' | '));
  ok(h2s.some(h => /how to use/i.test(h)), 'page: renders the How to Use section');
  ok(faqCount >= 5 || (await page.locator('details').count()) >= 5, 'page: renders at least 5 FAQ entries');
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  const types = ld.map(t => { try { const j = JSON.parse(t); return j['@type']; } catch { return 'INVALID'; } });
  ok(!types.includes('INVALID'), 'page: JSON-LD is valid JSON', types.join(','));
  ok(types.includes('FAQPage'), 'page: FAQPage schema present', types.join(','));

  ok(errors.length === 0, 'no uncaught page errors', errors.join(' | '));

  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });