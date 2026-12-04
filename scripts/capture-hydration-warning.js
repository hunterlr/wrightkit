/**
 * Capture React's unminified hydration warning from the development server.
 *
 * The production build collapses the diagnostic to "Minified React error #425",
 * which names neither the element nor the two strings that differ. Running the
 * same page against `next dev` makes React print both, which is the only way to
 * know what actually disagrees.
 */
const { chromium } = require('playwright');

const BASE = process.env.DEV_URL || 'http://localhost:4310';
const ROUTES = (process.argv[2] || '/text-tools/email-extractor/').split(',');

(async () => {
  const b = await chromium.launch();

  for (const route of ROUTES) {
    const context = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();

    const messages = [];
    page.on('console', (m) => {
      const t = m.text();
      if (/hydrat|did not match|server rendered|Expected server/i.test(t)) messages.push(t);
    });
    page.on('pageerror', (e) => {
      const t = e.message;
      if (/hydrat|did not match|server rendered/i.test(t)) messages.push(t);
    });

    await page.goto(`${BASE}${route}`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(6000);

    console.log(`\n===== ${route} =====`);
    if (messages.length === 0) {
      console.log('  no hydration warning');
    } else {
      const seen = new Set();
      for (const m of messages) {
        if (seen.has(m)) continue;
        seen.add(m);
        console.log(`  ${m.slice(0, 900)}`);
        console.log('');
      }
    }

    await context.close();
  }

  await b.close();
})();