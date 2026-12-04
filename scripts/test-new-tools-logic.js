/**
 * Unit tests for the exported pure helpers in the new tools.
 *
 * The components are .tsx client modules, so the function bodies are lifted
 * out and evaluated here rather than imported. Every case asserts an exact
 * figure, because a test that only checks "no NaN" would have passed while
 * the BAC calculator displayed a figure 500 times too large.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const COMPONENTS = path.join(ROOT, 'components', 'calculators');

let pass = 0;
let fail = 0;

function eq(name, actual, expected, tolerance = 0) {
  const ok = typeof expected === 'number'
    ? Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance
    : Object.is(actual, expected);
  if (ok) { pass++; console.log(`  PASS  ${name}  = ${actual}`); }
  else { fail++; console.log(`  FAIL  ${name}  got ${actual}, expected ${expected}`); }
}

function deepEq(name, actual, expected) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a === b) { pass++; console.log(`  PASS  ${name}  ${a}`); }
  else { fail++; console.log(`  FAIL  ${name}\n          got      ${a}\n          expected ${b}`); }
}

/**
 * Pull a named top-level function out of a component source file.
 *
 * The snippet is transpiled with the project's own TypeScript before being
 * evaluated, so the types are removed by the compiler rather than by a
 * regular expression, which cannot tell an annotation from real syntax.
 */
function lift(file, fromMarker, toMarker, name) {
  const ts = require('typescript');
  const src = fs.readFileSync(path.join(COMPONENTS, file), 'utf8');
  const start = src.indexOf(fromMarker);
  if (start === -1) throw new Error(`${file}: ${fromMarker} not found`);
  const end = toMarker ? src.indexOf(toMarker, start) : src.length;
  if (end === -1) throw new Error(`${file}: end marker not found`);

  const snippet = src.slice(start, end);
  const js = ts.transpileModule(snippet, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.None,
      jsx: ts.JsxEmit.React,
    },
  }).outputText;

  // eslint-disable-next-line no-eval
  return eval(`(function(){ ${js} return ${name}; })()`);
}

/* ============================ statistics ============================ */
console.log('=== StandardDeviationCalculator.statistics ===');
{
  const statistics = lift('StandardDeviationCalculator.tsx', 'function parseList', 'export default', 'statistics');

  // Textbook worked example.
  const s1 = statistics([2, 4, 4, 4, 5, 5, 7, 9]);
  eq('n', s1.n, 8);
  eq('sum', s1.sum, 40);
  eq('mean', s1.mean, 5);
  eq('median', s1.median, 4.5);
  // 4 appears three times and 5 twice, so 4 alone is the mode.
  deepEq('mode', s1.mode, [4]);
  eq('min', s1.min, 2);
  eq('max', s1.max, 9);
  eq('range', s1.range, 7);
  eq('population variance', s1.popVariance, 4);
  eq('sample variance', s1.sampleVariance, 32 / 7, 1e-12);
  eq('population sd', s1.popSd, 2);
  eq('sample sd', s1.sampleSd, Math.sqrt(32 / 7), 1e-12);
  eq('coefficient of variation', s1.cv, 40);
  eq('standard error', s1.sem, Math.sqrt((32 / 7) / 8), 1e-12);

  // Q1 and Q3 use linear interpolation between order statistics, which is the
  // R type 7 and NumPy default convention. For n = 8 that gives Q3 = 5.5,
  // where the "median of the upper half" convention would give 6.
  eq('Q1', s1.q1, 4);
  eq('Q3', s1.q3, 5.5);
  eq('IQR', s1.iqr, 1.5);

  // Constant series: zero spread everywhere, no division by zero.
  const s2 = statistics([5, 5, 5, 5]);
  eq('constant mean', s2.mean, 5);
  eq('constant population variance', s2.popVariance, 0);
  eq('constant sample variance', s2.sampleVariance, 0);
  eq('constant coefficient of variation', s2.cv, 0);

  // A single value must not produce NaN from n-1 = 0.
  const s3 = statistics([7]);
  eq('single value mean', s3.mean, 7);
  eq('single value sample variance', s3.sampleVariance, 0);
  eq('single value standard error', s3.sem, 0);

  // Empty input must return the defined zero shape, not NaN.
  const s4 = statistics([]);
  eq('empty n', s4.n, 0);
  eq('empty mean', s4.mean, 0);

  // Order must not matter.
  const a = statistics([1, 2, 3, 4, 5]);
  const b = statistics([5, 3, 1, 4, 2]);
  eq('order independence (mean)', a.mean, b.mean);
  eq('order independence (sd)', a.popSd, b.popSd);
  eq('order independence (median)', a.median, b.median);

  // Negative values.
  const s5 = statistics([-5, -1, 3]);
  eq('negative mean', s5.mean, -1);
  eq('negative range', s5.range, 8);
  eq('negative coefficient uses absolute mean', s5.cv, (Math.sqrt(s5.popVariance) / Math.abs(-1)) * 100, 1e-12);
}

/* ============================ linearFit ============================ */
console.log('\n=== ScatterPlotGenerator.linearFit ===');
{
  const linearFit = lift('ScatterPlotGenerator.tsx', 'function linearFit', 'const SAMPLE', 'linearFit');

  const exact = linearFit([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }, { x: 3, y: 7 }, { x: 4, y: 9 }]);
  eq('exact line slope', exact.slope, 2, 1e-12);
  eq('exact line intercept', exact.intercept, 1, 1e-12);
  eq('exact line R2', exact.r2, 1, 1e-12);

  // Known correlation: the Pearson r for this set is about 0.7746.
  const noisy = linearFit([{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 5 }, { x: 4, y: 4 }, { x: 5, y: 5 }]);
  eq('noisy slope', noisy.slope, 0.6, 1e-9);
  eq('noisy intercept', noisy.intercept, 2.2, 1e-9);
  eq('noisy R2', noisy.r2, 0.6, 1e-9);

  // Guard cases that must return null rather than NaN.
  eq('single point returns null', linearFit([{ x: 1, y: 1 }]), null);
  eq('identical x returns null (zero denominator)', linearFit([{ x: 2, y: 1 }, { x: 2, y: 9 }]), null);
  eq('empty returns null', linearFit([]), null);

  // Perfect horizontal line: zero variance in y, so R2 is defined as 1.
  const flat = linearFit([{ x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }]);
  eq('flat line slope', flat.slope, 0, 1e-12);
  eq('flat line intercept', flat.intercept, 7, 1e-12);
  eq('flat line R2 is 1 when y has no variance', flat.r2, 1);
}

/* ============================ extract ============================ */
console.log('\n=== EmailExtractor.extract ===');
{
  const extract = lift('EmailExtractor.tsx', 'const EMAIL', 'const SAMPLE', 'extract');

  const r1 = extract('Mail a.b+tag@example.co.uk or plain@test.org now.');
  deepEq('emails', r1.emails, ['a.b+tag@example.co.uk', 'plain@test.org']);

  const r2 = extract('See https://example.com/docs?q=1 and http://foo.bar/baz.');
  deepEq('urls with trailing period stripped', r2.urls, ['https://example.com/docs?q=1', 'http://foo.bar/baz']);

  // A trailing sentence period must not hide the address.
  const r3 = extract('IP 192.168.0.1 and 10.0.0.255 and 8.8.8.8.');
  deepEq('ipv4 addresses', r3.ips, ['192.168.0.1', '10.0.0.255', '8.8.8.8']);

  const r6 = extract('Follow @myhandle and @other_one on socials.');
  // The leading @ is kept, because that is how the handle is written and how
  // it would be pasted back.
  deepEq('social handles', r6.handles, ['@myhandle', '@other_one']);

  const r4 = extract('Call +1 (415) 555-0132 or 020 7946 0958.');
  eq('two phone numbers found', r4.phones.length, 2);
  if (r4.phones[0]) eq('first phone', r4.phones[0], '+1 (415) 555-0132');

  // Digits inside emails, URLs and IPs must not be read as phone numbers.
  const r5 = extract('a.b+tag@example.co.uk https://example.com/12345 192.168.0.1 10.0.0.255');
  eq('no phantom phone numbers', r5.phones.length, 0);

  // Duplicates collapse.
  const r7 = extract('a@b.com and a@b.com and c@d.com');
  deepEq('duplicates collapsed', r7.emails, ['a@b.com', 'c@d.com']);

  // An email must not also be counted as a handle.
  const r8 = extract('write to support@example.com');
  eq('email is not also a handle', r8.handles.length, 0);

  // Empty input.
  const r9 = extract('');
  eq('empty input yields nothing', r9.emails.length + r9.urls.length + r9.phones.length, 0);
}

/* ============================ shellQuote ============================ */
console.log('\n=== CurlCommandBuilder.shellQuote ===');
{
  const shellQuote = lift('CurlCommandBuilder.tsx', 'function shellQuote', 'export default', 'shellQuote');

  eq('plain token is left bare', shellQuote('application/json'), 'application/json');
  eq('empty becomes two quotes', shellQuote(''), "''");
  eq('value with a space is quoted', shellQuote('a b'), "'a b'");
  eq('ampersand is quoted', shellQuote('a&b'), "'a&b'");
  eq('single quote is escaped the POSIX way', shellQuote("it's"), `'it'\\''s'`);
  eq('dollar sign is quoted', shellQuote('$HOME'), "'$HOME'");
  eq('backslash is quoted', shellQuote('a\\b'), "'a\\b'");
  eq('hyphen and underscore stay bare', shellQuote('my-token_name.v2'), 'my-token_name.v2');
  eq('backslash-quote does not break the shell', shellQuote('a"b'), "'a\"b'");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);