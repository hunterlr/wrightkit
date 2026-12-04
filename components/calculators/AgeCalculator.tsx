'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalHours: number;
  totalMinutes: number;
  nextBirthday: string;
  daysToNextBirthday: number;
}

const DAY_MS = 1000 * 60 * 60 * 24;

// A date input gives "YYYY-MM-DD". `new Date("1990-01-01")` reads that as UTC
// midnight, which lands on the previous day for visitors west of Greenwich, so
// build the date in local time instead.
function parseLocalDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (date.getFullYear() !== Number(m[1]) || date.getMonth() !== Number(m[2]) - 1 || date.getDate() !== Number(m[3])) return null;
  return date;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function addMonthsClamped(date: Date, months: number): Date {
  const total = date.getMonth() + months;
  const year = date.getFullYear() + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  return new Date(year, month, Math.min(date.getDate(), daysInMonth(year, month)));
}

// A 29 February birthday is celebrated on 1 March when the year has no leap
// day; the next-birthday countdown below uses the same rule, so the age and
// the countdown never disagree.
function anniversary(birth: Date, year: number): Date {
  if (birth.getMonth() === 1 && birth.getDate() === 29 && daysInMonth(year, 1) === 28) {
    return new Date(year, 2, 1);
  }
  return new Date(year, birth.getMonth(), birth.getDate());
}

const DATE_LOCALES: Record<string, string> = {
  en: 'en-US',
  zh: 'zh-CN',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  hi: 'hi-IN',
};

// Pure calculation, so the date arithmetic can be tested without React.
export function computeAge(birth: Date, now: Date) {
  // Anchor on the most recent birthday, clamping month ends (31 Jan → 28 Feb)
  // so the day count can never come out negative.
  let years = now.getFullYear() - birth.getFullYear();
  let anchor = anniversary(birth, now.getFullYear());
  if (anchor > now) {
    years--;
    anchor = anniversary(birth, now.getFullYear() - 1);
  }

  let months = 0;
  while (months < 11 && addMonthsClamped(anchor, months + 1) <= now) months++;
  const monthAnchor = addMonthsClamped(anchor, months);
  const days = Math.round((now.getTime() - monthAnchor.getTime()) / DAY_MS);

  const elapsedMs = now.getTime() - birth.getTime();
  const totalDays = Math.floor(elapsedMs / DAY_MS);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalHours = Math.floor(elapsedMs / 3600000);
  const totalMinutes = Math.floor(elapsedMs / 60000);

  // Counting from midnight keeps "today is your birthday" at 0 days left
  // instead of rolling straight over to next year. A 29 February birthday
  // lands on 1 March in non-leap years, which is what the calendar does.
  const nextBday = anniversary(birth, now.getFullYear());
  if (nextBday < now) nextBday.setFullYear(nextBday.getFullYear() + 1);
  const daysToNextBirthday = Math.round((nextBday.getTime() - now.getTime()) / DAY_MS);

  return { years, months, days, totalDays, totalWeeks, totalHours, totalMinutes, nextBday, daysToNextBirthday };
}

export default function AgeCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [birthDate, setBirthDate] = useState('1990-01-01');
  const [asOfDate, setAsOfDate] = useState('');
  const [result, setResult] = useState<AgeResult | null>(null);
  const [error, setError] = useState(false);

  function calculate() {
    setError(false);
    if (!birthDate) return;
    const birth = parseLocalDate(birthDate);
    const now = asOfDate ? parseLocalDate(asOfDate) : startOfDay(new Date());
    if (!birth || !now || Number.isNaN(birth.getTime()) || Number.isNaN(now.getTime()) || now < birth) {
      setResult(null);
      setError(true);
      return;
    }

    const age = computeAge(birth, now);
    setResult({
      years: age.years,
      months: age.months,
      days: age.days,
      totalDays: age.totalDays,
      totalWeeks: age.totalWeeks,
      totalHours: age.totalHours,
      totalMinutes: age.totalMinutes,
      nextBirthday: age.nextBday.toLocaleDateString(DATE_LOCALES[lang] || 'en-US', { year: 'numeric', month: 'numeric', day: 'numeric' }),
      daysToNextBirthday: age.daysToNextBirthday,
    });
  }

  const locale = DATE_LOCALES[lang] || 'en-US';
  const totals = result
    ? `${_(lang, 'Total lived')}: ${result.totalDays.toLocaleString(locale)} ${_(lang, 'days')} · ${result.totalWeeks.toLocaleString(locale)} ${_(lang, 'Weeks')} · ${result.totalHours.toLocaleString(locale)} ${_(lang, 'Hours')} · ${result.totalMinutes.toLocaleString(locale)} ${_(lang, 'Minutes')}`
    : '';
  // A full sentence per language: word order around the number differs, so
  // "{n} days left" cannot be assembled from parts.
  const nextBirthdayLine = result
    ? (result.daysToNextBirthday === 0
        ? _(lang, 'Next birthday: {date} (today)')
        : _(lang, 'Next birthday: {date} ({n} days left)'))
        .replace('{date}', result.nextBirthday)
        .replace('{n}', result.daysToNextBirthday.toLocaleString(locale))
    : '';
  const summary = result
    ? [
        `${result.years} ${_(lang, 'Years')} ${result.months} ${_(lang, 'Months')} ${result.days} ${_(lang, 'Days')}`,
        totals,
        nextBirthdayLine,
      ].join('\n')
    : '';
  const inputStyle = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const labelStyle = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Age Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={labelStyle}>{_(lang, 'Date of Birth')}</label>
          <input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Target Date')}</label>
          <input type="date" value={asOfDate} onChange={e => setAsOfDate(e.target.value)} style={inputStyle} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>
            {_(lang, 'Calculate Age')}
          </button>
        </div>
      </div>
      {error && (
        <p style={{ color: 'var(--color-error, #c02626)', fontSize: '0.875rem' }}>
          {_(lang, 'The date of birth cannot be later than the target date.')}
        </p>
      )}
      {result && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 'var(--spacing-md)', textAlign: 'center', marginBottom: 'var(--spacing-md)' }}>
            <div><div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result.years}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Years')}</div></div>
            <div><div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{result.months}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Months')}</div></div>
            <div><div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-text)' }}>{result.days}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Days')}</div></div>
          </div>
          <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
            <div>{totals}</div>
            <div>{nextBirthdayLine}</div>
          </div>
          <ResultActions>
            <CopyButton lang={lang} text={summary} />
          </ResultActions>
        </div>
      )}
    </div>
  );
}
