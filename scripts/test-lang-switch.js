/**
 * Functional check for the new language dropdown + desktop regression check.
 */
const { chromium, devices } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:3000';

function ok(cond, label, extra = '') {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${extra ? '  -> ' + extra : ''}`);
  if (!cond) process.exitCode = 1;
}

(async () => {
  const browser = await chromium.launch();

  // ---------- Mobile ----------
  const mobile = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } });
  await mobile.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });

  const trigger = mobile.locator('.lang-switch-trigger');
  ok(await trigger.isVisible(), 'mobile: language dropdown trigger is visible');
  ok((await trigger.innerText()).includes('EN'), 'mobile: trigger shows current code', await trigger.innerText());

  const panel = mobile.locator('.lang-switch-panel');
  ok(!(await panel.isVisible()), 'mobile: panel is closed by default');

  await trigger.click();
  await panel.waitFor({ state: 'visible', timeout: 5000 });
  ok(await panel.isVisible(), 'mobile: panel opens on click');

  const items = await panel.locator('.lang-switch-item').all();
  ok(items.length === 6, 'mobile: panel lists all 6 languages', String(items.length));

  const texts = await panel.locator('.lang-switch-item').allInnerTexts();
  ok(texts.some((x) => x.includes('中文')), 'mobile: full native labels shown', JSON.stringify(texts));
  ok(
    (await panel.locator('.lang-switch-item.is-current').innerText()).includes('EN'),
    'mobile: current language marked'
  );

  // Panel must stay inside the viewport.
  const box = await panel.boundingBox();
  const vp = mobile.viewportSize();
  ok(box.x >= 0 && box.x + box.width <= vp.width, 'mobile: panel stays within viewport', JSON.stringify(box));

  // Links carry hreflang + correct href.
  const hrefs = await panel.locator('a.lang-switch-item').evaluateAll((els) =>
    els.map((e) => ({ href: new URL(e.getAttribute('href'), location.origin).pathname, hl: e.getAttribute('hreflang') }))
  );
  ok(hrefs.length === 5, 'mobile: 5 non-current languages are links', String(hrefs.length));
  ok(hrefs.every((h) => h.hl), 'mobile: every link has hreflang');
  const zhLink = hrefs.find((h) => h.hl === 'zh');
  ok(zhLink && zhLink.href === '/zh/', 'mobile: zh link points at /zh/', zhLink && zhLink.href);

  // Outside click closes.
  await mobile.locator('.header-logo').click();
  await panel.waitFor({ state: 'hidden', timeout: 5000 });
  ok(!(await panel.isVisible()), 'mobile: closes on outside click');

  // Escape closes.
  await trigger.click();
  await panel.waitFor({ state: 'visible' });
  await mobile.keyboard.press('Escape');
  await panel.waitFor({ state: 'hidden', timeout: 5000 });
  ok(!(await panel.isVisible()), 'mobile: closes on Escape');

  // Language switch preserves the path.
  await mobile.goto(BASE + '/finance/mortgage-calculator/', { waitUntil: 'load', timeout: 60000 });
  await mobile.locator('.lang-switch-trigger').click();
  await mobile.locator('.lang-switch-panel a[hreflang="zh"]').click();
  await mobile.waitForURL('**/zh/finance/mortgage-calculator/', { timeout: 20000 });
  ok(
    new URL(mobile.url()).pathname.replace(/\/$/, '') === '/zh/finance/mortgage-calculator',
    'mobile: switching lang keeps current path',
    mobile.url()
  );

  // ---------- Desktop ----------
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktop.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 });

  ok(await desktop.locator('.lang-switch-trigger').isVisible(), 'desktop: language trigger visible');
  ok(await desktop.locator('.more-wrapper').isVisible(), 'desktop: "More" button still visible');
  ok(await desktop.locator('.desktop-nav-wrap').isVisible(), 'desktop: main nav still visible');
  ok(!(await desktop.locator('.mobile-toggle').isVisible()), 'desktop: hamburger hidden');

  const dOverflow = await desktop.evaluate(() => ({
    s: document.documentElement.scrollWidth,
    c: document.documentElement.clientWidth,
  }));
  ok(dOverflow.s <= dOverflow.c, 'desktop: no horizontal overflow', JSON.stringify(dOverflow));

  await desktop.locator('.lang-switch-trigger').click();
  await desktop.locator('.lang-switch-panel.open').waitFor({ timeout: 5000 });
  const dBox = await desktop.locator('.lang-switch-panel').boundingBox();
  ok(dBox.x + dBox.width <= 1440, 'desktop: panel stays within viewport', JSON.stringify(dBox));

  // "More" dropdown still works on desktop.
  await desktop.keyboard.press('Escape');
  await desktop.locator('.more-btn').click();
  await desktop.locator('.dropdown-panel.open').waitFor({ timeout: 5000 });
  ok(await desktop.locator('.dropdown-panel.open').isVisible(), 'desktop: "More" dropdown still opens');

  await browser.close();
  console.log(process.exitCode ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASSED');
})().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});