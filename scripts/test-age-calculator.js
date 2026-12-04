const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const src = fs.readFileSync(path.join(__dirname, '..', 'components', 'calculators', 'AgeCalculator.tsx'), 'utf8');
const patched = src
  .replace("'use client';", '')
  .replace(/import \{ _ \} from '@\/lib\/i18n';/, "const _ = (l, k) => k;")
  .replace(/import \{ useState \} from 'react';/, 'const useState = (v) => [v, () => {}];')
  .replace(/import \{ CopyButton, ResultActions \} from '\.\/ResultActions';/, 'const CopyButton = () => null; const ResultActions = () => null;')
  .replace(/export default function AgeCalculator/, 'function AgeCalculator')
  .concat('\nmodule.exports = { parseLocalDate, startOfDay, computeAge };\n');

const js = ts.transpileModule(patched, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const out = path.join(__dirname, '..', '.tmp-age.cjs');
fs.writeFileSync(out, js);
const { parseLocalDate, startOfDay, computeAge } = require(out);

let fail = 0;
const eq = (label, got, want) => {
  if (got !== want) { fail++; console.log(label, '| got:', JSON.stringify(got), '| want:', JSON.stringify(want)); }
};

// parseLocalDate must stay in local time: `new Date('1990-03-15')` is UTC
// midnight and shows as 14 March west of Greenwich.
const p = parseLocalDate('1990-03-15');
eq('parse y', p.getFullYear(), 1990);
eq('parse m', p.getMonth(), 2);
eq('parse d', p.getDate(), 15);
eq('parse invalid day', parseLocalDate('2026-02-30'), null);
eq('parse bad shape', parseLocalDate('15/03/1990'), null);
eq('parse empty', parseLocalDate(''), null);

const D = (y, m, d) => new Date(y, m - 1, d);

const cases = [
  // [label, birth, now, years, months, days, totalDays, nextBday, daysToNext]
  ['en example 1', D(1990, 3, 15), D(2026, 8, 31), 36, 5, 16, 13318, D(2027, 3, 15), 196],
  ['en example 2', D(2000, 12, 1), D(2026, 8, 31), 25, 8, 30, 9404, D(2026, 12, 1), 92],
  ['leap day birth', D(2000, 2, 29), D(2026, 11, 18), 26, 8, 17, 9759, D(2027, 3, 1), 103],
  ['newborn', D(2026, 11, 18), D(2026, 11, 18), 0, 0, 0, 0, D(2026, 11, 18), 0],
  ['birthday today', D(1990, 11, 18), D(2026, 11, 18), 36, 0, 0, 13149, D(2026, 11, 18), 0],
  ['day before birthday', D(1990, 11, 19), D(2026, 11, 18), 35, 11, 30, 13148, D(2026, 11, 19), 1],
  ['month end borrow', D(2000, 1, 31), D(2026, 3, 1), 26, 1, 1, 0, D(2027, 1, 31), 336],
  ['leap day, leap target year', D(2000, 2, 29), D(2028, 1, 1), 27, 10, 0, 0, D(2028, 2, 29), 59],
  ['leap day birthday today', D(2000, 2, 29), D(2026, 3, 1), 26, 0, 0, 0, D(2026, 3, 1), 0],
  ['31st birth, 30-day month', D(1990, 1, 31), D(2026, 4, 30), 36, 3, 0, 0, D(2027, 1, 31), 276],
];

for (const [label, birth, now, y, m, d, totalDays, next, left] of cases) {
  const r = computeAge(birth, now);
  eq(label + ' years', r.years, y);
  eq(label + ' months', r.months, m);
  eq(label + ' days', r.days, d);
  if (totalDays) eq(label + ' totalDays', r.totalDays, totalDays);
  eq(label + ' nextBday', r.nextBday.toDateString(), next.toDateString());
  eq(label + ' daysLeft', r.daysToNextBirthday, left);
}

// Every result is self-consistent and never negative.
for (let i = 0; i < 4000; i++) {
  const birth = new Date(1950 + (i % 60), i % 12, 1 + (i % 28));
  const now = new Date(2020 + (i % 8), (i * 7) % 12, 1 + (i % 3 === 0 ? 28 : i % 28));
  if (now < birth) continue;
  const r = computeAge(birth, now);
  if (r.years < 0 || r.months < 0 || r.months > 11 || r.days < 0 || r.days > 30) {
    fail++;
    console.log('sweep out of range', birth.toDateString(), now.toDateString(), r.years, r.months, r.days);
    break;
  }
  if (r.daysToNextBirthday < 0 || r.daysToNextBirthday > 366) {
    fail++;
    console.log('sweep countdown', birth.toDateString(), now.toDateString(), r.daysToNextBirthday);
    break;
  }
}

// Totals are consistent with each other.
const r = computeAge(D(1990, 3, 15), D(2026, 8, 31));
eq('weeks', r.totalWeeks, Math.floor(r.totalDays / 7));
eq('hours', r.totalHours, r.totalDays * 24);
eq('minutes', r.totalMinutes, r.totalDays * 24 * 60);

fs.unlinkSync(out);
console.log(fail === 0 ? 'age-calculator: all assertions passed' : `age-calculator: ${fail} failure(s)`);
process.exit(fail === 0 ? 0 : 1);
