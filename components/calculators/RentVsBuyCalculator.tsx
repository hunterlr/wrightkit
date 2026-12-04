'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function RentVsBuyCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [monthlyRent, setMonthlyRent] = useState('3000');
  const [housePrice, setHousePrice] = useState('1000000');
  const [loanRatio, setLoanRatio] = useState('70');
  const [loanYears, setLoanYears] = useState('30');
  const [annualRate, setAnnualRate] = useState('4.5');
  const [holdYears, setHoldYears] = useState('10');
  const [result, setResult] = useState<{
    totalRentCost: number;
    downPayment: number;
    loanAmount: number;
    monthlyPayment: number;
    totalRepayment: number;
    totalBuyCost: number;
    saving: number;
    conclusionZh: string;
    conclusionEn: string;
  } | null>(null);

  const currency = getCurrencySymbol(lang);

  function calculate() {
    const rent = parseFloat(monthlyRent);
    const price = parseFloat(housePrice);
    const ratio = parseFloat(loanRatio);
    const years = parseFloat(loanYears);
    const rate = parseFloat(annualRate);
    const hold = parseFloat(holdYears);

    if (!rent || !price || !ratio || !years || !rate || !hold) return;

    const totalRentCost = rent * hold * 12;
    const loanAmount = price * (ratio / 100);
    const downPayment = price - loanAmount;
    const monthlyRate = rate / 12 / 100;
    const months = years * 12;

    let monthlyPayment: number;
    if (monthlyRate === 0) {
      monthlyPayment = loanAmount / months;
    } else {
      monthlyPayment = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
    }

    const totalRepayment = monthlyPayment * months;
    const totalBuyCost = downPayment + totalRepayment;
    const saving = totalRentCost - totalBuyCost;

    const conclusionZh = saving > 0 ? '买房更划算' : saving === 0 ? '两者成本相同' : '租房更划算';
    const conclusionEn = saving > 0 ? 'Buying is more cost-effective' : saving === 0 ? 'Costs are equal' : 'Renting is more cost-effective';

    setResult({ totalRentCost, downPayment, loanAmount, monthlyPayment, totalRepayment, totalBuyCost, saving, conclusionZh, conclusionEn });
  }
  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Rent vs Buy Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Monthly Rent')} ({currency})</label>
          <input type="number" value={monthlyRent} onChange={e => setMonthlyRent(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'House Price')} ({currency})</label>
          <input type="number" value={housePrice} onChange={e => setHousePrice(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Loan Ratio')} (%)</label>
          <input type="number" value={loanRatio} onChange={e => setLoanRatio(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Loan Years')} ({_(lang, 'years')})</label>
          <input type="number" value={loanYears} onChange={e => setLoanYears(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Annual Rate')} (%)</label>
          <input type="number" value={annualRate} onChange={e => setAnnualRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Hold Years')} ({_(lang, 'years')})</label>
          <input type="number" value={holdYears} onChange={e => setHoldYears(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 'var(--spacing-sm)', color: 'var(--color-primary)' }}>
            {_(lang, result.conclusionEn)}
          </div>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Rent Cost')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.totalRentCost.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Down Payment')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.downPayment.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Loan Amount')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.loanAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Monthly Payment')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.monthlyPayment.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Repayment')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.totalRepayment.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Buy Cost')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.totalBuyCost.toFixed(2)}</span>
            </div>
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-sm)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{_(lang, 'Savings')}</span>
              <span style={{ fontWeight: 700, color: result.saving > 0 ? 'var(--color-success)' : 'var(--color-error)' }}>{currency}{result.saving.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}