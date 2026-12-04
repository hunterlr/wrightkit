'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function RetirementCalculator({ lang, toolSlug: _t }: Props) {
  const [currentAge, setCurrentAge] = useState('30');
  const [retireAge, setRetireAge] = useState('60');
  const [currentSavings, setCurrentSavings] = useState('50000');
  const [monthlyContribution, setMonthlyContribution] = useState('2000');
  const [annualReturn, setAnnualReturn] = useState('7');
  const [result, setResult] = useState<{ futureValue: number; totalContributions: number; totalInterest: number; years: number } | null>(null);

  function calculate() {
    const age = parseFloat(currentAge);
    const rAge = parseFloat(retireAge);
    const savings = parseFloat(currentSavings) || 0;
    const monthly = parseFloat(monthlyContribution) || 0;
    const rate = parseFloat(annualReturn) / 100;
    if (rAge <= age) return;
    const years = rAge - age;
    const monthlyRate = rate / 12;
    const months = years * 12;
    const fvCurrent = savings * Math.pow(1 + rate, years);
    const fvMonthly = monthlyRate > 0
      ? monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)
      : monthly * months;
    const futureValue = fvCurrent + fvMonthly;
    const totalContributions = savings + monthly * months;
    const totalInterest = futureValue - totalContributions;
    setResult({ futureValue, totalContributions, totalInterest, years });
  }

  const fmt = (n: number) => getCurrencySymbol(lang) + n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 });

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Retirement Savings Calculator')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Current Age')}</label>
          <input type="number" value={currentAge} onChange={e => setCurrentAge(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Retirement Age')}</label>
          <input type="number" value={retireAge} onChange={e => setRetireAge(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Current Savings')}</label>
          <input type="number" value={currentSavings} onChange={e => setCurrentSavings(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Monthly Contribution')}</label>
          <input type="number" value={monthlyContribution} onChange={e => setMonthlyContribution(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ gridColumn: "span 2" }}>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Expected Annual Return (%)')}</label>
          <input type="number" value={annualReturn} onChange={e => setAnnualReturn(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ gridColumn: "span 2" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate Retirement Savings')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--spacing-md)", textAlign: "center" }}>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Total at Retirement')}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-success)" }}>{fmt(result.futureValue)}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Total Contributions')}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{fmt(result.totalContributions)}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Interest Earned')}</div>
              <div style={{ fontSize: "1.2rem", fontWeight: 600, color: "var(--color-success)" }}>{fmt(result.totalInterest)}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Years to Invest')}</div>
              <div style={{ fontSize: "1.2rem", fontWeight: 600 }}>{result.years} {_(lang, 'years')}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}