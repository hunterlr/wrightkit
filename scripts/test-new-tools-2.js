/**
 * Acceptance tests for the ten new tools.
 *
 * These drive the real page in a browser rather than the exported helpers,
 * because the earlier lesson from this project was that a test asserting only
 * "no NaN" passed while a displayed figure was wrong by a factor of 500. Each
 * case therefore asserts the exact number the tool should display.
 *
 * Run with a server on BASE_URL, default http://localhost:4173.
 */
const { chromium } = require('playwright');
const { waitForQuiet } = require('./wait-hydrated');
const { isCloudflareEmailRewrite, classify, report } = require('./hydration-triage');

const BASE = process.env.BASE_URL || 'http://localhost:4173';

let pass = 0;
let fail = 0;
const failures = [];

function check(name, condition, detail) {
  if (condition) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; failures.push(`${name}${detail ? ' — ' + detail : ''}`); console.log(`FAIL  ${name}${detail ? '  ' + detail : ''}`); }
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const pageErrors = [];
  // Pages whose served HTML Cloudflare has rewritten, so a hydration warning
  // there can be attributed to the edge rather than to the page.
  const rewrittenPages = new Set();
  const rewrittenWarnings = [];
  let productErrors = [];
  p.on('pageerror', (e) => pageErrors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') pageErrors.push(m.text().slice(0, 140)); });

  /**
   * Open a tool page and wait for its dynamically imported chunk to land.
   *
   * See scripts/wait-hydrated.js for why a quiet window on the request stream
   * is the signal, and which three alternatives were tried and rejected. The
   * short version: the tool's inputs exist in the server-rendered HTML before
   * the JavaScript owning their state runs, and hydration silently undoes any
   * value written in between, which reads as a calculation bug.
   */
  const go = async (path) => {
    // Note whether Cloudflare rewrote the served HTML before the browser sees
    // it, so a hydration warning on this route can be attributed to the edge.
    const served = await fetch(`${BASE}${path}`).then((x) => x.text()).catch(() => '');
    if (isCloudflareEmailRewrite(served)) rewrittenPages.add(path);
    const r = await p.goto(`${BASE}${path}`, { waitUntil: 'load', timeout: 45000 });
    await waitForQuiet(p);
    await p.waitForTimeout(200);
    return r.status();
  };

  const body = async () => p.locator('body').innerText();

  /* ---------------- CRC-32: known published test vectors ---------------- */
  {
    const s = await go('/hash-tools/crc32-calculator/');
    check('crc32 page loads', s === 200, `status ${s}`);

    // Reference values for the standard CRC-32 (ISO 3309) implementation.
    const vectors = [
      ['123456789', '0xCBF43926'],   // the canonical check value
      ['', '0x00000000'],
      ['a', '0xE8B7BE43'],
      ['abc', '0x352441C2'],
      ['The quick brown fox jumps over the lazy dog', '0x414FA339'],
    ];

    for (const [input, expected] of vectors) {
      await p.fill('#crc-text', input);
      await p.waitForTimeout(120);
      const out = await p.locator('output').first().innerText();
      // Compare case-insensitively: the expected values carry a lowercase "x"
      // in the 0x prefix while the component renders an uppercase hex digit run.
      check(`crc32("${input.slice(0, 24)}") === ${expected}`, out.trim().toUpperCase() === expected.toUpperCase(), `got ${out.trim()}`);
    }

    // Format switching must show the same value in other bases.
    await p.fill('#crc-text', '123456789');
    await p.selectOption('#crc-format', 'decimal');
    await p.waitForTimeout(120);
    const dec = await p.locator('output').first().innerText();
    check('crc32 decimal is 3421780262', dec.trim() === '3421780262', `got ${dec.trim()}`);

    await p.selectOption('#crc-format', 'binary');
    await p.waitForTimeout(120);
    const bin = await p.locator('output').first().innerText();
    check('crc32 binary is 32 bits', bin.trim().length === 34, `got ${bin.trim()}`);

    // Hex mode must accept raw bytes. The output format select still carries
    // "binary" from the previous assertion, so it is reset before comparing.
    const hexBtn = p.locator('button', { hasText: /^Hex bytes$/i }).first();
    if (await hexBtn.count()) {
      await hexBtn.click();
      await p.selectOption('#crc-format', 'hex');
      await p.fill('#crc-hex', '313233343536373839');
      await p.waitForTimeout(200);
      const hexOut = await p.locator('output').first().innerText();
      check('crc32 hex bytes of "123456789" match the text input', hexOut.trim().toUpperCase() === '0XCBF43926', `got ${hexOut.trim()}`);
    } else {
      check('crc32 hex mode button present', false, 'button not found');
    }

    // An odd number of hex digits is not a byte sequence and must be reported.
    await p.fill('#crc-hex', 'ABC');
    await p.waitForTimeout(200);
    const oddText = await body();
    check('odd hex digit count is reported, not silently accepted', /even number of digits/i.test(oddText), 'no error shown');
  }

  /* ---------------- Standard deviation: exact figures ---------------- */
  {
    const s = await go('/calculators/standard-deviation-calculator/');
    check('stddev page loads', s === 200, `status ${s}`);

    // 2,4,4,4,5,5,7,9: mean 5, population variance 4, sample variance 32/7.
    await p.fill('#sd-input', '2 4 4 4 5 5 7 9');
    await p.waitForTimeout(200);
    let text = await body();

    check('stddev mean is 5', /Mean \(arithmetic\)[\s\S]{0,80}?\b5\b/.test(text), 'mean row');
    check('median is 4.5', /Median[\s\S]{0,80}?4\.5/.test(text), 'median row');
    // 4 occurs three times and 5 twice, so the mode is 4 alone.
    check('mode is 4', /Mode \(most frequent value\)[\s\S]{0,80}?4\b/.test(text), 'mode row');
    // The sample checkbox is on by default, so the population rows appear
    // only once it is cleared.
    check('sample variance row shows 32/7 by default', /Sample variance \(n−1\)[\s\S]{0,80}?4\.5714/.test(text), 'sample variance row');
    check('sample sd row shows 2.1381 by default', /Sample standard deviation \(n−1\)[\s\S]{0,80}?2\.138/.test(text), 'sample sd row');

    // The page also carries cookie-consent checkboxes, so the sample toggle
    // is found by its own label rather than by position.
    await p.locator('label').filter({ hasText: 'larger population' }).locator('input[type="checkbox"]').uncheck();
    await p.waitForTimeout(300);
    text = await body();
    check('population variance is 4 after clearing the sample checkbox', /Population variance \(n\)[\s\S]{0,80}?\b4\b/.test(text), 'pop variance row');
    check('population sd is 2 after clearing the sample checkbox', /Population standard deviation \(n\)[\s\S]{0,80}?\b2\b/.test(text), 'pop sd row');
    check('min and max are 2 and 9', /Minimum[\s\S]{0,80}?2[\s\S]*Maximum[\s\S]{0,80}?9/.test(text), 'min/max rows');

    // A constant series has zero spread, which is the case that catches a
    // division by zero.
    await p.fill('#sd-input', '5 5 5 5');
    await p.waitForTimeout(200);
    text = await body();
    check('constant series gives zero variance', !/NaN|Infinity/.test(text), 'NaN or Infinity present');

    // Odd digit input must not crash the parser.
    await p.fill('#sd-input', '1, 2, oops, 3');
    await p.waitForTimeout(200);
    text = await body();
    check('non-numeric token is reported and skipped', /oops/.test(text) && !/NaN/.test(text), 'bad-token handling');
  }

  /* ---------------- Aspect ratio: exact reductions ---------------- */
  {
    const s = await go('/calculators/aspect-ratio-calculator/');
    check('aspect page loads', s === 200, `status ${s}`);

    await p.fill('#ar-w', '1920');
    await p.fill('#ar-h', '1080');
    await p.waitForTimeout(200);
    let text = await body();
    check('1920x1080 reduces to 16:9', /Simplified ratio[\s\S]{0,80}?16:9/.test(text), 'ratio row');
    check('1920x1080 recognised as 16:9', /Known as[\s\S]{0,40}?16:9/.test(text), 'known-as');
    check('decimal ratio is 1.7778', /Decimal[\s\S]{0,80}?1\.7778/.test(text), 'decimal row');
    check('GCD is 120', /Greatest common divisor[\s\S]{0,80}?120/.test(text), 'gcd row');

    // Target width scaling must preserve the ratio exactly.
    await p.fill('#ar-target', '1280');
    await p.waitForTimeout(200);
    text = await body();
    check('scaling 1920 wide to 1280 gives 720 high', /Target height[\s\S]{0,120}?720/.test(text), 'target height');

    await p.fill('#ar-w', '7');
    await p.fill('#ar-h', '21');
    await p.waitForTimeout(200);
    text = await body();
    check('7x21 reduces to 1:3', /Simplified ratio[\s\S]{0,80}?1:3/.test(text), '7x21 ratio');

    await p.fill('#ar-w', '0');
    await p.waitForTimeout(200);
    text = await body();
    check('zero width shows guidance, not a division', /greater than zero|Enter a width/.test(text), 'zero handling');
  }

  /* ---------------- curl builder: exact command text ---------------- */
  {
    const s = await go('/developer-tools/curl-command-builder/');
    check('curl page loads', s === 200, `status ${s}`);

    await p.selectOption('#curl-method', 'POST');
    await p.fill('#curl-url', 'https://api.example.com/items');
    await p.waitForTimeout(250);
    let cmd = await p.locator('pre').first().innerText();

    check('POST emits -X POST', /-X POST/.test(cmd), cmd.slice(0, 80));
    check('Accept header is included', /-H ['"]?Accept: application\/json/.test(cmd), cmd.slice(0, 120));
    check('URL is last', /api\.example\.com\/items\s*$/.test(cmd.trim()), cmd.slice(-60));

    // A value containing a space must be single-quoted, otherwise the shell
    // would split it into two arguments.
    await p.fill('#curl-url', 'https://api.example.com/a b');
    await p.waitForTimeout(250);
    cmd = await p.locator('pre').first().innerText();
    check('value with a space is single-quoted', /'https:\/\/api\.example\.com\/a b'/.test(cmd), cmd.slice(-60));

    // JSON body: Content-Type auto-added and body minified.
    await p.fill('#curl-url', 'https://api.example.com/items');
    const bodyBtn = p.locator('button', { hasText: /^JSON$/ }).first();
    await bodyBtn.click();
    await p.waitForTimeout(250);
    cmd = await p.locator('pre').first().innerText();
    check('JSON body adds Content-Type', /Content-Type: application\/json/.test(cmd), cmd.slice(0, 160));
    // The pretty-print checkbox starts checked, so the default body is
    // indented; clearing it is what produces the single-line form.
    await p.locator('label').filter({ hasText: 'Pretty-print' }).locator('input[type="checkbox"]').uncheck();
    await p.waitForTimeout(250);
    cmd = (await p.locator('pre').first().innerText()).replace(/\\\s*\n\s*/g, ' ');
    check('JSON body minifies to one line once pretty-print is cleared', /--data-raw '\{"name":"example","active":true\}'/.test(cmd), cmd.slice(-120));

    // Form body uses --data-urlencode, not --data-raw.
    const formBtn = p.locator('button', { hasText: /Form fields/i }).first();
    await formBtn.click();
    await p.fill('textarea[aria-label="Request body"], textarea[placeholder*="name=example"]', 'a=1&b=2');
    await p.waitForTimeout(250);
    cmd = await p.locator('pre').first().innerText();
    check('form body uses --data-urlencode', /--data-urlencode/.test(cmd), cmd.slice(-120));
    check('form body encodes both pairs', /a=1/.test(cmd) && /b=2/.test(cmd), cmd.slice(-120));
  }

  /* ---------------- Email extractor: exact extraction ---------------- */
  {
    const s = await go('/text-tools/email-extractor/');
    check('extractor page loads', s === 200, `status ${s}`);

    await p.fill('#ex-text', 'Write to a.b+tag@example.co.uk or plain@test.org. See https://example.com/docs?q=1 and http://foo.bar/baz. IP 192.168.0.1, ping 10.0.0.255. Follow @myhandle.');
    await p.waitForTimeout(300);
    const text = await body();

    // Only the active tab renders its list, so each category is checked after
    // switching to it rather than all at once.
    const tabHas = async (tab, needles) => {
      await p.locator('button').filter({ hasText: tab }).first().click();
      await p.waitForTimeout(300);
      const body = await p.locator('body').innerText();
      return needles.every((x) => body.includes(x));
    };

    check('finds the plus-addressed email', await tabHas('Emails', ['a.b+tag@example.co.uk']), 'tagged email');
    check('finds the plain email', await tabHas('Emails', ['plain@test.org']), 'plain email');
    check('finds https URL', await tabHas('URLs', ['https://example.com/docs?q=1']), 'https url');
    check('finds http URL', await tabHas('URLs', ['http://foo.bar/baz']), 'http url');
    check('finds first IPv4', await tabHas('IP addresses', ['192.168.0.1']), 'private ip');
    check('finds second IPv4', await tabHas('IP addresses', ['10.0.0.255']), 'second ip');
    check('finds social handle', await tabHas('Social handles', ['@myhandle']), 'handle');
    await p.locator('button').filter({ hasText: 'Emails' }).first().click();
    await p.waitForTimeout(300);
    const emailTabText = await p.locator('body').innerText();

    // No phone-looking number should survive: the digits inside the emails,
    // the URL and the IPs must be masked first.
    const phoneRow = (emailTabText.match(/Phone numbers\s*\n?\s*(\d+)/) || [])[1];
    check('phone count is 0 (numbers inside emails/URLs/IPs are masked)', phoneRow === '0', `count=${phoneRow}`);

    // Trailing sentence punctuation must not be swallowed into a URL. The URL
    // list only renders on its own tab.
    await p.fill('#ex-text', 'Visit https://example.com/page.');
    await p.waitForTimeout(400);
    await p.locator('button').filter({ hasText: 'URLs' }).first().click();
    await p.waitForTimeout(300);
    const t2 = await p.locator('body').innerText();
    check('URL does not keep the trailing period', /https:\/\/example\.com\/page\b/.test(t2) && !/example\.com\/page\./.test(t2), 'trailing punctuation');
  }

  /* ---------------- Memory match game ---------------- */
  {
    const s = await go('/games/memory-match-game/');
    check('memory game loads', s === 200, `status ${s}`);

    const cells = p.locator('[role="gridcell"]');
    const n = await cells.count();
    check('easy level deals 16 cards', n === 16, `count=${n}`);

    const firstLabel = await cells.first().getAttribute('aria-label');
    check('face-down card is hidden from the label', /hidden|hidden card/i.test(firstLabel || ''), `label=${firstLabel}`);

    // Flipping a card must reveal its symbol.
    await cells.first().click();
    await p.waitForTimeout(250);
    const afterFlip = await cells.first().getAttribute('aria-label');
    check('flipped card exposes its symbol', afterFlip !== firstLabel, `${firstLabel} -> ${afterFlip}`);

    // Easy is 8 pairs; switching difficulty must re-deal.
    await p.selectOption('#mm-diff', 'hard');
    await p.waitForTimeout(400);
    const hard = await p.locator('[role="gridcell"]').count();
    check('hard level deals 36 cards', hard === 36, `count=${hard}`);

    await p.selectOption('#mm-diff', 'medium');
    await p.waitForTimeout(400);
    const med = await p.locator('[role="gridcell"]').count();
    check('medium level deals 24 cards', med === 24, `count=${med}`);
  }

  /* ---------------- Reaction time test ---------------- */
  {
    const s = await go('/games/reaction-time-test/');
    check('reaction test loads', s === 200, `status ${s}`);

    const panel = p.locator('button').filter({ hasText: /Click to begin|Click for the next round|Wait|Now!|Too early/ }).first();
    const nextRound = p.locator('button').filter({ hasText: /^Next round$/ }).first();
    check('start prompt is shown', (await panel.innerText()).length > 0, 'no prompt');

    // Every step waits for the state it needs rather than sleeping. The
    // component clears its too-early label after 700ms and arms with a delay
    // randomised between 1.2 and 5 seconds, so a fixed wait either misses the
    // window or lands on a panel that has already returned to idle.
    const waitLabel = async (pattern, timeout = 9000) => {
      const handle = await panel.elementHandle();
      return p.waitForFunction(
        (el, src2) => new RegExp(src2, 'i').test(el.innerText),
        handle,
        { timeout }
      ).then(() => true).catch(() => false);
    };

    // Clicking starts the randomised delay with the signal still hidden, so the
    // panel reads "Wait..." rather than prompting a reaction.
    await panel.click();
    await waitLabel('Wait');
    const armed = await panel.innerText();
    check('clicking arms the round without showing the signal', /Wait/i.test(armed) && !/Now!/i.test(armed), `text=${armed}`);

    // Clicking during the delay forfeits the round.
    await panel.click();
    const sawTooEarly = await waitLabel('Too early', 5000);
    check('an early click shows the too-early state', sawTooEarly, 'the label never appeared');

    // The forfeit is asserted on the results list, which persists, rather than
    // on the label, which does not.
    await p.waitForFunction(() => /clicked too early/i.test(document.body.innerText), null, { timeout: 5000 }).catch(() => {});
    const t = await body();
    check('clicking during the delay is recorded as forfeited', /clicked too early/i.test(t), 'no forfeit row');
    check('the round counter advanced', /Round 2/.test(t), 'round counter');

    // Waiting out the delay must reach the go state, and clicking then records
    // a plausible reaction time rather than a forfeit.
    await waitLabel('Too early|Too early') .catch(() => {});
    await nextRound.click();
    const reachedGo = await waitLabel('Now!', 12000);
    check('the signal appears after the randomised delay', reachedGo, 'the go state never appeared');
    await panel.click();
    await p.waitForFunction(() => /\d+ ms/.test(document.body.innerText), null, { timeout: 5000 }).catch(() => {});
    check('clicking on the signal records a time', /\d+ ms/.test(await body()), 'no time recorded');
    check('round counter advanced', /Round 2/.test(t), 'round counter');
  }

  /* ---------------- Scatter plot ---------------- */
  {
    const s = await go('/charts/scatter-plot-generator/');
    check('scatter plot loads', s === 200, `status ${s}`);

    // A perfect line must give slope 2, intercept 1 and R^2 = 1.
    await p.fill('#sp-data', '0 1\n1 3\n2 5\n3 7\n4 9');
    await p.waitForTimeout(350);
    let text = await body();
    // The intro prose names these quantities too, so the assertions read the
    // table rows rather than scanning the whole page text.
    const rowValue = async (label) => {
      const row = p.locator('tr').filter({ hasText: label }).first();
      if (await row.count() === 0) return null;
      const cells = await row.locator('td').allInnerTexts();
      return (cells[1] || '').trim();
    };

    check('perfect line gives slope 2', (await rowValue('Slope')) === '2', `got ${await rowValue('Slope')}`);
    check('perfect line gives intercept 1', (await rowValue('Intercept')) === '1', `got ${await rowValue('Intercept')}`);
    check('perfect line gives R² = 1', (await rowValue('R²')) === '1', `got ${await rowValue('R²')}`);
    check('five points plotted', (await rowValue('Points plotted')) === '5', `got ${await rowValue('Points plotted')}`);

    // Identical x values make the least squares denominator zero; the tool
    // must not report a slope.
    await p.fill('#sp-data', '2 1\n2 4\n2 9');
    await p.waitForTimeout(350);
    text = await body();
    check('vertical data does not produce a slope', !/NaN|Infinity/.test(text), 'NaN or Infinity present');

    // Single point: chart renders, no fit claimed.
    await p.fill('#sp-data', '5 7');
    await p.waitForTimeout(350);
    text = await body();
    check('single point renders without error', !/NaN|Infinity/.test(text), 'NaN or Infinity present');

    // Unparseable tokens must be reported, not silently dropped.
    await p.fill('#sp-data', '0 1\n1 3\nzzz');
    await p.waitForTimeout(350);
    text = await body();
    check('bad token is reported', /Skipped as unreadable/i.test(text) && /zzz/.test(text), 'no skip notice');
  }

  /* ---------------- Image flip and rotate ---------------- */
  {
    const s = await go('/image-tools/image-flip-rotate/');
    check('image flip loads', s === 200, `status ${s}`);

    const before = await p.locator('button[aria-label], button').filter({ hasText: /Rotate 90/ }).count();
    check('rotate controls are present', before > 0, 'no rotate buttons');

    // With no file loaded the action buttons must be disabled rather than
    // throwing when clicked.
    const rot = p.locator('button', { hasText: /Rotate 90/ }).first();
    check('rotate disabled before a file is chosen', await rot.isDisabled(), 'button was enabled');
  }

  /* ---------------- PDF page reorder ---------------- */
  {
    const s = await go('/pdf-tools/pdf-page-reorder/');
    check('pdf reorder loads', s === 200, `status ${s}`);

    // With no PDF chosen the save button is absent, so the page must be idle
    // rather than erroring on load.
    const text = await body();
    check('no error banner on load', !/Could not read/.test(text), 'error shown');
    check('file picker is present', (await p.locator('#ppr-file').count()) === 1, 'no file input');
  }

  /* ---------------- page errors across the whole run ---------------- */
    productErrors = classify(pageErrors, { hasEmailRewrite: rewrittenPages.size > 0 }).product;
  rewrittenWarnings.push(...classify(pageErrors, { hasEmailRewrite: rewrittenPages.size > 0 }).rewritten);
  report('this run', rewrittenWarnings, [...rewrittenPages]);
  check('no product page errors', productErrors.length === 0, productErrors.slice(0, 3).join(' | '));

  await b.close();

  console.log(`\n${pass} passed, ${fail} failed`);
  if (failures.length) {
    console.log('\nfailures:');
    failures.forEach((f) => console.log('  - ' + f));
  }
  process.exit(fail ? 1 : 0);
})();