// Cross-check the new pages plus the pages they link to, at several widths.
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE_URL || 'http://localhost:4173';

const PAGES = [
  '/', '/calculators/', '/hash-tools/', '/pdf-tools/', '/health/', '/developer-tools/',
  '/health/blood-alcohol-content-calculator/', '/hash-tools/bcrypt-generator/',
  '/pdf-tools/pdf-metadata-remover/', '/developer-tools/json-repair/',
  '/calculators/quadratic-equation-solver/',
  '/zh/health/blood-alcohol-content-calculator/', '/hi/hash-tools/bcrypt-generator/',
  '/de/pdf-tools/pdf-metadata-remover/', '/fr/developer-tools/json-repair/',
  '/es/calculators/quadratic-equation-solver/',
];
const WIDTHS = [320, 375, 390, 768, 1024];

(async () => {
  const b = await chromium.launch();
  let bad = 0, total = 0;

  for (const w of WIDTHS) {
    const p = await b.newPage({ ...devices['iPhone 13'], viewport: { width: w, height: 900 } });
    for (const path of PAGES) {
      total++;
      try {
        await p.goto(BASE + path, { waitUntil: 'load', timeout: 45000 });
        await p.waitForTimeout(700);
        const m = await p.evaluate(() => ({
          s: document.documentElement.scrollWidth,
          c: document.documentElement.clientWidth,
        }));
        if (m.s > m.c + 0.5) { bad++; console.log(`OVERFLOW ${w}px  ${path}  +${m.s - m.c}px`); }
      } catch (e) {
        bad++;
        console.log(`ERROR    ${w}px  ${path}  ${e.message.slice(0, 60)}`);
      }
    }
    await p.close();
  }

  // Desktop: no overflow and the language switcher must still work.
  const d = await b.newPage({ viewport: { width: 1440, height: 900 } });
  for (const path of PAGES) {
    total++;
    await d.goto(BASE + path, { waitUntil: 'load', timeout: 45000 });
    const m = await d.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
    if (m.s > m.c + 0.5) { bad++; console.log(`OVERFLOW 1440px  ${path}  +${m.s - m.c}px`); }
  }
  ok = await d.locator('.more-wrapper').first().isVisible().catch(() => false);
  if (!ok) { bad++; console.log('REGRESSION: "More" dropdown missing on desktop'); }
  await d.close();

  await b.close();
  console.log(`\nchecked ${total} page/width combinations, ${bad} problem(s)`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });