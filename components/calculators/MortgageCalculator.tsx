'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function MortgageCalculator({ lang, toolSlug: _t }: Props) {
  const [homePrice, setHomePrice] = useState('300000');
  const [downPayment, setDownPayment] = useState('20');
  const [rate, setRate] = useState('6.5');
  const [tenure, setTenure] = useState('30');
  const [result, setResult] = useState<{ monthly: number; totalInterest: number; totalPayment: number; downAmt: number } | null>(null);

  function calculate() {
    const p = parseFloat(homePrice);
    const dp = parseFloat(downPayment);
    const r = parseFloat(rate) / 12 / 100;
    const n = parseFloat(tenure) * 12;
    if (!p || !n) return;
    const downAmt = p * (dp / 100);
    const loanAmt = p - downAmt;
    let monthly: number;
    if (r === 0) monthly = loanAmt / n;
    else monthly = loanAmt * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    const totalPayment = monthly * n;
    const totalInterest = totalPayment - loanAmt;
    setResult({ monthly, totalInterest, totalPayment, downAmt });
  }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const curr = getCurrencySymbol(lang);

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Mortgage Calculator')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Home Price')} ({curr})</label>
          <input type="number" value={homePrice} onChange={e => setHomePrice(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Down Payment')} (%)</label>
          <input type="number" value={downPayment} onChange={e => setDownPayment(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Interest Rate')} (%)</label>
          <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.1" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Loan Term')} ({_(lang, 'Years')})</label>
          <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ gridColumn: "span 2" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--spacing-md)", textAlign: "center" }}>
            <div><div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-primary)" }}>{curr}{fmt(result.monthly)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Monthly Payment')}</div></div>
            <div><div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-secondary)" }}>{curr}{fmt(result.totalInterest)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Total Interest')}</div></div>
            <div><div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-text)" }}>{curr}{fmt(result.totalPayment)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Total Payment')}</div></div>
            <div><div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-text)" }}>{curr}{fmt(result.downAmt)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Down Payment')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}