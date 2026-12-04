'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function TakeHomeSalaryCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [grossSalary, setGrossSalary] = useState('80000');
  const [taxRate, setTaxRate] = useState('20');
  const [pfRate, setPfRate] = useState('12');
  const [otherDeductions, setOtherDeductions] = useState('2000');
  const [result, setResult] = useState<{ taxAmt: number; pfAmt: number; totalDeductions: number; monthlyHome: number; annualHome: number } | null>(null);

  function calculate() {
    const gross = parseFloat(grossSalary);
    const tRate = parseFloat(taxRate) / 100;
    const pf = parseFloat(pfRate) / 100;
    const other = parseFloat(otherDeductions);
    if (!gross) return;
    const taxAmt = gross * tRate;
    const pfAmt = gross * pf;
    const totalDeductions = taxAmt + pfAmt + other;
    const monthlyHome = (gross - totalDeductions);
    setResult({ taxAmt, pfAmt, totalDeductions, monthlyHome, annualHome: gross - totalDeductions });
  }

  function fmt(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }
  const cur = getCurrencySymbol(lang);

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Take-Home Salary Calculator')}</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Gross Annual Salary')} ({cur})</label>
            <input type="number" value={grossSalary} onChange={e => setGrossSalary(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Income Tax Rate (%)')}</label>
            <input type="number" value={taxRate} onChange={e => setTaxRate(e.target.value)} step="0.5" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'PF Rate (%)')}</label>
            <input type="number" value={pfRate} onChange={e => setPfRate(e.target.value)} step="0.5" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Other Deductions')} ({cur})</label>
            <input type="number" value={otherDeductions} onChange={e => setOtherDeductions(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
        </div>
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(result.taxAmt)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Income Tax')}</div></div>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{cur}{fmt(result.pfAmt)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Provident Fund')}</div></div>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>{cur}{fmt(result.annualHome)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Annual Take-Home')}</div></div>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(result.annualHome / 12)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Monthly Take-Home')}</div></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}