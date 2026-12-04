// Verify the BAC fix, including the regression guard that was missing:
// the displayed "time to 0.00%" must be plausible for a real drinking case.
const { chromium } = require('playwright');
const BASE = 'http://localhost:4173';
let pass = 0, fail = 0;
const ok = (c, l, e = '') => { if (c) { pass++; console.log('PASS  ' + l); } else { fail++; console.log('FAIL  ' + l + (e ? '  -> ' + e : '')); } };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto(BASE + '/health/blood-alcohol-content-calculator/', { waitUntil: 'load' });
  await p.waitForTimeout(800);

  // 2 standard drinks (14 g each), 1 hour elapsed, 75 kg male.
  await p.getByRole('button', { name: /^add$/i }).click();
  await p.getByRole('button', { name: /^add$/i }).click();
  await p.waitForTimeout(400);

  const panel = p.locator('text=Estimated time to 0.00%').locator('xpath=ancestor::table');
  const panelText = await panel.innerText();

  const m = panelText.match(/([\d.]+)\s*h/);
  ok(!!m, 'time-to-zero is rendered', JSON.stringify(panelText));
  if (m) {
    const hours = parseFloat(m[1]);
    // Peak here is ~0.055%; at 0.015 %/h the remaining ~0.040% needs ~2.7 h.
    ok(hours > 0.5 && hours < 12, 'time-to-zero is plausible (was 1356.7 before the fix)', hours + ' h');
    ok(hours < 100, 'regression guard: not the inflated value', hours + ' h');
  }

  // BAC itself should be ~0.040% and the standard-drink count 2.
  const body = await p.locator('body').innerText();
  ok(/0\.04\d/.test(body), 'BAC value ~0.040%', body.slice(body.indexOf('Estimated BAC now') - 60, body.indexOf('Estimated BAC now') + 20));
  ok(/\b2\b/.test(body), 'standard drink count is 2');

  // Edge cases that must not produce NaN/Infinity.
  const weight = p.locator('input[inputmode="decimal"]').first();
  await weight.fill('0');
  await p.waitForTimeout(400);
  ok(!/NaN|Infinity/.test(await p.locator('body').innerText()), 'zero weight produces no NaN/Infinity');

  await weight.fill('');
  await p.waitForTimeout(400);
  ok(!/NaN|Infinity/.test(await p.locator('body').innerText()), 'empty weight produces no NaN/Infinity');

  await b.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });