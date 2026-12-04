'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function CAGRCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [startValue, setStartValue] = useState('10000');
  const [endValue, setEndValue] = useState('20000');
  const [years, setYears] = useState('5');
  const [result, setResult] = useState<number | null>(null);

  function calculate() {
    const sv = parseFloat(startValue);
    const ev = parseFloat(endValue);
    const n = parseFloat(years);
    if (!sv || !ev || !n || sv <= 0) return;
    const cagr = (Math.pow(ev / sv, 1 / n) - 1) * 100;
    setResult(cagr);
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CAGR Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Initial Value')} ({getCurrencySymbol(lang)})</label>
          <input type="number" value={startValue} onChange={e => setStartValue(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Final Value')} ({getCurrencySymbol(lang)})</label>
          <input type="number" value={endValue} onChange={e => setEndValue(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Time (Years)')}</label>
          <input type="number" value={years} onChange={e => setYears(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate CAGR')}</button>
        </div>
      </div>
      {result !== null && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result.toFixed(2)}%</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Compound Annual Growth Rate')}</div>
        </div>
      )}
    </div>
  );
}
