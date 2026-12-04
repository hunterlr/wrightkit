const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const src = fs.readFileSync(path.join(__dirname, '..', 'components', 'calculators', 'NumberToWords.tsx'), 'utf8');
const patched = src
  .replace("'use client';", '')
  .replace(/import \{ _ \} from '@\/lib\/i18n';/, "const _ = (l, k) => k;")
  .replace(/import \{ useState \} from 'react';/, 'const useState = (v) => [v, () => {}];')
  .replace(/import \{ CopyButton, ResultActions \} from '\.\/ResultActions';/, 'const CopyButton = () => null; const ResultActions = () => null;')
  .replace(/export default function NumberToWords/, 'function NumberToWords')
  .concat('\nmodule.exports = { parseAmount, enInteger, zhInteger, zhSection, parseWords, parseEnglishWords, parseChineseWords, formatFigures };\n');

const js = ts.transpileModule(patched, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const out = path.join(__dirname, '..', '.tmp-ntw.cjs');
fs.writeFileSync(out, js);
const { parseAmount, enInteger, zhInteger, parseWords, parseEnglishWords, parseChineseWords, formatFigures } = require(out);

const ZH = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const ZHU = ['千', '百', '十', ''];
const ZHB = ['', '万', '亿'];
const FD = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
const FU = ['仟', '佰', '拾', ''];
const FB = ['', '万', '亿'];

let fail = 0;
const eq = (label, got, want) => {
  if (got !== want) { fail++; console.log(label, '| got:', JSON.stringify(got), '| want:', JSON.stringify(want)); }
};

const enCases = [
  [0, 'Zero'], [7, 'Seven'], [10, 'Ten'], [13, 'Thirteen'], [20, 'Twenty'], [21, 'Twenty-One'],
  [40, 'Forty'], [99, 'Ninety-Nine'], [100, 'One Hundred'], [101, 'One Hundred One'],
  [110, 'One Hundred Ten'], [1000, 'One Thousand'], [1234, 'One Thousand Two Hundred Thirty-Four'],
  [1247, 'One Thousand Two Hundred Forty-Seven'], [1000000, 'One Million'], [1000001, 'One Million One'],
  [1000000000, 'One Billion'], [999999999999, 'Nine Hundred Ninety-Nine Billion Nine Hundred Ninety-Nine Million Nine Hundred Ninety-Nine Thousand Nine Hundred Ninety-Nine'],
];
for (const [n, want] of enCases) eq('EN ' + n, enInteger(n), want);

const zhCases = [
  [0, '零'], [1, '一'], [10, '十'], [11, '十一'], [15, '十五'], [20, '二十'], [99, '九十九'],
  [100, '一百'], [101, '一百零一'], [105, '一百零五'], [110, '一百一十'], [1000, '一千'],
  [1001, '一千零一'], [1010, '一千零一十'], [1100, '一千一百'], [10000, '一万'],
  [10001, '一万零一'], [11000, '一万一千'], [100000, '十万'], [110000, '十一万'],
  [100000000, '一亿'], [100000001, '一亿零一'], [12345678, '一千二百三十四万五千六百七十八'],
  [999999999999, '九千九百九十九亿九千九百九十九万九千九百九十九'],
];
for (const [n, want] of zhCases) eq('ZH ' + n, zhInteger(n, ZH, ZHU, ZHB, true), want);

for (const [n, want] of [[10, '壹拾'], [1247, '壹仟贰佰肆拾柒'], [1005, '壹仟零伍'], [10005, '壹万零伍'], [100000001, '壹亿零壹']]) {
  eq('FIN ' + n, zhInteger(n, FD, FU, FB, false), want);
}

// [input, dotGroupsThousands, intPart, cents, decDigits]
const parseCases = [
  ['1,247.50', false, 1247, 50, '5'],
  ['1247.5', false, 1247, 50, '5'],
  ['$1,247.50', false, 1247, 50, '5'],
  ['1 247,50', false, 1247, 50, '5'],
  ['1.247,50', false, 1247, 50, '5'],
  ['1.247,50', true, 1247, 50, '5'],
  ['1.247', false, 1, 25, '25'],
  ['1.247', true, 1247, 0, ''],
  ['1.234.567', true, 1234567, 0, ''],
  ['1,247', false, 1247, 0, ''],
  ['1,5', false, 1, 50, '5'],
  ['0.05', false, 0, 5, '05'],
  ['.75', false, 0, 75, '75'],
  ['-12.5', false, -12, 50, '5'],
  ['-1.247,50', true, -1247, 50, '5'],
  ['1', false, 1, 0, ''],
  ['3.141', false, 3, 14, '14'],
  ['999999999999', false, 999999999999, 0, ''],
  ['12.005', false, 12, 1, '01'],
  ['12.999', false, 13, 0, ''],
  ['0.999', false, 1, 0, ''],
];
for (const [input, dot, wantInt, wantCents, wantDec] of parseCases) {
  const r = parseAmount(input, dot);
  const int = r ? (r.negative ? -r.intPart : r.intPart) : null;
  const dec = r ? r.decDigits.join('') : null;
  if (!r || int !== wantInt || r.cents !== wantCents || dec !== wantDec) {
    fail++;
    console.log('PARSE FAIL', JSON.stringify(input), 'dot=' + dot, '| got:', JSON.stringify(r), '| want:', wantInt, wantCents, wantDec);
  }
}
for (const bad of ['', '   ', 'abc', '1,2.3.4', '--5', '-', '1000000000000', '999999999999.995', '1e5', '12abc']) {
  if (parseAmount(bad, false) !== null) { fail++; console.log('PARSE SHOULD FAIL', JSON.stringify(bad), JSON.stringify(parseAmount(bad, false))); }
}

// words -> figures. [input, integer, fractionDigits, negative]
const wordsCases = [
  ['three million and forty', 3000040, '', false],
  ['Three Million And Forty', 3000040, '', false],
  ['one thousand two hundred thirty-four', 1234, '', false],
  ['One Thousand Two Hundred Forty-Seven Point Five', 1247, '5', false],
  ['fifty', 50, '', false],
  ['negative forty-two', 42, '', true],
  ['minus 12 point five', 12, '5', true],
  ['a hundred and fifty', 150, '', false],
  ['fourty-seven', 47, '', false],
  ['zero', 0, '', false],
  ['one hundred point five five', 100, '55', false],
  ['3 million', 3000000, '', false],
  ['nine hundred ninety-nine billion nine hundred ninety-nine million nine hundred ninety-nine thousand nine hundred ninety-nine', 999999999999, '', false],
  ['叁佰万零肆拾', 3000040, '', false],
  ['三千零五', 3005, '', false],
  ['一千二百四十七点五', 1247, '5', false],
  ['零点零五', 0, '05', false],
  ['壹仟贰佰肆拾柒元伍角整', 1247, '50', false],
  ['壹仟贰佰肆拾柒元零伍分', 1247, '05', false],
  ['负肆拾贰元伍角整', 42, '50', true],
  ['一亿零一', 100000001, '', false],
  ['九千九百九十九亿九千九百九十九万九千九百九十九', 999999999999, '', false],
  ['十五', 15, '', false],
  ['两百', 200, '', false],
  ['三万', 30000, '', false],
  ['一百二十三万四千五百六十七', 1234567, '', false],
];
for (const [input, wantInt, wantFrac, wantNeg] of wordsCases) {
  const r = parseWords(input);
  if (!r || r.integer !== wantInt || r.fractionDigits !== wantFrac || r.negative !== wantNeg) {
    fail++;
    console.log('WORDS FAIL', JSON.stringify(input), '| got:', JSON.stringify(r), '| want:', wantInt, wantFrac, wantNeg);
  }
}
for (const bad of ['', '   ', 'three bananas', 'point five', 'one trillion', '1.5 million', 'abc', '一万亿', 'one two three', '一二三', '五零']) {
  if (parseWords(bad) !== null) { fail++; console.log('WORDS SHOULD FAIL', JSON.stringify(bad), JSON.stringify(parseWords(bad))); }
}

const figureCases = [
  [{ negative: false, integer: 3000040, fractionDigits: '' }, '3,000,040'],
  [{ negative: false, integer: 1247, fractionDigits: '50' }, '1,247.50'],
  [{ negative: true, integer: 42, fractionDigits: '5' }, '-42.5'],
  [{ negative: false, integer: 0, fractionDigits: '05' }, '0.05'],
];
for (const [value, want] of figureCases) eq('FIGURES ' + JSON.stringify(value), formatFigures(value), want);

// The words the converter writes must read back to the same number.
for (const n of [0, 7, 15, 40, 99, 100, 101, 110, 1000, 1234, 1247, 1000000, 1000001, 999999999999]) {
  const words = enInteger(n);
  const back = parseEnglishWords(words);
  if (!back || back.integer !== n) { fail++; console.log('ROUNDTRIP EN', n, words, JSON.stringify(back)); }
}
for (const n of [0, 1, 10, 11, 15, 20, 99, 100, 101, 105, 110, 1000, 1001, 1010, 1100, 10000, 10001, 11000, 100000, 110000, 100000000, 100000001, 12345678, 999999999999]) {
  const words = zhInteger(n, ZH, ZHU, ZHB, true);
  const back = parseChineseWords(words);
  if (!back || back.integer !== n) { fail++; console.log('ROUNDTRIP ZH', n, words, JSON.stringify(back)); }
  const fin = zhInteger(n, FD, FU, FB, false);
  const backFin = parseChineseWords(fin);
  if (!backFin || backFin.integer !== n) { fail++; console.log('ROUNDTRIP FIN', n, fin, JSON.stringify(backFin)); }
}

console.log(fail === 0 ? 'ALL PASS' : 'FAILURES: ' + fail);
fs.unlinkSync(out);
