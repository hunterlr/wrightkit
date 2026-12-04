'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

const DEFAULT_RETIRE_AGE = 60;
const DEFAULT_PERSONAL_RATE = 8;
const DEFAULT_COMPANY_RATE = 20;
const DEFAULT_RETURN_RATE = 5;
const PENSION_YEARS = 20;
const MONTHS_PER_YEAR = 12;

export default function PensionFundCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [currentAge, setCurrentAge] = useState('30');
  const [retireAge, setRetireAge] = useState(String(DEFAULT_RETIRE_AGE));
  const [monthlySalary, setMonthlySalary] = useState('10000');
  const [personalRate, setPersonalRate] = useState(String(DEFAULT_PERSONAL_RATE));
  const [companyRate, setCompanyRate] = useState(String(DEFAULT_COMPANY_RATE));
  const [returnRate, setReturnRate] = useState(String(DEFAULT_RETURN_RATE));
  const [result, setResult] = useState<{
    contributionYears: number;
    monthlyTotal: number;
    futureValue: number;
    monthlyPension: number;
  } | null>(null);

  function calculate() {
    const age = parseFloat(currentAge);
    const retire = parseFloat(retireAge);
    const salary = parseFloat(monthlySalary);
    const pr = parseFloat(personalRate);
    const cr = parseFloat(companyRate);
    const rr = parseFloat(returnRate);
    if (!age || !retire || !salary) return;

    const contributionYears = Math.max(0, retire - age);
    const personalMonthly = salary * (pr / 100);
    const companyMonthly = salary * (cr / 100);
    const monthlyTotal = personalMonthly + companyMonthly;
    const n = contributionYears * MONTHS_PER_YEAR;
    const r = rr / 100 / MONTHS_PER_YEAR;

    let futureValue: number;
    if (r === 0) {
      futureValue = monthlyTotal * n;
    } else {
      futureValue = monthlyTotal * (Math.pow(1 + r, n) - 1) / r;
    }

    const monthlyPension = contributionYears > 0 ? futureValue / (PENSION_YEARS * MONTHS_PER_YEAR) : 0;

    setResult({ contributionYears, monthlyTotal, futureValue, monthlyPension });
  }

  function format(n: number) {
    return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  }

  const currency = getCurrencySymbol(lang);
  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Pension Fund Calculator') }</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Current Age') }</label>
          <input type="number" value={currentAge} onChange={e => setCurrentAge(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Retire Age') }</label>
          <input type="number" value={retireAge} onChange={e => setRetireAge(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Monthly Salary') } ({currency})</label>
          <input type="number" value={monthlySalary} onChange={e => setMonthlySalary(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Personal Rate') } (%)</label>
          <input type="number" value={personalRate} onChange={e => setPersonalRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Company Rate') } (%)</label>
          <input type="number" value={companyRate} onChange={e => setCompanyRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Annual Return') } (%)</label>
          <input type="number" value={returnRate} onChange={e => setReturnRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Calculate') }</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Contribution Years') }</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result.contributionYears} <span style={{ fontSize: '0.875rem', fontWeight: 400, color: 'var(--color-text-secondary)' }}>{ _(lang, 'years') }</span></div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Monthly Total') } ({currency})</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-info)' }}>{currency}{format(result.monthlyTotal)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Retirement Fund') } ({currency})</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-success)' }}>{currency}{format(result.futureValue)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Monthly Pension') } ({currency})</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-warning)' }}>{currency}{format(result.monthlyPension)}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, `over ${PENSION_YEARS} years`)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
