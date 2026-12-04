'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

const SOCIAL_AVG_SALARY = 10000;
const CAP_MULTIPLIER = 3;

export default function SeverancePayCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [years, setYears] = useState('5');
  const [lastSalary, setLastSalary] = useState('15000');
  const [compFactor, setCompFactor] = useState('1');
  const [result, setResult] = useState<{
    compensationYears: number;
    compensationMonths: number;
    monthlyBase: number;
     totalSeverance: number;
  } | null>(null);

  function calculate() {
    const y = parseFloat(years);
    const salary = parseFloat(lastSalary);
    const factor = parseFloat(compFactor);
    if (!y || !salary) return;

    let compensationYears: number;
    const fullYears = Math.floor(y);
    const remainingMonths = (y - fullYears) * 12;

    if (remainingMonths >= 6) {
      compensationYears = (fullYears + 1) * factor;
    } else if (remainingMonths > 0) {
      compensationYears = (fullYears + 0.5) * factor;
    } else {
      compensationYears = fullYears * factor;
    }

    const cappedSalary = Math.min(salary, SOCIAL_AVG_SALARY * CAP_MULTIPLIER);
    const totalSeverance = cappedSalary * compensationYears;

    setResult({ compensationYears, compensationMonths: compensationYears * 12, monthlyBase: cappedSalary, totalSeverance });
  }

  function format(n: number) {
    return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  }

  const currency = getCurrencySymbol(lang);
  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Severance Pay Calculator') }</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Years of Service') }</label>
          <input type="number" value={years} onChange={e => setYears(e.target.value)} step="0.5" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Last Monthly Salary') } ({currency})</label>
          <input type="number" value={lastSalary} onChange={e => setLastSalary(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Compensation Factor (N)') }</label>
          <input type="number" value={compFactor} onChange={e => setCompFactor(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <div style={{ marginTop: 'var(--spacing-md)', padding: 'var(--spacing-sm)', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
        {_(lang, `Social avg salary: ${currency}${format(SOCIAL_AVG_SALARY)}/month, cap: ${currency}${format(SOCIAL_AVG_SALARY * CAP_MULTIPLIER)}/month`)}
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Calculate') }</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr' }}>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Compensation Months') }</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{format(result.compensationMonths)} <span style={{ fontSize: '0.875rem', fontWeight: 400, color: 'var(--color-text-secondary)' }}>{ _(lang, 'months') }</span></div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Capped Monthly Base') } ({currency})</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: result.monthlyBase < (SOCIAL_AVG_SALARY * CAP_MULTIPLIER) ? 'var(--color-success)' : 'var(--color-warning)' }}>{currency}{format(result.monthlyBase)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Total Severance') } ({currency})</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{currency}{format(result.totalSeverance)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
