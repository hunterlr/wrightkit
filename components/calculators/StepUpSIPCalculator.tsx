'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function StepUpSIPCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [monthlyInvestment, setMonthlyInvestment] = useState('10000');
  const [stepUpPercent, setStepUpPercent] = useState('10');
  const [rate, setRate] = useState('12');
  const [years, setYears] = useState('10');
  const [result, setResult] = useState<{ totalInvested: number; maturityValue: number; wealthGained: number } | null>(null);

  function calculate() {
    const P = parseFloat(monthlyInvestment);
    const stepUp = parseFloat(stepUpPercent) / 100;
    const annualRate = parseFloat(rate) / 100;
    const t = parseFloat(years);
    if (!P || !t) return;
    const monthlyRate = annualRate / 12;
    let totalInvested = 0;
    let balance = 0;
    let currentMonthly = P;
    for (let month = 1; month <= t * 12; month++) {
      if (month > 1 && (month - 1) % 12 === 0) {
        currentMonthly = currentMonthly * (1 + stepUp);
      }
      balance = balance * (1 + monthlyRate) + currentMonthly;
      totalInvested += currentMonthly;
    }
    const wealthGained = balance - totalInvested;
    setResult({ totalInvested, maturityValue: balance, wealthGained });
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 }); }
  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Step-Up SIP Calculator') }</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Initial Monthly Investment') } ({getCurrencySymbol(lang)})</label>
            <input type="number" value={monthlyInvestment} onChange={e => setMonthlyInvestment(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Annual Step-Up') } (%)</label>
            <input type="number" value={stepUpPercent} onChange={e => setStepUpPercent(e.target.value)} step="1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Expected Annual Return') } (%)</label>
            <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.5" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Investment Period (Years)') }</label>
            <input type="number" value={years} onChange={e => setYears(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Calculate') }</button>
          </div>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{getCurrencySymbol(lang)}{format(result.totalInvested)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Total Invested') }</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{format(result.maturityValue)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Maturity Value') }</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.wealthGained)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Wealth Gained') }</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
