'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function TipCalculator({ lang, toolSlug: _t }: Props) {
  const [bill, setBill] = useState('50');
  const [tipPct, setTipPct] = useState('15');
  const [split, setSplit] = useState('2');
  const [result, setResult] = useState<{ tipAmt: number; total: number; perPerson: number } | null>(null);

  function calculate() {
    const b = parseFloat(bill);
    const t = parseFloat(tipPct);
    const s = parseFloat(split) || 1;
    if (!b) return;
    const tipAmt = b * (t / 100);
    const total = b + tipAmt;
    const perPerson = total / s;
    setResult({ tipAmt, total, perPerson });
  }

  const fmt = (n: number) => n.toLocaleString(lang === "zh" ? "zh-CN" : "en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const curr = getCurrencySymbol(lang);

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Tip Calculator')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Bill Amount')} ({curr})</label>
          <input type="number" value={bill} onChange={e => setBill(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Tip')} (%)</label>
          <input type="number" value={tipPct} onChange={e => setTipPct(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Split')}</label>
          <input type="number" value={split} onChange={e => setSplit(e.target.value)} min="1" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--spacing-md)", textAlign: "center" }}>
            <div><div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-primary)" }}>{curr}{fmt(result.tipAmt)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Tip')}</div></div>
            <div><div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-text)" }}>{curr}{fmt(result.total)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Total')}</div></div>
            <div><div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-secondary)" }}>{curr}{fmt(result.perPerson)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Per Person')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}