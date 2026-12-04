/**
 * Measure how much of the site Cloudflare's email obfuscation rewrites.
 *
 * The transform replaces a bare email address in the HTML with an anchor
 * pointing at /cdn-cgi/l/email-protection, which both hides the address from a
 * crawler and makes React's hydration disagree with the markup it was given.
 * It is an edge setting rather than something the repository controls, so the
 * question is how far it reaches.
 */
const PAGES = [
  '/', '/zh/', '/es/', '/hi/', '/fr/', '/de/',
  '/contact/', '/zh/contact/', '/es/contact/',
  '/about/', '/privacy/', '/all-tools/',
  '/text-tools/email-extractor/', '/es/text-tools/email-extractor/',
  '/converters/json-to-csv/', '/es/converters/json-to-csv/',
  '/developer-tools/json-repair/', '/developer-tools/api-tester/',
  '/text-tools/word-counter/', '/other/privacy-policy-generator/',
  '/finance/emi-calculator/', '/health/bmi-calculator/',
];

const BASE = process.env.BASE_URL || 'https://wrightkit.com';

(async () => {
  let affected = 0;
  const rows = [];

  for (const route of PAGES) {
    const res = await fetch(`${BASE}${route}`);
    const html = await res.text();
    const obfuscated = (html.match(/__cf_email__/g) || []).length;
    const protection = (html.match(/\/cdn-cgi\/l\/email-protection/g) || []).length;
    // Addresses still present in plain text, which is what a crawler reads.
    const plain = (html.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) || []).filter((m) => !/protected/i.test(m));

    if (obfuscated > 0) affected++;
    rows.push({ route, obfuscated, protection, plain: plain.length });
  }

  console.log(`checked ${PAGES.length} pages against ${BASE}\n`);
  console.log('obfuscated  url  plain  route');
  for (const r of rows) {
    console.log(`   ${String(r.obfuscated).padStart(6)}  ${String(r.protection).padStart(4)}  ${String(r.plain).padStart(5)}  ${r.route}`);
  }
  console.log(`\npages with rewritten email addresses: ${affected} of ${PAGES.length}`);

  // Response headers that hint at which feature is responsible.
  const probe = await fetch(`${BASE}/text-tools/email-extractor/`);
  console.log('\nresponse headers from the affected page:');
  for (const h of ['server', 'cf-cache-status', 'cf-ray', 'x-content-type-options']) {
    console.log(`  ${h.padEnd(20)} ${probe.headers.get(h) || '(none)'}`);
  }
})();