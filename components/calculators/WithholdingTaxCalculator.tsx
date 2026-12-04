'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function WithholdingTaxCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [monthlySalary, setMonthlySalary] = useState('15000');
  const [socialInsurance, setSocialInsurance] = useState('2000');
  const [specialDeduction, setSpecialDeduction] = useState('2000');
  const [accumulatedMonths, setAccumulatedMonths] = useState('1');
  const [prePaidTax, setPrePaidTax] = useState('0');
  const [result, setResult] = useState<{
    taxableIncome: number;
    taxRate: number;
    quickDeduction: number;
    accumulatedTax: number;
    monthlyTax: number;
    afterTaxSalary: number;
  } | null>(null);

  function getTaxBracket(income: number): { rate: number; quickDeduction: number } {
    if (income <= 3000) return { rate: 0.03, quickDeduction: 0 };
    if (income <= 12000) return { rate: 0.10, quickDeduction: 210 };
    if (income <= 25000) return { rate: 0.20, quickDeduction: 1410 };
    if (income <= 35000) return { rate: 0.25, quickDeduction: 2660 };
    if (income <= 55000) return { rate: 0.30, quickDeduction: 4410 };
    if (income <= 80000) return { rate: 0.35, quickDeduction: 7160 };
    return { rate: 0.45, quickDeduction: 15160 };
  }

  const currency = getCurrencySymbol(lang);

  function calculate() {
    const salary = parseFloat(monthlySalary);
    const insurance = parseFloat(socialInsurance);
    const deduction = parseFloat(specialDeduction);
    const months = parseFloat(accumulatedMonths);
    const prePaid = parseFloat(prePaidTax);

    if (!salary || salary <= 0) return;
    const m = months || 1;
    const ins = insurance || 0;
    const ded = deduction || 0;
    const pre = prePaid || 0;

    const monthlyTaxable = salary - ins - 5000 - ded;
    const accumulatedTaxable = monthlyTaxable * m;

    const bracket = getTaxBracket(accumulatedTaxable);
    const accumulatedTax = accumulatedTaxable * bracket.rate - bracket.quickDeduction;
    const monthlyTax = Math.max(0, accumulatedTax - pre);
    const afterTaxSalary = salary - ins - monthlyTax;

    setResult({
      taxableIncome: accumulatedTaxable,
      taxRate: bracket.rate,
      quickDeduction: bracket.quickDeduction,
      accumulatedTax,
      monthlyTax,
      afterTaxSalary
    });
  }
  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Withholding Tax Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Monthly Salary')} ({currency})</label>
          <input type="number" value={monthlySalary} onChange={e => setMonthlySalary(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Social Insurance')} ({currency})</label>
          <input type="number" value={socialInsurance} onChange={e => setSocialInsurance(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Special Deduction')} ({currency})</label>
          <input type="number" value={specialDeduction} onChange={e => setSpecialDeduction(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Accumulated Months')}</label>
          <input type="number" value={accumulatedMonths} onChange={e => setAccumulatedMonths(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Pre-paid Tax')} ({currency})</label>
          <input type="number" value={prePaidTax} onChange={e => setPrePaidTax(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Accumulated Taxable Income')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.taxableIncome.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Tax Rate')}</span>
              <span style={{ fontWeight: 600 }}>{(result.taxRate * 100).toFixed(0)}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Quick Deduction')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.quickDeduction.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Accumulated Tax')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.accumulatedTax.toFixed(2)}</span>
            </div>
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-sm)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{_(lang, 'Monthly Tax Due')}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{currency}{result.monthlyTax.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{_(lang, 'After-tax Salary')}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>{currency}{result.afterTaxSalary.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}