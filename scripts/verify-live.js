// Live check: every URL in every sitemap must return 200 and carry real
// content (not an error page). Runs with bounded concurrency.
const BASE = process.env.BASE_URL || 'https://wrightkit.pages.dev';
const MAPS = ['sitemap-core.xml', 'sitemap-categories.xml', 'sitemap-tools-en.xml', 'sitemap-tools-zh.xml', 'sitemap-tools-other.xml'];
const CONCURRENCY = 20;

async function main() {
  const urls = [];
  for (const m of MAPS) {
    const res = await fetch(`${BASE}/${m}`);
    if (!res.ok) { console.log(`FAILED to fetch ${m}: HTTP ${res.status}`); process.exit(1); }
    const xml = await res.text();
    for (const u of xml.match(/<loc>([^<]+)<\/loc>/g) || []) {
      urls.push(u.replace(/<\/?loc>/g, '').trim());
    }
  }
  const unique = [...new Set(urls)];
  console.log(`sitemap URLs: ${unique.length} (${MAPS.length} maps, ${urls.length} total incl. dupes)\n`);

  const failures = [];
  let done = 0;
  const queue = [...unique];

  async function worker() {
    while (queue.length) {
      const u = queue.shift();
      try {
        const r = await fetch(u, { redirect: 'follow' });
        const body = r.ok ? await r.text() : '';
        const problems = [];
        if (r.status !== 200) problems.push('HTTP ' + r.status);
        else {
          // Only inspect rendered body text: the HTML also carries inlined
          // not-found flight data, which matches error phrases on every page.
          const text = body
            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ');
          if (!/<h1[\s>]/i.test(body)) problems.push('no H1');
          if (/<h1[\s>][^>]*>\s*(404|Page not found|Not Found|页面不存在)/i.test(body)) {
            problems.push('error-page content');
          }
          if (body.includes('\uFFFD')) problems.push('encoding corruption');
          if (body.length < 3000) problems.push('suspiciously small (' + body.length + 'B)');
          if (text.trim().length < 400) problems.push('almost no visible text');
        }
        if (problems.length) failures.push({ u, problems });
      } catch (e) {
        failures.push({ u, problems: ['fetch error: ' + e.message] });
      }
      done++;
      if (done % 250 === 0) process.stdout.write(`  ...${done}/${unique.length}\r`);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  console.log(`\nchecked ${unique.length} URLs, ${failures.length} problem(s)`);
  if (failures.length) {
    const byKind = {};
    for (const f of failures) for (const p of f.problems) (byKind[p] = byKind[p] || []).push(f.u);
    for (const [k, v] of Object.entries(byKind)) {
      console.log(`\n  ${k}: ${v.length}`);
      v.slice(0, 10).forEach(u => console.log('     ' + u));
      if (v.length > 10) console.log(`     ...+${v.length - 10}`);
    }
    process.exit(1);
  }
  console.log('ALL URLS OK');
}
main();