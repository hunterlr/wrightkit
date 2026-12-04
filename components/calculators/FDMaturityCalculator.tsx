'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function FDMaturityCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [principal, setPrincipal] = useState('100000');
  const [rate, setRate] = useState('7');
  const [years, setYears] = useState('5');
  const [compounding, setCompounding] = useState('4');
  const [result, setResult] = useState<{ amount: number; interest: number; monthlyInterest: number } | null>(null);

  function calculate() {
    const P = parseFloat(principal);
    const r = parseFloat(rate) / 100;
    const t = parseFloat(years);
    const n = parseFloat(compounding);
    if (!P || !t) return;
    const amount = P * Math.pow(1 + r / n, n * t);
    const interest = amount - P;
    setResult({ amount, interest, monthlyInterest: interest / (t * 12) });
  }

  function fmt(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }
  const cur = getCurrencySymbol(lang);

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'FD Maturity Calculator')}</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Deposit Amount')} ({cur})</label>
            <input type="number" value={principal} onChange={e => setPrincipal(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Interest Rate (%)')}</label>
            <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Tenure (Years)')}</label>
            <input type="number" value={years} onChange={e => setYears(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Compounding')}</label>
            <select value={compounding} onChange={e => setCompounding(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
              <option value="1">{_(lang, 'Annually')}</option>
              <option value="2">{_(lang, 'Semi-Annually')}</option>
              <option value="4">{_(lang, 'Quarterly')}</option>
              <option value="12">{_(lang, 'Monthly')}</option>
            </select>
          </div>
        </div>
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(result.amount)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Maturity Amount')}</div></div>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{cur}{fmt(result.interest)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Interest Earned')}</div></div>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>{cur}{fmt(result.monthlyInterest)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Monthly Interest')}</div></div>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(result.interest / 5)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Yearly Interest')}</div></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}