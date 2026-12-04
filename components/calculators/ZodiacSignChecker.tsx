'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const zodiacEn = [
  { name: 'Capricorn', start: [1, 1], end: [1, 19], symbol: '♑' },
  { name: 'Aquarius', start: [1, 20], end: [2, 18], symbol: '♒' },
  { name: 'Pisces', start: [2, 19], end: [3, 20], symbol: '♓' },
  { name: 'Aries', start: [3, 21], end: [4, 19], symbol: '♈' },
  { name: 'Taurus', start: [4, 20], end: [5, 20], symbol: '♉' },
  { name: 'Gemini', start: [5, 21], end: [6, 20], symbol: '♊' },
  { name: 'Cancer', start: [6, 21], end: [7, 22], symbol: '♋' },
  { name: 'Leo', start: [7, 23], end: [8, 22], symbol: '♌' },
  { name: 'Virgo', start: [8, 23], end: [9, 22], symbol: '♍' },
  { name: 'Libra', start: [9, 23], end: [10, 22], symbol: '♎' },
  { name: 'Scorpio', start: [10, 23], end: [11, 21], symbol: '♏' },
  { name: 'Sagittarius', start: [11, 22], end: [12, 21], symbol: '♐' },
  { name: 'Capricorn', start: [12, 22], end: [12, 31], symbol: '♑' },
];



export default function ZodiacSignChecker({ lang, toolSlug: _toolSlug }: Props) {
  const [day, setDay] = useState(15);
  const [month, setMonth] = useState(6);

  const sign = zodiacEn.find(z => {
    const afterStart = month > z.start[0] || (month === z.start[0] && day >= z.start[1]);
    const beforeEnd = month < z.end[0] || (month === z.end[0] && day <= z.end[1]);
    return afterStart && beforeEnd;
  });

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Zodiac Sign Checker')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Month')}</label>
          <select value={month} onChange={e => setMonth(parseInt(e.target.value))} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Day')}</label>
          <select value={day} onChange={e => setDay(parseInt(e.target.value))} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </div>
      </div>
      {sign ? (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-sm)' }}>{sign.symbol}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{_(lang, sign.name)}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>{month}/{day}</div>
        </div>
      ) : null}
    </div>
  );
}
