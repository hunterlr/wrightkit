'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function FdRdCalculator({ lang, toolSlug: _t }: Props) {
  const [mode, setMode] = useState('fd');
  const [principal, setPrincipal] = useState('100000');
  const [monthly, setMonthly] = useState('5000');
  const [rate, setRate] = useState('7');
  const [tenure, setTenure] = useState('3');
  const [compounding, setCompounding] = useState('quarterly');
  const [result, setResult] = useState<{ maturity: number; invested: number; interest: number } | null>(null);

  function calculate() {
    const P = parseFloat(principal);
    const R = parseFloat(rate) / 100;
    const T = parseFloat(tenure);
    const n = compounding === 'yearly' ? 1 : compounding === 'half-yearly' ? 2 : 4;
    if (mode === 'fd') {
      const maturity = P * Math.pow(1 + R / n, n * T);
      setResult({ maturity, invested: P, interest: maturity - P });
    } else {
      const monthlyR = R / 12;
      const months = T * 12;
      const m = parseFloat(monthly);
      const maturity = m * (Math.pow(1 + monthlyR, months) - 1) / monthlyR * (1 + monthlyR);
      setResult({ maturity, invested: m * months, interest: maturity - m * months });
    }
  }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const curr = getCurrencySymbol(lang);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Term Deposit & Savings Calculator')}</h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setMode('fd')} style={{ flex: 1, padding: 'var(--spacing-sm)', background: mode === 'fd' ? 'var(--color-primary)' : 'var(--color-bg-tertiary)', color: mode === 'fd' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>FD</button>
        <button onClick={() => setMode('rd')} style={{ flex: 1, padding: 'var(--spacing-sm)', background: mode === 'rd' ? 'var(--color-primary)' : 'var(--color-bg-tertiary)', color: mode === 'rd' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>RD</button>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        {mode === 'fd' ? (
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Deposit Amount')} ({curr})</label>
            <input type="number" value={principal} onChange={e => setPrincipal(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
        ) : (
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Monthly Deposit')} ({curr})</label>
            <input type="number" value={monthly} onChange={e => setMonthly(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
        )}
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Annual Rate')} (%)</label>
          <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Tenure (Years)')}</label>
          <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Compounding')}</label>
          <select value={compounding} onChange={e => setCompounding(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="yearly">{_(lang, 'Yearly')}</option>
            <option value="half-yearly">{_(lang, 'Half-Yearly')}</option>
            <option value="quarterly">{_(lang, 'Quarterly')}</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
            <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{curr}{fmt(result.maturity)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Maturity Amount')}</div></div>
            <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{curr}{fmt(result.invested)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Invested')}</div></div>
            <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{curr}{fmt(result.interest)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Interest')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
