'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function SalaryTaxCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const currency = getCurrencySymbol(lang);
  const [monthlySalary, setMonthlySalary] = useState('15000');
  const [socialInsurance, setSocialInsurance] = useState('2000');
  const [specialDeduction, setSpecialDeduction] = useState('1000');
  const [results, setResults] = useState<{
    taxAmount: number;
    afterTaxSalary: number;
  } | null>(null);

  function calculate() {
    const salary = parseFloat(monthlySalary) || 0;
    const social = parseFloat(socialInsurance) || 0;
    const special = parseFloat(specialDeduction) || 0;

    const taxableIncome = Math.max(0, salary - social - 5000 - special);

    let taxAmount: number;
    if (taxableIncome <= 3000) {
      taxAmount = taxableIncome * 0.03;
    } else if (taxableIncome <= 12000) {
      taxAmount = taxableIncome * 0.10 - 210;
    } else if (taxableIncome <= 25000) {
      taxAmount = taxableIncome * 0.20 - 1410;
    } else if (taxableIncome <= 35000) {
      taxAmount = taxableIncome * 0.25 - 2660;
    } else if (taxableIncome <= 55000) {
      taxAmount = taxableIncome * 0.30 - 4410;
    } else if (taxableIncome <= 80000) {
      taxAmount = taxableIncome * 0.35 - 7160;
    } else {
      taxAmount = taxableIncome * 0.45 - 15160;
    }

    taxAmount = Math.max(0, taxAmount);
    const afterTaxSalary = salary - social - taxAmount;

    setResults({
      taxAmount: Math.round(taxAmount * 100) / 100,
      afterTaxSalary: Math.round(afterTaxSalary * 100) / 100,
    });
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: 'var(--spacing-sm) var(--spacing-md)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--color-bg)',
    color: 'var(--color-text)',
    fontSize: '1rem',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: 'var(--spacing-xs)',
    color: 'var(--color-text-secondary)',
    fontSize: '0.875rem',
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Salary Tax Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={labelStyle}>{_(lang, 'Pre-tax Monthly Salary')} ({currency})</label>
          <input type="number" value={monthlySalary} onChange={e => setMonthlySalary(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Social Insurance')} ({currency})</label>
          <input type="number" value={socialInsurance} onChange={e => setSocialInsurance(e.target.value)} style={inputStyle} />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={labelStyle}>{_(lang, 'Special Deduction')} ({currency})</label>
          <input type="number" value={specialDeduction} onChange={e => setSpecialDeduction(e.target.value)} style={inputStyle} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate Tax')}</button>
      {results && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)', gridTemplateColumns: '1fr 1fr' }}>
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Tax Amount')}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-error)' }}>{currency}{results.taxAmount.toFixed(2)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'After-Tax Salary')}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-success)' }}>{currency}{results.afterTaxSalary.toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
