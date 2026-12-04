'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function IncomeTaxEstimator({ lang, toolSlug: _toolSlug }: Props) {
  const currency = getCurrencySymbol(lang);
  const [annualIncome, setAnnualIncome] = useState('200000');
  const [taxFreeAmount, setTaxFreeAmount] = useState('60000');
  const [socialInsurance, setSocialInsurance] = useState('20000');
  const [specialDeduction, setSpecialDeduction] = useState('24000');
  const [otherDeduction, setOtherDeduction] = useState('0');
  const [results, setResults] = useState<{
    taxableIncome: number;
    taxAmount: number;
    afterTaxIncome: number;
    effectiveRate: number;
  } | null>(null);

  function calculate() {
    const income = parseFloat(annualIncome) || 0;
    const taxFree = parseFloat(taxFreeAmount) || 0;
    const social = parseFloat(socialInsurance) || 0;
    const special = parseFloat(specialDeduction) || 0;
    const other = parseFloat(otherDeduction) || 0;

    const taxableIncome = Math.max(0, income - taxFree - social - special - other);

    let taxAmount: number;
    if (taxableIncome <= 36000) {
      taxAmount = taxableIncome * 0.03;
    } else if (taxableIncome <= 144000) {
      taxAmount = taxableIncome * 0.10 - 2520;
    } else if (taxableIncome <= 300000) {
      taxAmount = taxableIncome * 0.20 - 16920;
    } else if (taxableIncome <= 420000) {
      taxAmount = taxableIncome * 0.25 - 31920;
    } else if (taxableIncome <= 660000) {
      taxAmount = taxableIncome * 0.30 - 52920;
    } else if (taxableIncome <= 960000) {
      taxAmount = taxableIncome * 0.35 - 85920;
    } else {
      taxAmount = taxableIncome * 0.45 - 181920;
    }

    taxAmount = Math.max(0, taxAmount);
    const afterTaxIncome = income - social - taxAmount;
    const effectiveRate = income > 0 ? (taxAmount / income) * 100 : 0;

    setResults({
      taxableIncome: Math.round(taxableIncome * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      afterTaxIncome: Math.round(afterTaxIncome * 100) / 100,
      effectiveRate: Math.round(effectiveRate * 100) / 100,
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
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Income Tax Estimator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={labelStyle}>{_(lang, 'Annual Income')} ({currency})</label>
          <input type="number" value={annualIncome} onChange={e => setAnnualIncome(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Tax-Free Amount')} ({currency})</label>
          <input type="number" value={taxFreeAmount} onChange={e => setTaxFreeAmount(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Social Insurance')} ({currency})</label>
          <input type="number" value={socialInsurance} onChange={e => setSocialInsurance(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Special Deduction')} ({currency})</label>
          <input type="number" value={specialDeduction} onChange={e => setSpecialDeduction(e.target.value)} style={inputStyle} />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={labelStyle}>{_(lang, 'Other Deduction')} ({currency})</label>
          <input type="number" value={otherDeduction} onChange={e => setOtherDeduction(e.target.value)} style={inputStyle} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate Tax')}</button>
      {results && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)', gridTemplateColumns: '1fr 1fr' }}>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Taxable Income')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{currency}{results.taxableIncome.toFixed(2)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Tax Amount')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-error)' }}>{currency}{results.taxAmount.toFixed(2)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'After-Tax Income')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-success)' }}>{currency}{results.afterTaxIncome.toFixed(2)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Effective Rate')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-warning)' }}>{results.effectiveRate.toFixed(2)}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
