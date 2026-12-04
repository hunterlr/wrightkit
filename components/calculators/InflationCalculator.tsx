'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function InflationCalculator({ lang, toolSlug: _t }: Props) {
  const [amount, setAmount] = useState('10000');
  const [years, setYears] = useState('20');
  const [rate, setRate] = useState('3');
  const [result, setResult] = useState<{ futureValue: number; todayValue: number; inflated: number } | null>(null);

  function calculate() {
    const a = parseFloat(amount) || 0;
    const y = parseFloat(years) || 0;
    const r = parseFloat(rate) / 100;
    const futureValue = a * Math.pow(1 + r, y);
    const todayValue = r > 0 ? a / Math.pow(1 + r, y) : a;
    setResult({ futureValue, todayValue, inflated: futureValue - a });
  }

  const fmt = (n: number) => getCurrencySymbol(lang) + n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 });

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Inflation Calculator')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Current Amount')}</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Number of Years')}</label>
          <input type="number" value={years} onChange={e => setYears(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ gridColumn: "span 2" }}>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Annual Inflation Rate (%)')}</label>
          <input type="number" value={rate} onChange={e => setRate(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ gridColumn: "span 2" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate Inflation Impact')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--spacing-md)", textAlign: "center" }}>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Future Equivalent Cost')}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-error)" }}>{fmt(result.futureValue)}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Same goods cost in future')}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Present Value of Future')}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-success)" }}>{fmt(result.todayValue)}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Equivalent buying power today')}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}