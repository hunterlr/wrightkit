'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function HomeLoanAffordabilityCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [income, setIncome] = useState('150000');
  const [expenses, setExpenses] = useState('50000');
  const [rate, setRate] = useState('7.5');
  const [tenure, setTenure] = useState('240');
  const [result, setResult] = useState<{ maxEmi: number; maxLoan: number; totalInterest: number; totalPayment: number } | null>(null);
  const [error, setError] = useState('');

  function calculate() {
    const monthlyIncome = parseFloat(income);
    const monthlyExpenses = parseFloat(expenses) || 0;
    const ratePct = parseFloat(rate);
    const r = ratePct / 12 / 100;
    const n = parseFloat(tenure);
    if (!monthlyIncome || monthlyIncome <= 0) {
      setResult(null);
      setError(_(lang, 'Enter a valid monthly income.'));
      return;
    }
    if (!n || n <= 0) {
      setResult(null);
      setError(_(lang, 'Enter a valid loan tenure in months.'));
      return;
    }
    if (monthlyExpenses < 0 || monthlyExpenses >= monthlyIncome) {
      setResult(null);
      setError(_(lang, 'Monthly expenses must be lower than monthly income.'));
      return;
    }
    if (!isFinite(ratePct) || ratePct < 0) {
      setResult(null);
      setError(_(lang, 'Enter a valid interest rate.'));
      return;
    }
    setError('');
    const maxEmi = Math.min((monthlyIncome - monthlyExpenses) * 0.5, monthlyIncome * 0.4);
    if (maxEmi <= 0) return;
    let maxLoan: number;
    if (r === 0) { maxLoan = maxEmi * n; } else {
      maxLoan = maxEmi * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n));
    }
    const totalPayment = maxEmi * n;
    const totalInterest = totalPayment - maxLoan;
    setResult({ maxEmi, maxLoan, totalInterest, totalPayment });
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 }); }
  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Home Loan Affordability Calculator') }</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Monthly Income') } ({getCurrencySymbol(lang)})</label>
            <input type="number" value={income} onChange={e => setIncome(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Monthly Expenses') } ({getCurrencySymbol(lang)})</label>
            <input type="number" value={expenses} onChange={e => setExpenses(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Interest Rate') } (%)</label>
            <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Tenure (Months)') }</label>
            <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Calculate') }</button>
          </div>
        </div>
        {error && (
          <p style={{ marginTop: 'var(--spacing-md)', color: 'var(--color-error, #c02626)', fontSize: '0.875rem' }}>{error}</p>
        )}
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{getCurrencySymbol(lang)}{format(result.maxEmi)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Max Monthly EMI') }</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{format(result.maxLoan)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Max Loan Amount') }</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.totalInterest)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Total Interest') }</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
