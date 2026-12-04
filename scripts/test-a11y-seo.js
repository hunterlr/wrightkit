// Accessibility + content-integrity audit of the 5 new pages.
const { chromium } = require('playwright');
const BASE = process.env.BASE_URL || 'http://localhost:4173';

const TOOLS = [
  'developer-tools/json-repair',
  'calculators/quadratic-equation-solver',
  'pdf-tools/pdf-metadata-remover',
  'health/blood-alcohol-content-calculator',
  'hash-tools/bcrypt-generator',
];

let pass = 0, fail = 0;
const ok = (c, l, e = '') => { if (c) { pass++; console.log('  PASS  ' + l); } else { fail++; console.log('  FAIL  ' + l + (e ? '  -> ' + e : '')); } };

(async () => {
  const b = await chromium.launch();

  for (const tool of TOOLS) {
    console.log('\n=== ' + tool + ' ===');
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await p.goto(BASE + '/' + tool + '/', { waitUntil: 'load' });
    await p.waitForTimeout(600);

    // SEO head
    const meta = await p.evaluate(() => ({
      title: document.title,
      desc: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
      h1: document.querySelectorAll('h1').length,
      ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute('content') || '',
    }));
    ok(meta.title.length > 10 && meta.title.length <= 60, `title length ${meta.title.length} (<=60)`);
    ok(meta.desc.length > 50 && meta.desc.length <= 160, `description length ${meta.desc.length} (<=160)`);
    ok(meta.h1 === 1, `exactly one H1 (found ${meta.h1})`);
    ok(meta.canonical.includes(tool), 'canonical points at this tool', meta.canonical);
    ok(meta.ogUrl.includes(tool), 'og:url matches the page', meta.ogUrl);

    // hreflang: should cover all 6 languages
    const hreflangs = await p.locator('link[rel="alternate"][hreflang]').evaluateAll(
      els => els.map(e => e.getAttribute('hreflang'))
    );
    const need = ['en', 'zh', 'es', 'hi', 'fr', 'de'];
    const missing = need.filter(l => !hreflangs.includes(l));
    ok(missing.length === 0, `hreflang covers all 6 languages (missing: ${missing.join(',') || 'none'})`);

    // JSON-LD
    const ld = await p.locator('script[type="application/ld+json"]').allTextContents();
    const types = [];
    let invalid = 0;
    for (const raw of ld) {
      try { const j = JSON.parse(raw); types.push(j['@type']); } catch { invalid++; }
    }
    ok(invalid === 0, 'all JSON-LD blocks parse');
    for (const t of ['BreadcrumbList', 'SoftwareApplication', 'FAQPage', 'HowTo', 'WebPage']) {
      ok(types.includes(t), `schema: ${t}`);
    }

    // Images / alt text
    const imgsNoAlt = await p.locator('img:not([alt])').count();
    ok(imgsNoAlt === 0, `all images have alt text (${imgsNoAlt} missing)`);

    // Buttons must have an accessible name
    const unnamed = await p.locator('button').evaluateAll(
      els => els.filter(b => !(b.textContent || '').trim() && !b.getAttribute('aria-label')).length
    );
    ok(unnamed === 0, `all buttons have an accessible name (${unnamed} without)`);

    // Inputs must have a label
    const unlabeled = await p.locator('input, select').evaluateAll(
      els => els.filter(el => {
        if (el.type === 'hidden' || el.type === 'file') return false;
        const id = el.id;
        const byFor = id && document.querySelector(`label[for="${id}"]`);
        const wrapped = el.closest('label');
        const aria = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
        return !(byFor || wrapped || aria);
      }).length
    );
    ok(unlabeled === 0, `all form fields have labels (${unlabeled} without)`);

    await p.close();
  }

  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });