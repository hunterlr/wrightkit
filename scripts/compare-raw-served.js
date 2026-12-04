/**
 * Fetch the raw bytes the server returns and compare them with the local build.
 *
 * Reading the page through a browser returns the hydrated DOM, where the
 * browser has already reserialised inline styles with spaces after the colons.
 * That makes a browser-side comparison useless for deciding whether the server
 * sent the markup React expects. Fetching over HTTP removes the browser from
 * the comparison and shows exactly what the origin delivered.
 *
 * If the served bytes differ from the local build in any way beyond chunk
 * hashes, something between the build and the visitor is rewriting the HTML,
 * and that is a far more likely cause of a production-only hydration warning
 * than a defect in the component.
 */
const fs = require('fs');
const path = require('path');

const ROUTE = process.argv[2] || '/text-tools/email-extractor/';
const BASE = process.env.BASE_URL || 'https://wrightkit.com';
const LOCAL = path.resolve(__dirname, '..', 'out', ROUTE.replace(/^\//, ''), 'index.html');

const local = fs.readFileSync(LOCAL, 'utf8');

(async () => {
  const res = await fetch(`${BASE}${ROUTE}`, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; hydration-audit)' } });
  const served = await res.text();

  console.log(`route: ${ROUTE}`);
  console.log(`  status          : ${res.status}`);
  console.log(`  content-encoding: ${res.headers.get('content-encoding') || '(none)'}`);
  console.log(`  cf-cache-status : ${res.headers.get('cf-cache-status') || '(none)'}`);
  console.log(`  server          : ${res.headers.get('server') || '(none)'}`);
  console.log(`  local bytes     : ${Buffer.byteLength(local)}`);
  console.log(`  served bytes    : ${Buffer.byteLength(served)}`);

  if (local === served) {
    console.log('\n  byte-identical to the local build');
    return;
  }

  let i = 0;
  while (i < local.length && i < served.length && local[i] === served[i]) i++;
  console.log(`\n  first difference at character ${i}\n`);
  console.log('  local : ' + JSON.stringify(local.slice(Math.max(0, i - 100), i + 200)));
  console.log('  served: ' + JSON.stringify(served.slice(Math.max(0, i - 100), i + 200)));

  // Chunk hashes differ between builds and are expected.
  const hashes = (s) => new Set([...s.matchAll(/\/_next\/static\/[^"']*\/([a-zA-Z0-9_-]{8,})\.(js|css)/g)].map((m) => m[1]));
  const lh = hashes(local);
  const sh = hashes(served);
  const onlyLocal = [...lh].filter((h) => !sh.has(h));
  const onlyServed = [...sh].filter((h) => !lh.has(h));
  console.log(`\n  chunk hashes only in local : ${onlyLocal.length}`);
  console.log(`  chunk hashes only in served: ${onlyServed.length}`);

  // Strip every hashed asset reference and compare again.
  const strip = (s) => s.replace(/\/_next\/static\/[^"']*\/[a-zA-Z0-9_-]{8,}\.(js|css)/g, '/_next/static/X');
  const ls = strip(local);
  const ss = strip(served);
  console.log(`\n  with asset hashes normalised:`);
  console.log(`    local  ${ls.length} bytes`);
  console.log(`    served ${ss.length} bytes`);
  console.log(`    identical: ${ls === ss}`);
})();