/**
 * Wait until a page has finished loading its dynamically imported chunks.
 *
 * The tool components behind next/dynamic are separate chunks fetched after the
 * document itself, and their inputs are present in the server-rendered HTML
 * before the JavaScript that owns their state has run. Writing to a controlled
 * input in that window is undone by hydration, so a test that fills a field as
 * soon as it appears silently measures the component's default value.
 *
 * Two signals were tried and rejected:
 *
 *   Waiting for React's __reactContainer$ marker on the root element is too
 *   early: React attaches it when it calls hydrateRoot, before it has
 *   reconciled anything.
 *
 *   Waiting for Playwright's networkidle never resolves against the deployed
 *   site, which keeps a connection open.
 *
 * Writing a sentinel value into a field and reading it back does detect
 * readiness, but writing into a controlled input before hydration is exactly
 * what React complains about, so the suite reported a hydration mismatch it
 * had manufactured.
 *
 * What works is watching the request stream directly and waiting for a quiet
 * window: no chunk request in flight, and none started, for a full interval.
 */
const QUIET_MS = 700;
const MAX_WAIT_MS = 20000;

/**
 * Resolves once the page has had no in-flight request for QUIET_MS, or after
 * MAX_WAIT_MS, whichever comes first.
 */
async function waitForQuiet(page, { quietMs = QUIET_MS, maxWaitMs = MAX_WAIT_MS } = {}) {
  let inFlight = 0;
  let quietSince = Date.now();
  let timer = null;

  const onStart = () => {
    inFlight++;
    if (timer) { clearTimeout(timer); timer = null; }
  };
  const onDone = () => {
    inFlight = Math.max(0, inFlight - 1);
    if (inFlight === 0) quietSince = Date.now();
  };

  page.on('request', onStart);
  page.on('requestfinished', onDone);
  page.on('requestfailed', onDone);

  const started = Date.now();
  // The document load itself counts as one request in some cases, so give the
  // stream a moment before the first quiet window can be declared.
  quietSince = Date.now();

  try {
    while (Date.now() - started < maxWaitMs) {
      await page.waitForTimeout(120);
      if (inFlight === 0 && Date.now() - quietSince >= quietMs) return true;
    }
    return false;
  } finally {
    if (timer) clearTimeout(timer);
    page.off('request', onStart);
    page.off('requestfinished', onDone);
    page.off('requestfailed', onDone);
  }
}

/** Open a page and return once its chunks have settled. */
async function openTool(page, url) {
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await waitForQuiet(page);
  // One more frame so the last chunk's effects have flushed.
  await page.waitForTimeout(200);
}

module.exports = { waitForQuiet, openTool, QUIET_MS, MAX_WAIT_MS };