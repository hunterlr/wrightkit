/**
 * Diagnostic: find what makes the page wider than the mobile viewport.
 * Usage: node scripts/measure-mobile.js [url] [width]
 */
const { chromium, devices } = require('playwright');

const url = process.argv[2] || 'http://localhost:3000/';
const width = parseInt(process.argv[3] || '390', 10);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    ...devices['iPhone 13'],
    viewport: { width, height: 844 },
  });
  // The live site keeps the network busy (ads/analytics), so networkidle never
  // settles. Wait for load, then give the header a beat to lay out.
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);

  const report = await page.evaluate((vw) => {
    const doc = document.documentElement;
    const body = document.body;

    // Every element whose right edge sticks out past the viewport.
    const offenders = [];
    document.querySelectorAll('*').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      if (r.right > vw + 0.5) {
        offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.className && el.className.baseVal !== undefined
            ? el.className.baseVal
            : String(el.className || '')).slice(0, 60),
          id: el.id || '',
          width: Math.round(r.width),
          left: Math.round(r.left),
          right: Math.round(r.right),
          overflowBy: Math.round(r.right - vw),
          depth: (() => { let d = 0, n = el; while ((n = n.parentElement)) d++; return d; })(),
        });
      }
    });

    // Widths of the individual pieces inside the header bar.
    const headerBits = [];
    const header = document.querySelector('header');
    if (header) {
      const inner = header.querySelector('.header-inner');
      if (inner) {
        [...inner.children].forEach((child) => {
          const r = child.getBoundingClientRect();
          headerBits.push({
            tag: child.tagName.toLowerCase(),
            cls: String(child.className || '').slice(0, 40),
            width: Math.round(r.width),
          });
        });
      }
      const actions = header.querySelector('.header-actions');
      if (actions) {
        [...actions.children].forEach((child) => {
          const r = child.getBoundingClientRect();
          headerBits.push({
            tag: child.tagName.toLowerCase(),
            cls: String(child.className || '').slice(0, 40),
            width: Math.round(r.width),
            note: '  (inside .header-actions)',
          });
        });
      }
    }

    return {
      viewportWidth: vw,
      docScrollWidth: doc.scrollWidth,
      docClientWidth: doc.clientWidth,
      bodyScrollWidth: body.scrollWidth,
      hasHorizontalScroll: doc.scrollWidth > doc.clientWidth,
      headerBits,
      offenders: offenders.sort((a, b) => a.depth - b.depth).slice(0, 40),
    };
  }, width);

  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})().catch((e) => {
  console.error('FAILED:', e.message);
  process.exit(1);
});