'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function HomeLoanPrepaymentCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [principal, setPrincipal] = useState('3000000');
  const [rate, setRate] = useState('7.5');
  const [tenure, setTenure] = useState('240');
  const [prepayment, setPrepayment] = useState('500000');
  const [result, setResult] = useState<{ originalEmi: number; originalInterest: number; newEmi: number; newInterest: number; interestSaved: number; monthsReduced: number } | null>(null);

  function calcEmi(P: number, r: number, n: number) {
    if (r === 0) return P / n;
    return P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  }

  function calculate() {
    const P = parseFloat(principal);
    const r = parseFloat(rate) / 12 / 100;
    const n = parseFloat(tenure);
    const prepay = parseFloat(prepayment) || 0;
    if (!P || !n) return;
    const originalEmi = calcEmi(P, r, n);
    const originalInterest = originalEmi * n - P;
    const newP = P - prepay;
    const newEmi = calcEmi(newP, r, n);
    const newInterest = newEmi * n - newP;
    const interestSaved = originalInterest - newInterest;
    let balance = P;
    let months = 0;
    while (balance > 0 && months < n) {
      const interestPart = balance * r;
      const principalPart = originalEmi - interestPart;
      balance -= principalPart;
      if (months === Math.floor(n / 2)) balance -= prepay;
      months++;
    }
    setResult({ originalEmi, originalInterest, newEmi, newInterest, interestSaved, monthsReduced: n - months });
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 }); }
  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Home Loan Prepayment Calculator') }</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Loan Amount') } ({getCurrencySymbol(lang)})</label>
            <input type="number" value={principal} onChange={e => setPrincipal(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Interest Rate') } (%)</label>
            <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Tenure (Months)') }</label>
            <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Prepayment Amount') } ({getCurrencySymbol(lang)})</label>
            <input type="number" value={prepayment} onChange={e => setPrepayment(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Calculate') }</button>
          </div>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{getCurrencySymbol(lang)}{format(result.interestSaved)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Interest Saved') }</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{format(result.monthsReduced)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Months Reduced') }</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.newInterest)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'New Total Interest') }</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
