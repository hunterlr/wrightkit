'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }
interface GoalResult {
  months: number;
  totalDeposit: number;
  totalInterest: number;
  completionDate: string;
}

export default function SavingsGoalCalculator({ lang, toolSlug: _t }: Props) {
  const [goal, setGoal] = useState('50000');
  const [current, setCurrent] = useState('5000');
  const [monthly, setMonthly] = useState('1500');
  const [rate, setRate] = useState('5');
  const [result, setResult] = useState<GoalResult | null>(null);

  function calculate() {
    const g = parseFloat(goal);
    const c = parseFloat(current);
    const m = parseFloat(monthly);
    const r = parseFloat(rate) / 100;
    if (!g || !m || g <= c) return;

    let balance = c;
    let totalDeposit = c;
    let totalInterest = 0;
    let months = 0;
    const monthlyRate = r / 12;

    while (balance < g && months < 1200) {
      const interest = balance * monthlyRate;
      balance = balance + interest + m;
      totalInterest += interest;
      totalDeposit += m;
      months++;
    }

    const completionDate = new Date();
    completionDate.setMonth(completionDate.getMonth() + months);
    const dateStr = completionDate.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', { year: 'numeric', month: 'long' });

    setResult({ months, totalDeposit, totalInterest, completionDate: dateStr });
  }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const cur = getCurrencySymbol(lang);
  const inStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const btnStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 };
  const lblStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Savings Goal Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={lblStyle}>{_(lang, 'Goal Amount')} ({cur})</label>
          <input type="number" value={goal} onChange={e => setGoal(e.target.value)} style={inStyle} />
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Current Savings')} ({cur})</label>
          <input type="number" value={current} onChange={e => setCurrent(e.target.value)} style={inStyle} />
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Monthly Savings')} ({cur})</label>
          <input type="number" value={monthly} onChange={e => setMonthly(e.target.value)} style={inStyle} />
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Annual Rate')} (%)</label>
          <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.1" style={inStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <button onClick={calculate} style={btnStyle}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result.months}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Months Needed')}</div>
            </div>
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result.completionDate}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Completion Date')}</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
            <div style={{ padding: 'var(--spacing-md)', background: '#ecfdf5', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#065f46' }}>{fmt(result.totalDeposit)}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Deposit')}</div>
            </div>
            <div style={{ padding: 'var(--spacing-md)', background: '#fef3c7', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#92400e' }}>{fmt(result.totalInterest)}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Interest Earned')}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}