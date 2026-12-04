'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function LoanAmortizationCalculator({ lang, toolSlug: _t }: Props) {
  const [amount, setAmount] = useState('100000');
  const [rate, setRate] = useState('6.5');
  const [tenure, setTenure] = useState('12');
  const [result, setResult] = useState<{ monthly: number; totalInterest: number; totalPayment: number; schedule: { month: number; payment: number; interest: number; principal: number; balance: number }[] } | null>(null);

  function calculate() {
    const P = parseFloat(amount);
    const annualRate = parseFloat(rate);
    const n = parseFloat(tenure);
    if (!P || !n) return;
    const r = annualRate / 12 / 100;
    let monthly: number;
    if (r === 0) monthly = P / n;
    else monthly = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    let balance = P;
    const schedule = [];
    for (let i = 1; i <= n; i++) {
      const interest = balance * r;
      let principal = monthly - interest;
      if (r === 0) principal = monthly;
      if (principal > balance) principal = balance;
      balance -= principal;
      schedule.push({ month: i, payment: monthly, interest, principal, balance: Math.max(0, balance) });
    }
    const totalPayment = monthly * n;
    const totalInterest = totalPayment - P;
    setResult({ monthly, totalInterest, totalPayment, schedule });
  }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const curr = getCurrencySymbol(lang);

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Loan Amortization Schedule')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Loan Amount')} ({curr})</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Annual Rate')} (%)</label>
          <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.1" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Tenure (Months)')}</label>
          <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--spacing-md)", textAlign: "center", marginBottom: "var(--spacing-md)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
            <div><div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-primary)" }}>{curr}{fmt(result.monthly)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Monthly')}</div></div>
            <div><div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-secondary)" }}>{curr}{fmt(result.totalInterest)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Total Interest')}</div></div>
            <div><div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-text)" }}>{curr}{fmt(result.totalPayment)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Total Payment')}</div></div>
          </div>
          <div style={{ maxHeight: "300px", overflowY: "auto", fontSize: "0.8rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr style={{ background: "var(--color-bg-tertiary)", position: "sticky", top: 0 }}><th style={{ padding: "var(--spacing-xs)", textAlign: "left" }}>#</th><th style={{ padding: "var(--spacing-xs)", textAlign: "right" }}>{_(lang, 'Payment')}</th><th style={{ padding: "var(--spacing-xs)", textAlign: "right" }}>{_(lang, 'Interest')}</th><th style={{ padding: "var(--spacing-xs)", textAlign: "right" }}>{_(lang, 'Principal')}</th><th style={{ padding: "var(--spacing-xs)", textAlign: "right" }}>{_(lang, 'Balance')}</th></tr></thead>
              <tbody>{result.schedule.map(row => (
                <tr key={row.month} style={{ borderTop: "1px solid var(--color-border)" }}>
                  <td style={{ padding: "var(--spacing-xs)" }}>{row.month}</td>
                  <td style={{ padding: "var(--spacing-xs)", textAlign: "right" }}>{curr}{fmt(row.payment)}</td>
                  <td style={{ padding: "var(--spacing-xs)", textAlign: "right" }}>{curr}{fmt(row.interest)}</td>
                  <td style={{ padding: "var(--spacing-xs)", textAlign: "right" }}>{curr}{fmt(row.principal)}</td>
                  <td style={{ padding: "var(--spacing-xs)", textAlign: "right" }}>{curr}{fmt(row.balance)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}