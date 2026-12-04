'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function LoanComparisonCalculator({ lang, toolSlug: _t }: Props) {
  const [amount, setAmount] = useState('500000');
  const [rate1, setRate1] = useState('8.5');
  const [rate2, setRate2] = useState('9');
  const [tenure, setTenure] = useState('12');
  const [result, setResult] = useState<{ emi1: number; total1: number; interest1: number; emi2: number; total2: number; interest2: number } | null>(null);

  function calculate() {
    const P = parseFloat(amount);
    const r1 = parseFloat(rate1) / 12 / 100;
    const r2 = parseFloat(rate2) / 12 / 100;
    const n = parseFloat(tenure);
    if (!P || !r1 || !r2 || !n) return;
    const emi1 = P * r1 * Math.pow(1 + r1, n) / (Math.pow(1 + r1, n) - 1);
    const total1 = emi1 * n;
    const emi2 = P * r2 * Math.pow(1 + r2, n) / (Math.pow(1 + r2, n) - 1);
    const total2 = emi2 * n;
    setResult({ emi1, total1, interest1: total1 - P, emi2, total2, interest2: total2 - P });
  }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const curr = getCurrencySymbol(lang);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Loan Comparison Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Loan Amount')} ({curr})</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Tenure (Months)')}</label>
          <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Option A Rate')} (%)</label>
          <input type="number" value={rate1} onChange={e => setRate1(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Option B Rate')} (%)</label>
          <input type="number" value={rate2} onChange={e => setRate2(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gridColumn: '1 / -1' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Compare')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
          <div style={{ padding: 'var(--spacing-lg)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 var(--spacing-sm)', fontSize: '1rem', fontWeight: 700 }}>{_(lang, 'Option A')} ({rate1}%)</h4>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-primary)', lineHeight: 1.2 }}>{curr}{fmt(result.emi1)}<span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--color-text-secondary)' }}> /{_(lang, 'mo')}</span></div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-sm)' }}>{_(lang, 'Total Interest')}: {curr}{fmt(result.interest1)}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: 'var(--spacing-xs)' }}>{_(lang, 'Total Payment')}: {curr}{fmt(result.total1)}</div>
          </div>
          <div style={{ padding: 'var(--spacing-lg)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <h4 style={{ margin: '0 0 var(--spacing-sm)', fontSize: '1rem', fontWeight: 700 }}>{_(lang, 'Option B')} ({rate2}%)</h4>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-primary)', lineHeight: 1.2 }}>{curr}{fmt(result.emi2)}<span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--color-text-secondary)' }}> /{_(lang, 'mo')}</span></div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-sm)' }}>{_(lang, 'Total Interest')}: {curr}{fmt(result.interest2)}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: 'var(--spacing-xs)' }}>{_(lang, 'Total Payment')}: {curr}{fmt(result.total2)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
