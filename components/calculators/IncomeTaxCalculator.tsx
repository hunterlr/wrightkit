'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function IncomeTaxCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [income, setIncome] = useState('800000');
  const [age, setAge] = useState('30');
  const [regime, setRegime] = useState('new');
  const [result, setResult] = useState<{ tax: number; surcharge: number; cess: number; totalTax: number } | null>(null);

  function calculate() {
    const i = parseFloat(income);
    const a = parseInt(age);
    if (!i || i < 0) return;
    let tax = 0;
    const slabsNew = [[300000,0],[600000,5],[900000,10],[1200000,15],[1500000,20],[Infinity,30]];
    const slabsOld = [[250000,0],[500000,5],[1000000,20],[Infinity,30]];
    const slabs = regime === 'new' ? slabsNew : slabsOld;
    let remaining = i;
    let prev = 0;
    for (const [limit, rate] of slabs) {
      const bracket = Math.min(remaining, limit - prev);
      if (bracket <= 0) { prev = limit; continue; }
      tax += bracket * rate / 100;
      remaining -= bracket;
      if (remaining <= 0) break;
      prev = limit;
    }
    let surcharge = 0;
    if (i > 5000000) surcharge = tax * (i > 10000000 ? 0.37 : i > 5000000 ? 0.10 : 0);
    const cess = (tax + surcharge) * 0.04;
    const totalTax = tax + surcharge + cess;
    setResult({ tax, surcharge, cess, totalTax });
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Income Tax Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Annual Income')} ({getCurrencySymbol(lang)})</label>
          <input type="number" value={income} onChange={e => setIncome(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Age')}</label>
          <input type="number" value={age} onChange={e => setAge(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Tax Regime')}</label>
          <select value={regime} onChange={e => setRegime(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="new">{_(lang, 'New Regime')}</option>
            <option value="old">{_(lang, 'Old Regime')}</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
            <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{getCurrencySymbol(lang)}{format(result.tax)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Basic Tax')}</div></div>
            <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{format(result.surcharge)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Surcharge')}</div></div>
            <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-accent)' }}>{getCurrencySymbol(lang)}{format(result.cess)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Cess')}</div></div>
            <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.totalTax)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Tax')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
