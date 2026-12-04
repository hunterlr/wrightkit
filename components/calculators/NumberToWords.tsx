'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

// Largest whole part the word tables can name (999,999,999,999 = 999 billion).
const MAX_INTEGER = 999999999999;

const EN_ONES = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const EN_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const EN_SCALES = ['', 'Thousand', 'Million', 'Billion'];

const ZH_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const ZH_UNITS = ['千', '百', '十', ''];
const ZH_BIG = ['', '万', '亿'];

const ZH_FIN_DIGITS = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
const ZH_FIN_UNITS = ['仟', '佰', '拾', ''];
const ZH_FIN_BIG = ['', '万', '亿'];

type Amount = {
  negative: boolean;
  intPart: number;
  cents: number;
  decDigits: string[];
};

type WordsValue = {
  negative: boolean;
  integer: number;
  fractionDigits: string;
};

// English number words the reverse mode understands. "fourty" is accepted
// because it is the most common misspelling of forty.
const EN_WORD_VALUES: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  hundred: 100, thousand: 1000, million: 1000000, billion: 1000000000, trillion: 1000000000000,
  a: 1, an: 1,
};

const ZH_NUMERAL_DIGITS: Record<string, number> = {
  '零': 0, '〇': 0, '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9,
  '壹': 1, '贰': 2, '叁': 3, '肆': 4, '伍': 5, '陆': 6, '柒': 7, '捌': 8, '玖': 9,
};

const ZH_NUMERAL_SMALL: Record<string, number> = {
  '十': 10, '拾': 10, '百': 100, '佰': 100, '千': 1000, '仟': 1000,
};

/** Accepts "1247.50", "1,247.50", "1.247,50", "$1,247.50", "-12.5", ".75". */
function parseAmount(raw: string, dotGroupsThousands: boolean): Amount | null {
  const cleaned = raw.trim();
  if (!/^[$€£¥\s\d.,+-]*$/.test(cleaned)) return null;
  const minusCount = (cleaned.match(/-/g) || []).length;
  if (minusCount > 1) return null;
  if (minusCount === 1 && !/^[$€£¥\s]*-/.test(cleaned)) return null;
  if (cleaned.includes('+')) return null;

  const negative = minusCount === 1;
  const body = cleaned.replace(/[$€£¥\s+-]/g, '');
  if (!/\d/.test(body)) return null;

  const lastDot = body.lastIndexOf('.');
  const lastComma = body.lastIndexOf(',');
  let decimalIndex = -1;
  if (lastDot >= 0 && lastComma > lastDot) {
    // 1.247,50 — the last separator is the decimal one.
    decimalIndex = lastComma;
  } else if (lastDot >= 0) {
    // In de/es, 1.247 is a thousands group; elsewhere it is one and a bit.
    const dotIsGrouping = dotGroupsThousands && /^\d{1,3}(\.\d{3})+$/.test(body);
    decimalIndex = dotIsGrouping ? -1 : lastDot;
  } else if (lastComma >= 0) {
    // 1,247 is a thousands group; 1,5 and 1,50 are decimals.
    decimalIndex = body.length - lastComma - 1 <= 2 ? lastComma : -1;
  }

  const intStr = decimalIndex >= 0 ? body.slice(0, decimalIndex) : body;
  const decStr = decimalIndex >= 0 ? body.slice(decimalIndex + 1) : '';
  if (intStr ? !/^(\d+|\d{1,3}([.,]\d{3})+)$/.test(intStr) : !decStr) return null;
  if (!/^\d*$/.test(decStr)) return null;

  const intRaw = intStr.replace(/[.,]/g, '');
  const decRaw = decStr;
  if (!decRaw && !intRaw) return null;

  const intDigits = intRaw.replace(/^0+/, '') || '0';
  if (intDigits.length > 12) return null;

  let intPart = Number(intDigits);
  if (intPart > MAX_INTEGER) return null;

  // Round the typed fraction to cents with integer math, so 0.005 and
  // 999999999999.995 cannot drift the way float arithmetic would.
  const frac = (decRaw + '000').slice(0, 3);
  let cents = Number(frac.slice(0, 2));
  if (Number(frac[2]) >= 5) cents += 1;
  if (cents >= 100) {
    cents -= 100;
    intPart += 1;
    if (intPart > MAX_INTEGER) return null;
  }

  const decDigits = cents === 0 ? [] : cents.toString().padStart(2, '0').replace(/0+$/, '').split('');
  return { negative, intPart, cents, decDigits };
}

/** Reads "three million and forty", "one hundred twenty-three", "3 million". */
function parseEnglishWords(raw: string): WordsValue | null {
  if (/\d[.,]\d/.test(raw)) return null;
  let text = raw.toLowerCase().replace(/[–—−]/g, '-');
  // Drop thousands separators inside a digit run: 1,000,000 -> 1000000.
  for (let i = 0; i < 4; i++) text = text.replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  text = text.replace(/[.,;:!?"'()«»“”]/g, ' ').replace(/-/g, ' ');

  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;

  let total = 0;
  let group = 0;
  let negative = false;
  let seen = false;
  let fraction: string[] | null = null;

  for (const token of tokens) {
    if (token === 'and') continue;
    if (token === 'minus' || token === 'negative') {
      if (negative || seen) return null;
      negative = true;
      continue;
    }
    if (token === 'point' || token === 'dot') {
      if (fraction || !seen) return null;
      fraction = [];
      continue;
    }
    if (fraction) {
      const digit = /^\d$/.test(token) ? Number(token) : EN_WORD_VALUES[token];
      if (digit === undefined || digit > 9) return null;
      fraction.push(String(digit));
      continue;
    }
    const value = EN_WORD_VALUES[token];
    if (value !== undefined) {
      seen = true;
      if (value < 100) {
        // "twenty three" is fine, "one two" is an ambiguous digit string.
        if (group > 0 && group % 10 !== 0) return null;
        group += value;
      } else if (value === 100) group = (group || 1) * 100;
      else {
        total += (group || 1) * value;
        group = 0;
      }
      continue;
    }
    if (/^\d+$/.test(token)) {
      seen = true;
      group += Number(token);
      continue;
    }
    return null;
  }

  if (!seen) return null;
  if (fraction && fraction.length === 0) return null;
  const integer = total + group;
  if (!Number.isSafeInteger(integer) || integer > MAX_INTEGER) return null;
  return { negative, integer, fractionDigits: fraction ? fraction.join('') : '' };
}

/** Parses one section below 万: 一千二百四十七, 拾伍, 零伍. */
function zhSectionValue(section: string): number | null {
  if (!section) return 0;
  let value = 0;
  let pending = -1;
  let units = 0;
  let bareDigits = '';
  for (const ch of section) {
    if (ch in ZH_NUMERAL_DIGITS) {
      pending = ZH_NUMERAL_DIGITS[ch];
      bareDigits += String(pending);
      continue;
    }
    const unit = ZH_NUMERAL_SMALL[ch];
    if (unit === undefined) return null;
    units += 1;
    value += (pending < 0 ? 1 : pending) * unit;
    pending = -1;
  }
  if (pending > 0) value += pending;
  // "零一" is zero padding after 亿, but "一二三" or "五零" is a digit string
  // with no unit, and guessing at it would invent a number.
  if (units === 0 && bareDigits.length > 1 && !/^0+$/.test(bareDigits) && !/^0+[1-9]$/.test(bareDigits)) return null;
  return value;
}

function zhGroupValue(group: string): number | null {
  const parts = group.split('万');
  if (parts.length === 1) return zhSectionValue(group);
  if (parts.length > 2) return null;
  const high = zhSectionValue(parts[0]);
  const low = zhSectionValue(parts[1]);
  if (high === null || low === null) return null;
  return high * 10000 + low;
}

function zhIntegerValue(text: string): number | null {
  if (!text) return null;
  const parts = text.split('亿');
  if (parts.length === 1) return zhGroupValue(text);
  if (parts.length > 2) return null;
  const high = zhGroupValue(parts[0]);
  const low = zhGroupValue(parts[1]);
  if (high === null || low === null) return null;
  return high * 100000000 + low;
}

/** Reads 叁佰万零肆拾, 一千二百四十七点五, 壹仟贰佰肆拾柒元伍角整. */
function parseChineseWords(raw: string): WordsValue | null {
  let text = raw.replace(/[\s,，]/g, '');
  if (!text) return null;
  let negative = false;
  if (text[0] === '负' || text[0] === '負') {
    negative = true;
    text = text.slice(1);
  }
  if (!text) return null;

  let fractionDigits = '';
  let integerText = text;

  const yuanIndex = text.indexOf('元');
  if (yuanIndex >= 0) {
    const rest = text.slice(yuanIndex + 1).replace(/整$/, '');
    const digitClass = '[零〇壹贰叁肆伍陆柒捌玖一二三四五六七八九]';
    if (rest && !new RegExp('^(?:' + digitClass + '角)?(?:零?' + digitClass + '分)?$').test(rest)) return null;
    let cents = 0;
    const jiao = rest.match(new RegExp('(' + digitClass + ')角'));
    const fen = rest.match(new RegExp('(' + digitClass + ')分'));
    if (jiao) cents += ZH_NUMERAL_DIGITS[jiao[1]] * 10;
    if (fen) cents += ZH_NUMERAL_DIGITS[fen[1]];
    if (cents > 0) fractionDigits = String(cents).padStart(2, '0');
    integerText = text.slice(0, yuanIndex) || '零';
  }

  const dotIndex = integerText.indexOf('点');
  if (dotIndex >= 0) {
    if (fractionDigits) return null;
    const decimal = integerText.slice(dotIndex + 1);
    if (!decimal) return null;
    const digits: string[] = [];
    for (const ch of decimal) {
      const digit = ZH_NUMERAL_DIGITS[ch];
      if (digit === undefined) return null;
      digits.push(String(digit));
    }
    fractionDigits = digits.join('');
    integerText = integerText.slice(0, dotIndex) || '零';
  }

  const integer = zhIntegerValue(integerText);
  if (integer === null || integer > MAX_INTEGER) return null;
  return { negative, integer, fractionDigits };
}

export function parseWords(raw: string): WordsValue | null {
  if (/[A-Za-z]/.test(raw)) return parseEnglishWords(raw);
  if (/[\u4e00-\u9fff]/.test(raw)) return parseChineseWords(raw);
  return null;
}

export function formatFigures(value: WordsValue): string {
  const grouped = String(value.integer).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const body = value.fractionDigits ? grouped + '.' + value.fractionDigits : grouped;
  return (value.negative ? '-' : '') + body;
}

function enBelowThousand(x: number): string {
  const parts: string[] = [];
  if (x >= 100) {
    parts.push(EN_ONES[Math.floor(x / 100)] + ' Hundred');
    x %= 100;
  }
  if (x > 0) {
    if (x < 20) parts.push(EN_ONES[x]);
    else {
      const tens = Math.floor(x / 10);
      const ones = x % 10;
      parts.push(ones ? EN_TENS[tens] + '-' + EN_ONES[ones] : EN_TENS[tens]);
    }
  }
  return parts.join(' ');
}

function enInteger(n: number): string {
  if (n === 0) return EN_ONES[0];
  const groups: number[] = [];
  let rest = n;
  while (rest > 0) {
    groups.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  }
  const out: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] === 0) continue;
    out.push(enBelowThousand(groups[i]) + (EN_SCALES[i] ? ' ' + EN_SCALES[i] : ''));
  }
  return out.join(' ');
}

function zhSection(x: number, digits: string[], units: string[]): string {
  const d = [Math.floor(x / 1000) % 10, Math.floor(x / 100) % 10, Math.floor(x / 10) % 10, x % 10];
  let out = '';
  let pendingZero = false;
  for (let i = 0; i < 4; i++) {
    if (d[i] === 0) {
      if (out) pendingZero = true;
      continue;
    }
    if (pendingZero) {
      out += digits[0];
      pendingZero = false;
    }
    out += digits[d[i]] + units[i];
  }
  return out;
}

function zhInteger(n: number, digits: string[], units: string[], big: string[], omitLeadingOne = false): string {
  if (n === 0) return digits[0];
  const sections: number[] = [];
  let rest = n;
  while (rest > 0) {
    sections.push(rest % 10000);
    rest = Math.floor(rest / 10000);
  }
  let out = '';
  let lastSection = -1;
  for (let i = sections.length - 1; i >= 0; i--) {
    const section = sections[i];
    if (section === 0) continue;
    if (out && (lastSection - i > 1 || section < 1000)) out += digits[0];
    out += zhSection(section, digits, units) + (big[i] || '');
    lastSection = i;
  }
  // 一十五 reads as 十五 in ordinary writing, but financial amounts keep 壹拾伍.
  if (omitLeadingOne && out.startsWith(digits[1] + units[2])) out = out.slice(1);
  return out;
}

function ResultRow({ lang, label, value }: { lang: string; label: string; value: string }) {
  return (
    <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{label}</div>
      <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text)', wordBreak: 'break-word' }}>{value}</div>
      <ResultActions>
        <CopyButton lang={lang} text={value} />
      </ResultActions>
    </div>
  );
}

export default function NumberToWords({ lang, toolSlug: _toolSlug }: Props) {
  const [raw, setRaw] = useState('1,247.50');
  const isZh = lang === 'zh';
  const wordsMode = /[A-Za-z\u4e00-\u9fff]/.test(raw);
  const amount = wordsMode ? null : parseAmount(raw, lang === 'de' || lang === 'es');
  const wordsValue = wordsMode ? parseWords(raw) : null;
  const invalid = raw.trim() !== '' && (wordsMode ? wordsValue === null : amount === null);

  let rows: { label: string; value: string }[] = [];
  if (wordsValue) {
    rows = [{ label: _(lang, 'Amount in figures'), value: formatFigures(wordsValue) }];
  } else if (amount) {
    const { negative, intPart, cents } = amount;
    if (isZh) {
      const decimal = amount.decDigits.map(d => ZH_DIGITS[Number(d)]).join('');
      const plain = (negative ? '负' : '') + zhInteger(intPart, ZH_DIGITS, ZH_UNITS, ZH_BIG, true) + (decimal ? '点' + decimal : '');

      const jiao = Math.floor(cents / 10);
      const fen = cents % 10;
      const upper = zhInteger(intPart, ZH_FIN_DIGITS, ZH_FIN_UNITS, ZH_FIN_BIG);
      let cheque: string;
      if (cents === 0) cheque = upper + '元整';
      else if (jiao > 0 && fen > 0) cheque = upper + '元' + ZH_FIN_DIGITS[jiao] + '角' + ZH_FIN_DIGITS[fen] + '分';
      else if (jiao > 0) cheque = upper + '元' + ZH_FIN_DIGITS[jiao] + '角整';
      else cheque = upper + '元零' + ZH_FIN_DIGITS[fen] + '分';
      if (negative) cheque = '负' + cheque;

      rows = [
        { label: _(lang, 'Amount in words'), value: plain },
        { label: _(lang, 'Cheque amount'), value: cheque },
      ];
    } else {
      const integerWords = enInteger(intPart);
      const decimalWords = amount.decDigits.map(d => EN_ONES[Number(d)]).join(' ');
      const sign = negative ? 'Negative ' : '';
      rows = [
        { label: _(lang, 'Amount in words'), value: sign + integerWords + (decimalWords ? ' Point ' + decimalWords : '') },
        { label: _(lang, 'Cheque amount'), value: sign + integerWords + ' and ' + cents.toString().padStart(2, '0') + '/100' },
      ];
    }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Number to Words')}</h3>
      <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter a number or amount')}</label>
      <input
        type="text"
        inputMode="text"
        value={raw}
        onChange={e => setRaw(e.target.value)}
        placeholder="1,247.50"
        aria-invalid={invalid}
        style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}
      />
      <p style={{ margin: 'var(--spacing-xs) 0 0', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Type digits to get words, or number words to get figures.')}</p>
      {invalid && (
        <p style={{ margin: 'var(--spacing-sm) 0 0', color: 'var(--color-error)', fontSize: '0.875rem' }}>
          {_(lang, wordsMode ? 'Could not read those words as a number' : 'Enter a valid number up to 999,999,999,999')}
        </p>
      )}
      {rows.length > 0 && (
        <div style={{ display: 'grid', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-md)' }}>
          {rows.map(row => <ResultRow key={row.label} lang={lang} label={row.label} value={row.value} />)}
        </div>
      )}
    </div>
  );
}
