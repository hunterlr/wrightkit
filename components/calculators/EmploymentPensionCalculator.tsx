'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function EmploymentPensionCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [startSalary, setStartSalary] = useState('8000');
  const [growthRate, setGrowthRate] = useState('3');
  const [workYears, setWorkYears] = useState('30');
  const [interestRate, setInterestRate] = useState('3');
  const [result, setResult] = useState<{
    personalAccount: number;
    pooledAccount: number;
    monthlyPension: number;
    totalContribution: number;
  } | null>(null);

  const currency = getCurrencySymbol(lang);

  function calculate() {
    const salary = parseFloat(startSalary);
    const g = parseFloat(growthRate) / 100;
    const years = parseFloat(workYears);
    const r = parseFloat(interestRate) / 100;

    if (!salary || !years || salary <= 0 || years <= 0) return;

    let personalAccount = 0;
    let currentSalary = salary;

    for (let i = 0; i < years; i++) {
      const yearlyContribution = currentSalary * 0.08 * 12;
      const remainingYears = years - i;
      personalAccount += yearlyContribution * Math.pow(1 + r, remainingYears);
      currentSalary = currentSalary * (1 + g);
    }

    const avgSalary = salary * (Math.pow(1 + g, years) - 1) / (g * years) || salary;
    const pooledAccount = avgSalary * 0.16 * 12 * years;
    const monthlyPension = personalAccount / 139;
    const totalContribution = salary * 0.08 * 12 * years;

    setResult({ personalAccount, pooledAccount, monthlyPension, totalContribution });
  }
  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Employment Pension Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Starting Monthly Salary')} ({currency})</label>
          <input type="number" value={startSalary} onChange={e => setStartSalary(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Annual Growth Rate')} (%)</label>
          <input type="number" value={growthRate} onChange={e => setGrowthRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Contribution Years')} ({_(lang, 'years')})</label>
          <input type="number" value={workYears} onChange={e => setWorkYears(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Interest Rate')} (%)</label>
          <input type="number" value={interestRate} onChange={e => setInterestRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Personal Account Total')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.personalAccount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Pooled Account Total')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.pooledAccount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Contribution')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.totalContribution.toFixed(2)}</span>
            </div>
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-sm)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{_(lang, 'Est. Monthly Pension')}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>{currency}{result.monthlyPension.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}