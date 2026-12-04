/**
 * Determine whether React error #425 is a regression from the new tools or a
 * pre-existing condition across the site.
 *
 * The earlier attempt compared server HTML with the hydrated DOM and produced a
 * difference on every page, because textContent on the client also contains the
 * inline styles Next.js injects while the server-side strip removes them. That
 * comparison cannot separate a real mismatch from its own artefacts, so the
 * question is asked of React directly: which pages emit the warning at all.
 *
 * New tools are listed explicitly so they can be compared with pages that
 * predate this work.
 */
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:4173';

const NEW_TOOLS = [
  '/hash-tools/crc32-calculator/', '/calculators/standard-deviation-calculator/',
  '/calculators/aspect-ratio-calculator/', '/developer-tools/curl-command-builder/',
  '/text-tools/email-extractor/', '/charts/scatter-plot-generator/',
  '/games/memory-match-game/', '/games/reaction-time-test/',
  '/image-tools/image-flip-rotate/', '/pdf-tools/pdf-page-reorder/',
];

const EXISTING = [
  '/developer-tools/json-repair/', '/hash-tools/bcrypt-generator/',
  '/text-tools/word-counter/', '/developer-tools/regex-tester/',
  '/converters/json-to-csv/', '/health/bmi-calculator/',
  '/finance/emi-calculator/', '/games/snake-game/',
  '/image-tools/image-resizer/', '/pdf-tools/pdf-rotator/',
  '/calculators/date-calculator/', '/other/countdown-timer/',
];

async function scan(b, routes) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const results = [];

  for (const route of routes) {
    let n = 0;
    const onError = () => { n++; };
    p.on('pageerror', onError);
    p.on('console', (m) => { if (m.type() === 'error' && /error #425/.test(m.text())) n++; });
    await p.goto(`${BASE}${route}`, { waitUntil: 'load', timeout: 45000 });
    await p.waitForTimeout(2500);
    p.off('pageerror', onError);
    results.push({ route, n });
  }
  await p.close();
  return results;
}

(async () => {
  const b = await chromium.launch();

  const nu = await scan(b, NEW_TOOLS);
  console.log('=== the ten new tools ===');
  nu.forEach((r) => console.log(`  ${r.n ? 'WARN ' : 'ok   '}${r.route}  (${r.n})`));

  const ex = await scan(b, EXISTING);
  console.log('\n=== twelve tools that predate this work ===');
  ex.forEach((r) => console.log(`  ${r.n ? 'WARN ' : 'ok   '}${r.route}  (${r.n})`));

  await b.close();

  const newBad = nu.filter((r) => r.n > 0).map((r) => r.route);
  const oldBad = ex.filter((r) => r.n > 0).map((r) => r.route);

  console.log(`\nnew tools emitting #425: ${newBad.length}/${nu.length}${newBad.length ? ' — ' + newBad.join(', ') : ''}`);
  console.log(`existing tools emitting #425: ${oldBad.length}/${ex.length}${oldBad.length ? ' — ' + oldBad.join(', ') : ''}`);
})();