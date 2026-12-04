'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

/** Long "local" date per language, instead of always formatting in en-US. */
const LOCALES: Record<string, string> = {
  en: 'en-US',
  zh: 'zh-CN',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  hi: 'hi-IN',
};

export default function DateConverter({ lang, toolSlug: _toolSlug }: Props) {
  const [inputDate, setInputDate] = useState('2024-06-15');
  const [inputFormat, setInputFormat] = useState('iso');
  const [outputFormat, setOutputFormat] = useState('local');

  /**
   * The ISO field accepts a bare date (2024-06-15) and a full ISO 8601
   * date-time (2024-06-15T09:30:00Z, 2024-06-15 09:30, 2024-06-15T09:30:00+02:00),
   * which is what people actually paste — search queries for this page are full
   * of pasted timestamps. A value without an offset is read as UTC, and a date
   * without a time is read as UTC midnight, so the same input renders the same
   * day everywhere. Impossible dates (2024-02-31) are rejected instead of
   * silently rolling over to March 2nd.
   */
  function parseDate(raw: string, format: string): { date: Date; hasTime: boolean } | null {
    const input = raw.trim();
    if (!input) return null;

    if (format === 'timestamp') {
      if (!/^-?\d+$/.test(input)) return null;
      const ms = Number(input);
      if (!Number.isFinite(ms)) return null;
      return { date: new Date(ms), hasTime: true };
    }

    let y: number, m: number, d: number;
    let h = 0, mi = 0, s = 0, ms = 0;
    let hasTime = false;
    let offsetMinutes = 0;

    if (format === 'iso') {
      const match = input.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.(\d{1,3}))?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/i);
      if (!match) return null;
      y = Number(match[1]); m = Number(match[2]); d = Number(match[3]);
      if (match[4] !== undefined) {
        hasTime = true;
        h = Number(match[4]); mi = Number(match[5]);
        s = match[6] !== undefined ? Number(match[6]) : 0;
        ms = match[7] !== undefined ? Number(match[7].padEnd(3, '0')) : 0;
        if (h > 23 || mi > 59 || s > 59) return null;
      }
      const zone = match[8];
      if (zone && zone.toUpperCase() !== 'Z') {
        const digits = zone.slice(1).replace(':', '');
        const oh = Number(digits.slice(0, 2));
        const om = Number(digits.slice(2, 4));
        if (oh > 23 || om > 59) return null;
        offsetMinutes = (zone[0] === '-' ? -1 : 1) * (oh * 60 + om);
      }
    } else {
      // DD/MM/YYYY and MM/DD/YYYY share a shape, so the day/month order has to
      // come from the selected format — reading both as day-first is how
      // 06/15/2024 used to turn into an invalid date.
      const match = input.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
      if (!match) return null;
      const a = Number(match[1]);
      const b = Number(match[2]);
      y = Number(match[3]);
      if (format === 'mmddyyyy') { m = a; d = b; } else { d = a; m = b; }
    }

    // Date.UTC silently rolls 2024-02-31 into March, so the day has to be
    // checked against the month before the value is accepted.
    const calendar = new Date(Date.UTC(y, m - 1, d));
    if (calendar.getUTCFullYear() !== y || calendar.getUTCMonth() !== m - 1 || calendar.getUTCDate() !== d) return null;

    const date = new Date(Date.UTC(y, m - 1, d, h, mi, s, ms) - offsetMinutes * 60000);
    return { date, hasTime };
  }

  function formatDate(date: Date, format: string, hasTime: boolean): string {
    const locale = LOCALES[lang] || 'en-US';
    switch (format) {
      case 'iso': {
        const iso = date.toISOString();
        return hasTime ? iso.replace(/\.000Z$/, 'Z') : iso.slice(0, 10);
      }
      case 'local':
        return hasTime
          ? date.toLocaleString(locale, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'UTC' })
          : date.toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'UTC' });
      case 'ddmmyyyy': return `${String(date.getUTCDate()).padStart(2, '0')}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${date.getUTCFullYear()}`;
      case 'mmddyyyy': return `${String(date.getUTCMonth() + 1).padStart(2, '0')}/${String(date.getUTCDate()).padStart(2, '0')}/${date.getUTCFullYear()}`;
      case 'timestamp': return date.getTime().toString();
      case 'rfc': return date.toUTCString();
      default: return date.toString();
    }
  }

  const parsed = parseDate(inputDate, inputFormat);
  const result = parsed && !isNaN(parsed.date.getTime()) ? formatDate(parsed.date, outputFormat, parsed.hasTime) : null;

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Date Converter')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Input Format')}</label>
          <select value={inputFormat} onChange={e => setInputFormat(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="iso">YYYY-MM-DD</option>
            <option value="ddmmyyyy">DD/MM/YYYY</option>
            <option value="mmddyyyy">MM/DD/YYYY</option>
            <option value="timestamp">{_(lang, 'Timestamp (ms)')}</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Output Format')}</label>
          <select value={outputFormat} onChange={e => setOutputFormat(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="iso">ISO 8601</option>
            <option value="local">{_(lang, 'Local Format')}</option>
            <option value="ddmmyyyy">DD/MM/YYYY</option>
            <option value="mmddyyyy">MM/DD/YYYY</option>
            <option value="timestamp">{_(lang, 'Timestamp')}</option>
            <option value="rfc">RFC 2822</option>
          </select>
        </div>
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Input Date')}</label>
        <input type="text" value={inputDate} onChange={e => setInputDate(e.target.value)} placeholder={inputFormat === 'timestamp' ? '1718409600000' : inputFormat === 'iso' ? '2024-06-15' : inputFormat === 'ddmmyyyy' ? '15/06/2024' : '06/15/2024'} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', fontFamily: 'monospace' }} />
      </div>
      {result ? (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Result')}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)', fontFamily: 'monospace', wordBreak: 'break-all' }}>{result}</div>
          <ResultActions><CopyButton lang={lang} text={result} label="Copy result" /></ResultActions>
        </div>
      ) : (
        <div style={{ padding: 'var(--spacing-md)', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{_(lang, 'Invalid date format')}</div>
      )}
    </div>
  );
}
