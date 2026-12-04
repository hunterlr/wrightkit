'use client';
import { _, getCurrencySymbol } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function LoanVsLeaseCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [vehiclePrice, setVehiclePrice] = useState('500000');
  const [downPayment, setDownPayment] = useState('100000');
  const [loanRate, setLoanRate] = useState('9');
  const [leaseRate, setLeaseRate] = useState('7');
  const [tenure, setTenure] = useState('60');
  const [residualValue, setResidualValue] = useState('200000');
  const [result, setResult] = useState<{ loanTotalCost: number; leaseTotalCost: number; loanEmi: number; leaseEmi: number; recommendation: string } | null>(null);

  function calculate() {
    const price = parseFloat(vehiclePrice);
    const down = parseFloat(downPayment) || 0;
    const rLoan = parseFloat(loanRate) / 12 / 100;
    const rLease = parseFloat(leaseRate) / 12 / 100;
    const n = parseFloat(tenure);
    const residual = parseFloat(residualValue) || 0;
    if (!price || !n) return;
    const loanPrincipal = price - down;
    let loanEmi: number;
    if (rLoan === 0) { loanEmi = loanPrincipal / n; } else { loanEmi = loanPrincipal * rLoan * Math.pow(1 + rLoan, n) / (Math.pow(1 + rLoan, n) - 1); }
    const loanTotalCost = down + loanEmi * n - residual;
    const leaseBase = price - residual;
    let leaseEmi: number;
    if (rLease === 0) { leaseEmi = leaseBase / n; } else { leaseEmi = leaseBase * rLease * Math.pow(1 + rLease, n) / (Math.pow(1 + rLease, n) - 1); }
    const leaseTotalCost = leaseEmi * n;
    const recommendation = loanTotalCost < leaseTotalCost ? (_(lang, 'Loan is better')) : (_(lang, 'Lease is better'));
    setResult({ loanTotalCost, leaseTotalCost, loanEmi, leaseEmi, recommendation });
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 }); }
  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Loan vs Lease Calculator') }</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Vehicle Price') } ({getCurrencySymbol(lang)})</label>
            <input type="number" value={vehiclePrice} onChange={e => setVehiclePrice(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Down Payment') } ({getCurrencySymbol(lang)})</label>
            <input type="number" value={downPayment} onChange={e => setDownPayment(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Loan Rate') } (%)</label>
            <input type="number" value={loanRate} onChange={e => setLoanRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Lease Rate') } (%)</label>
            <input type="number" value={leaseRate} onChange={e => setLeaseRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Tenure (Months)') }</label>
            <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Residual Value') } ({getCurrencySymbol(lang)})</label>
            <input type="number" value={residualValue} onChange={e => setResidualValue(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Calculate') }</button>
          </div>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-sm)' }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result.recommendation}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{format(result.loanTotalCost)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Total Loan Cost') }</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.leaseTotalCost)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Total Lease Cost') }</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
