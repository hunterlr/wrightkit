'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function NetWorthCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [assets, setAssets] = useState({ cash: '50000', investments: '200000', property: '5000000', vehicles: '300000', other: '100000' });
  const [liabilities, setLiabilities] = useState({ mortgage: '2000000', carLoan: '200000', creditCard: '50000', studentLoan: '100000', other: '50000' });
  const [result, setResult] = useState<number | null>(null);

  function calculate() {
    const totalAssets = Object.values(assets).reduce((s, v) => s + (parseFloat(v) || 0), 0);
    const totalLiabilities = Object.values(liabilities).reduce((s, v) => s + (parseFloat(v) || 0), 0);
    setResult(totalAssets - totalLiabilities);
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }

  const assetLabels = [_(lang, 'Cash'), _(lang, 'Investments'), _(lang, 'Property'), _(lang, 'Vehicles'), _(lang, 'Other')];
  const liabilityLabels = [_(lang, 'Mortgage'), _(lang, 'Car Loan'), _(lang, 'Credit Card'), _(lang, 'Student Loan'), _(lang, 'Other')];
  const assetKeys = Object.keys(assets) as (keyof typeof assets)[];
  const liabilityKeys = Object.keys(liabilities) as (keyof typeof liabilities)[];

  function renderInputs<T extends Record<string, string>>(keys: (keyof T)[], labels: string[], values: T, setter: (v: T) => void) {
    return keys.map((k, i) => (
      <div key={String(k)} style={{ marginBottom: 'var(--spacing-xs)' }}>
        <label style={{ display: 'block', marginBottom: '2px', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{labels[i]}</label>
        <input type="number" value={values[k]} onChange={e => setter({ ...values, [k]: e.target.value })}
          style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
      </div>
    ));
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Net Worth Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <h4 style={{ marginBottom: 'var(--spacing-sm)', color: 'var(--color-primary)' }}>{_(lang, 'Assets')} ({getCurrencySymbol(lang)})</h4>
          {renderInputs(assetKeys, assetLabels, assets, setAssets)}
        </div>
        <div>
          <h4 style={{ marginBottom: 'var(--spacing-sm)', color: 'var(--color-secondary)' }}>{_(lang, 'Liabilities')} ({getCurrencySymbol(lang)})</h4>
          {renderInputs(liabilityKeys, liabilityLabels, liabilities, setLiabilities)}
        </div>
      </div>
      <button onClick={calculate} style={{ width: '100%', marginTop: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate Net Worth')}</button>
      {result !== null && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: result >= 0 ? 'var(--color-primary-light)' : '#fef2f2', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Net Worth')}</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: result >= 0 ? 'var(--color-primary)' : '#dc2626' }}>{getCurrencySymbol(lang)}{format(result)}</div>
        </div>
      )}
    </div>
  );
}


