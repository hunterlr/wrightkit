/**
 * Measure the full extent of Cloudflare's email obfuscation across the site.
 *
 * The transform replaces a bare address in the HTML with an anchor pointing at
 * /cdn-cgi/l/email-protection. That has three consequences worth counting
 * precisely rather than sampling:
 *
 *   a crawler no longer sees the address as text;
 *   React's hydration disagrees with the markup it was given, because the
 *     element it rendered is not the element that arrived;
 *   the address is only readable once Cloudflare's script decodes it, so a
 *   visitor without JavaScript sees a placeholder.
 *
 * The previous pass sampled twenty-two routes. This one walks the sitemap so
 * the figure covers the whole site.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.BASE_URL || 'https://wrightkit.com';

/* ---- collect the sitemap URLs ---- */

// The generated sitemaps sit directly in out/. sitemap-index.xml lists the
// others rather than containing loc elements, so it is skipped.
const sitemapDir = path.join(ROOT, 'out');
const urls = new Set();

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith('.xml') && e.name !== 'sitemap-index.xml') acc.push(p);
  }
  return acc;
}

for (const f of walk(sitemapDir)) {
  const xml = fs.readFileSync(f, 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const u = m[1].replace('https://www.wrightkit.com', '').replace('https://wrightkit.com', '');
    urls.add(u);
  }
}

// Fall back to the built pages if the sitemaps are not where we expect.
const routes = urls.size ? [...urls] : null;
if (!routes) {
  console.error('no sitemap URLs found; nothing to audit');
  process.exit(1);
}

console.log(`sitemap URLs: ${routes.length}\n`);

(async () => {
  const affected = [];
  const byLang = {};
  const withPlain = [];
  let checked = 0;

  // Sequential rather than parallel: a few hundred simultaneous requests would
  // look like a load test to the edge.
  for (const route of routes) {
    let html = '';
    try {
      const res = await fetch(`${BASE}${route}`, { headers: { 'user-agent': 'mailto-audit' } });
      if (!res.ok) continue;
      html = await res.text();
    } catch {
      continue;
    }
    checked++;

    const obf = (html.match(/__cf_email__/g) || []).length;
    if (obf === 0) continue;

    // Addresses still readable as plain text by a crawler.
    const plain = (html.match(/[\w.+-]+@[\w-]+\.[\w.-]{2,}/g) || [])
      .filter((m) => !/protected|cfemail|cloudflare/i.test(m));

    affected.push({ route, obf, plain: plain.length });
    const seg = route.replace(/^\//, '').split('/')[0];
    const lang = ['zh', 'es', 'hi', 'fr', 'de'].includes(seg) ? seg : 'en';
    byLang[lang] = (byLang[lang] || 0) + obf;
    if (plain.length) withPlain.push({ route, plain });
  }

  console.log(`pages fetched: ${checked}`);
  console.log(`pages with rewritten addresses: ${affected.length}  (${((affected.length / checked) * 100).toFixed(1)}%)\n`);

  console.log('rewritten addresses by language:');
  Object.entries(byLang).sort((a, b) => b[1] - a[1])
    .forEach(([l, n]) => console.log(`  ${l}: ${n}`));

  console.log('\naffected pages:');
  affected.sort((a, b) => b.obf - a.obf).slice(0, 40)
    .forEach((r) => console.log(`  ${String(r.obf).padStart(3)}  ${r.route}`));
  if (affected.length > 40) console.log(`  ...and ${affected.length - 40} more`);

  console.log('\n--- the pages that matter most ---');
  const key = affected.filter((r) => /\/(contact|about|privacy)/.test(r.route));
  if (key.length === 0) {
    console.log('  no contact, about or privacy page is affected');
  } else {
    key.forEach((r) => console.log(`  ${String(r.obf).padStart(3)} rewrites  ${r.route}`));
  }
})();