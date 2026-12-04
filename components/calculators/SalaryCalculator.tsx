'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function SalaryCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [ctc, setCtc] = useState('1200000');
  const [basicPct, setBasicPct] = useState('40');
  const [hraPct, setHraPct] = useState('20');
  const [result, setResult] = useState<{ basic: number; hra: number; otherAllowances: number; monthlyGross: number; annualGross: number } | null>(null);

  function calculate() {
    const annualCtc = parseFloat(ctc);
    const basicPercent = parseFloat(basicPct) / 100;
    const hraPercent = parseFloat(hraPct) / 100;
    if (!annualCtc) return;
    const basic = annualCtc * basicPercent;
    const hra = annualCtc * hraPercent;
    const otherAllowances = annualCtc - basic - hra;
    setResult({
      basic,
      hra,
      otherAllowances,
      monthlyGross: annualCtc / 12,
      annualGross: annualCtc,
    });
  }

  function fmt(n: number) { return getCurrencySymbol(lang) + n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 }); }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Salary Calculator (Gross to Net)')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Gross Annual Salary')}</label>
          <input type="number" value={ctc} onChange={e => setCtc(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Base Salary %')}</label>
          <input type="number" value={basicPct} onChange={e => setBasicPct(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Deductions %')}</label>
          <input type="number" value={hraPct} onChange={e => setHraPct(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={calculate} style={{ width: '100%', padding: '10px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', fontWeight: 600, cursor: 'pointer' }}>
            {_(lang, 'Calculate')}
          </button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
          <h4 style={{ marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'Salary Breakdown')}</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)', fontSize: '0.9rem' }}>
            <span>{_(lang, 'Basic Salary')}: <strong>{fmt(result.basic)}</strong></span>
            <span>{_(lang, 'Deductions')}: <strong>{fmt(result.hra)}</strong></span>
            <span>{_(lang, 'Other Allowances')}: <strong>{fmt(result.otherAllowances)}</strong></span>
            <span>{_(lang, 'Monthly Gross')}: <strong>{fmt(result.monthlyGross)}</strong></span>
            <span>{_(lang, 'Annual Gross')}: <strong>{fmt(result.annualGross)}</strong></span>
          </div>
        </div>
      )}
    </div>
  );
}
