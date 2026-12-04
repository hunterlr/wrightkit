const { chromium } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:4173';
const OUT_DIR = process.env.OUT_DIR || 'E:\\ai\\wrightkit\\.ui-review';

const pages = [
  // Tester 1: en full flow
  { name: 'home-en', path: '/', theme: 'light', vp: 'desktop' },
  { name: 'home-en-dark', path: '/', theme: 'dark', vp: 'desktop' },
  { name: 'finance-cat', path: '/finance/', theme: 'light', vp: 'desktop' },
  { name: 'tool-emi', path: '/finance/emi-calculator/', theme: 'light', vp: 'desktop' },
  { name: 'tool-emi-dark', path: '/finance/emi-calculator/', theme: 'dark', vp: 'desktop' },
  { name: 'all-tools', path: '/all-tools/', theme: 'light', vp: 'desktop' },
  { name: 'home-en-mobile', path: '/', theme: 'light', vp: 'mobile' },
  { name: 'tool-emi-mobile', path: '/finance/emi-calculator/', theme: 'light', vp: 'mobile' },
  { name: 'all-tools-mobile', path: '/all-tools/', theme: 'light', vp: 'mobile' },
  { name: 'home-mobile-menu', path: '/', theme: 'light', vp: 'mobile', openMenu: true },
  { name: 'tool-bmi', path: '/health/bmi-calculator/', theme: 'light', vp: 'desktop' },
  { name: 'guides', path: '/guides/', theme: 'light', vp: 'desktop' },
  { name: 'notfound', path: '/this-page-does-not-exist/', theme: 'light', vp: 'desktop' },
  // Tester 2: multi-language (home + tool + category per lang)
  { name: 'home-zh', path: '/zh/', theme: 'light', vp: 'desktop' },
  { name: 'home-es', path: '/es/', theme: 'light', vp: 'desktop' },
  { name: 'home-fr', path: '/fr/', theme: 'light', vp: 'desktop' },
  { name: 'home-de', path: '/de/', theme: 'light', vp: 'desktop' },
  { name: 'home-hi', path: '/hi/', theme: 'light', vp: 'desktop' },
  { name: 'tool-emi-zh', path: '/zh/finance/emi-calculator/', theme: 'light', vp: 'desktop' },
  { name: 'tool-emi-es', path: '/es/finance/emi-calculator/', theme: 'light', vp: 'desktop' },
  { name: 'tool-emi-fr', path: '/fr/finance/emi-calculator/', theme: 'light', vp: 'desktop' },
  { name: 'tool-emi-de', path: '/de/finance/emi-calculator/', theme: 'light', vp: 'desktop' },
  { name: 'tool-emi-hi', path: '/hi/finance/emi-calculator/', theme: 'light', vp: 'desktop' },
  { name: 'tool-emi-hi-dark', path: '/hi/finance/emi-calculator/', theme: 'dark', vp: 'desktop' },
  { name: 'tool-bmi-zh', path: '/zh/health/bmi-calculator/', theme: 'light', vp: 'desktop' },
  { name: 'cat-finance-zh', path: '/zh/finance/', theme: 'light', vp: 'desktop' },
  { name: 'cat-finance-hi', path: '/hi/finance/', theme: 'light', vp: 'desktop' },
  // Tester 3: dark + mobile variants
  { name: 'home-zh-dark-mobile', path: '/zh/', theme: 'dark', vp: 'mobile' },
  { name: 'home-es-dark-mobile', path: '/es/', theme: 'dark', vp: 'mobile' },
  { name: 'home-hi-dark-mobile', path: '/hi/', theme: 'dark', vp: 'mobile' },
  { name: 'tool-bmi-dark', path: '/health/bmi-calculator/', theme: 'dark', vp: 'desktop' },
  { name: 'tool-bmi-dark-mobile', path: '/health/bmi-calculator/', theme: 'dark', vp: 'mobile' },
];

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Users\\hunter\\AppData\\Local\\ms-playwright\\chromium-1208\\chrome-win64\\chrome.exe',
  });
  for (const p of pages) {
    const vp = p.vp === 'mobile'
      ? { width: 390, height: 844 }
      : { width: 1366, height: 900 };
    const ctx = await browser.newContext({ viewport: vp });
    await ctx.addInitScript((theme) => {
      try { localStorage.setItem('theme', theme); } catch (e) {}
      try { localStorage.setItem('cookieConsent', JSON.stringify({ necessary: true, analytics: false, marketing: false })); } catch (e) {}
    }, p.theme);
    const page = await ctx.newPage();
    try {
      const resp = await page.goto(BASE + p.path, { waitUntil: 'networkidle', timeout: 30000 });
      console.log(p.name, 'status=', resp ? resp.status() : 'n/a');
    } catch (e) {
      console.log(p.name, 'goto error:', e.message);
    }
    if (p.openMenu) {
      const label = await page.$('label.mobile-toggle');
      if (label) { await label.click(); await page.waitForTimeout(400); }
    }
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT_DIR}\\${p.name}.png`, fullPage: true });
    await ctx.close();
    console.log('saved', p.name);
  }
  await browser.close();
})();
