/**
 * Unit tests for the scatter-plot input parser.
 *
 * The shipped default sample is written one pair per line separated by a
 * space, and the field label promises that shape as well as comma, colon and
 * tab separation. The original parser only understood the comma form, so the
 * default sample produced zero points and the chart rendered its empty-state
 * message instead of the plot and the statistics table.
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'components', 'calculators', 'ScatterPlotGenerator.tsx');

const src = fs.readFileSync(SRC, 'utf8');
const start = src.indexOf('function parsePoints');
const end = src.indexOf('const SAMPLE');
if (start === -1 || end === -1) { console.error('could not locate parsePoints'); process.exit(1); }

const js = ts.transpileModule(src.slice(start, end), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
}).outputText;

// eslint-disable-next-line no-eval
const parsePoints = eval(`(function(){ ${js} return parsePoints; })()`);

let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name}${detail ? '  ' + detail : ''}`); }
}

console.log('=== input shapes the field promises ===');

const shapes = [
  ['1 2.1\n2 3.9\n3 6.2', 3, 'one x y pair per line'],
  ['1,2.1 2,3.9 3,6.2', 3, 'comma separated pairs'],
  ['1:2.1;2:3.9;3:6.2', 3, 'colon pairs, semicolon separated'],
  ['0 1 1 3 2 5 3 7', 4, 'flat whitespace separated'],
  ['0\t1\n1\t3', 2, 'tab separated pairs'],
  ['-3 -2, -1 0, 1 4', 3, 'negative values'],
  ['0 1.5e2 2 300', 2, 'scientific notation'],
];

for (const [input, expect, label] of shapes) {
  const r = parsePoints(input);
  check(`${label}: ${expect} points`, r.points.length === expect, `got ${r.points.length}, bad=${JSON.stringify(r.bad)}`);
}

console.log('\n=== values are read in order, not shuffled ===');
{
  const r = parsePoints('0 1\n1 3\n2 5');
  check('first point', JSON.stringify(r.points[0]) === '{"x":0,"y":1}', JSON.stringify(r.points[0]));
  check('third point', JSON.stringify(r.points[2]) === '{"x":2,"y":5}', JSON.stringify(r.points[2]));
}

console.log('\n=== problems are reported, not swallowed ===');
{
  const r = parsePoints('0 1\n1 3\nzzz');
  check('a bad token does not stop later pairs', r.points.length === 2, `got ${r.points.length}`);
  check('a bad token is reported', r.bad.includes('zzz'), JSON.stringify(r.bad));

  const r2 = parsePoints('0 1\n5');
  check('an unpaired trailing number is reported', r2.bad.includes('5'), JSON.stringify(r2.bad));
  check('the preceding pair still parses', r2.points.length === 1, `got ${r2.points.length}`);

  const r3 = parsePoints('');
  check('empty input yields no points', r3.points.length === 0 && r3.bad.length === 0);
}

console.log('\n=== the sample the tool ships with must parse ===');
{
  const m = src.match(/const SAMPLE\s*=\s*'([^']*)'/);
  check('SAMPLE constant found in the component', m !== null);
  const sample = m[1].replace(/\\n/g, '\n');
  const r = parsePoints(sample);
  check('shipped sample yields 8 points', r.points.length === 8, `got ${r.points.length}, bad=${JSON.stringify(r.bad)}`);
  check('shipped sample reports nothing unreadable', r.bad.length === 0, JSON.stringify(r.bad));
  const { linearFit } = (() => {
    const s2 = src.indexOf('function linearFit');
    const e2 = src.indexOf('const SAMPLE');
    const j2 = ts.transpileModule(src.slice(s2, e2), {
      compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
    }).outputText;
    // eslint-disable-next-line no-eval
    return { linearFit: eval(`(function(){ ${j2} return linearFit; })()`) };
  })();
  const fit = linearFit(r.points);
  check('shipped sample produces a fit', fit !== null, 'no fit');
  if (fit) {
    check('shipped sample slope is about 1.986', Math.abs(fit.slope - 1.986) < 0.01, `got ${fit.slope.toFixed(4)}`);
    check('shipped sample R² is about 0.9988', Math.abs(fit.r2 - 0.9988) < 0.001, `got ${fit.r2.toFixed(4)}`);
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);