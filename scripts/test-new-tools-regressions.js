/**
 * Regression tests for the two defects found while running the new tools.
 *
 * Both were found by the browser suite, not by inspection:
 *
 *  - Crc32Calculator threw from inside a useMemo when the hex input had an odd
 *    number of digits. A throw during render unmounts the tree, so the entire
 *    tool disappeared rather than showing a message. The page body collapsed
 *    to about a hundred characters.
 *
 *  - CurlCommandBuilder pushed the URL into the command without passing it
 *    through the shell quoting used for every other value, so a URL
 *    containing a space was emitted bare and would be split into two
 *    arguments by the shell.
 */
const { chromium } = require('playwright');
const { isCloudflareEmailRewrite, classify, report } = require('./hydration-triage');

const BASE = process.env.BASE_URL || 'http://localhost:4173';

let pass = 0;
let fail = 0;

function check(name, ok, detail) {
  if (ok) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name}${detail ? '  ' + detail : ''}`); }
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  const rewrittenPages = new Set();
  const rewrittenWarnings = [];
  let productErrors = [];
  p.on('pageerror', (e) => errs.push(e.message.split('\n')[0]));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)); });

  /* ---- CRC-32 must survive bad hex input ---- */
  // Cloudflare's email obfuscation rewrites bare addresses, which makes React's
  // hydration disagree with the markup. Note the route so a warning on it is
  // attributed to the edge.
  await fetch(`${BASE}/hash-tools/crc32-calculator/`).then((x) => x.text())
    .then((t) => { if (isCloudflareEmailRewrite(t)) rewrittenPages.add('/hash-tools/crc32-calculator/'); })
    .catch(() => {});
  await p.goto(`${BASE}/hash-tools/crc32-calculator/`, { waitUntil: 'load' });
  await p.waitForTimeout(600);
  await p.locator('button').filter({ hasText: 'Hex bytes' }).first().click();
  await p.fill('#crc-hex', 'ABC');
  await p.waitForTimeout(500);

  let text = await p.locator('body').innerText();
  check('odd hex keeps the tool mounted', text.length > 400, `body length ${text.length}`);
  check('odd hex shows a message', /even number of digits/i.test(text), 'no message');
  check('odd hex raises no page error', errs.length === 0, errs[0]);

  await p.fill('#crc-hex', 'ZZ');
  await p.waitForTimeout(400);
  text = await p.locator('body').innerText();
  check('non-hex characters are reported', /non-hex character/i.test(text), 'no message');
  check('tool still mounted after non-hex input', text.length > 400, `body length ${text.length}`);

  // Recovery: valid input must produce the reference checksum again.
  await p.fill('#crc-hex', '313233343536373839');
  await p.selectOption('#crc-format', 'hex');
  await p.waitForTimeout(400);
  const recovered = await p.locator('output').first().innerText();
  check('recovers to the correct checksum after bad input', recovered.trim().toUpperCase() === '0XCBF43926', `got ${recovered.trim()}`);

  /* ---- curl must quote a URL containing a space ---- */
  errs.length = 0;
  // Cloudflare's email obfuscation rewrites bare addresses, which makes React's
  // hydration disagree with the markup. Note the route so a warning on it is
  // attributed to the edge.
  await fetch(`${BASE}/developer-tools/curl-command-builder/`).then((x) => x.text())
    .then((t) => { if (isCloudflareEmailRewrite(t)) rewrittenPages.add('/developer-tools/curl-command-builder/'); })
    .catch(() => {});
  await p.goto(`${BASE}/developer-tools/curl-command-builder/`, { waitUntil: 'load' });
  await p.waitForTimeout(600);
  await p.selectOption('#curl-method', 'POST');
  await p.fill('#curl-url', 'https://api.example.com/a b');
  await p.waitForTimeout(400);

  let cmd = (await p.locator('pre').first().innerText()).replace(/\\\s*\n\s*/g, ' ');
  check('URL with a space is single-quoted', /'https:\/\/api\.example\.com\/a b'/.test(cmd), cmd.slice(-70));
  check('no bare unquoted URL with a space', !/[^']https:\/\/api\.example\.com\/a b/.test(cmd), cmd.slice(-70));

  // A URL is still left bare when it needs no quoting.
  await p.fill('#curl-url', 'https://api.example.com/items');
  await p.waitForTimeout(400);
  cmd = (await p.locator('pre').first().innerText()).replace(/\\\s*\n\s*/g, ' ');
  check('URL without special characters stays unquoted', /curl .* https:\/\/api\.example\.com\/items\s*$/.test(cmd.trim()), cmd.slice(-60));

  /* ---- JSON pretty-print toggle actually changes the body ---- */
  await p.locator('button').filter({ hasText: /^JSON$/ }).first().click();
  await p.waitForTimeout(400);
  const pretty = await p.locator('pre').first().innerText();
  // Target the checkbox by its own label: the page also carries header-include
  // and cookie-consent checkboxes, and a positional selector picks the wrong
  // one.
  await p.locator('label').filter({ hasText: 'Pretty-print' }).locator('input[type="checkbox"]').uncheck();
  await p.waitForTimeout(400);
  const minified = await p.locator('pre').first().innerText();

  check('pretty-printed body spans multiple lines', pretty.includes('\n  "name"'), 'no indentation');
  check('unchecking pretty-print minifies to one line', /--data-raw '\{"name":"example","active":true\}'/.test(minified.replace(/\\\s*\n\s*/g, ' ')), minified.split('\n').filter((l) => l.includes('data-raw')).join(' | '));

  /* ---- Email extractor lists render per tab ---- */
  // Cloudflare's email obfuscation rewrites bare addresses, which makes React's
  // hydration disagree with the markup. Note the route so a warning on it is
  // attributed to the edge.
  await fetch(`${BASE}/text-tools/email-extractor/`).then((x) => x.text())
    .then((t) => { if (isCloudflareEmailRewrite(t)) rewrittenPages.add('/text-tools/email-extractor/'); })
    .catch(() => {});
  await p.goto(`${BASE}/text-tools/email-extractor/`, { waitUntil: 'load' });
  await p.waitForTimeout(600);
  await p.fill('#ex-text', 'Write to a.b+tag@example.co.uk. See https://example.com/docs?q=1 and http://foo.bar/baz. IP 192.168.0.1 and 10.0.0.255. Follow @myhandle.');
  await p.waitForTimeout(600);

  const expectInTab = async (tab, needles) => {
    await p.locator('button').filter({ hasText: tab }).first().click();
    await p.waitForTimeout(300);
    const body = await p.locator('body').innerText();
    return needles.every((n) => body.includes(n));
  };

  check('emails tab lists both addresses',
    await expectInTab('Emails', ['a.b+tag@example.co.uk']),
    'email missing');
  check('URLs tab lists both addresses',
    await expectInTab('URLs', ['https://example.com/docs?q=1', 'http://foo.bar/baz']),
    'url missing');
  check('IP tab lists both addresses',
    await expectInTab('IP addresses', ['192.168.0.1', '10.0.0.255']),
    'ip missing');
  check('handles tab lists the handle',
    await expectInTab('Social handles', ['@myhandle']),
    'handle missing');

    productErrors = classify(errs, { hasEmailRewrite: rewrittenPages.size > 0 }).product;
  rewrittenWarnings.push(...classify(errs, { hasEmailRewrite: rewrittenPages.size > 0 }).rewritten);
  report('this run', rewrittenWarnings, [...rewrittenPages]);
  check('no product page errors', productErrors.length === 0, productErrors.slice(0, 3).join(' | '));

  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();