'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function DiscountCalculator({ lang, toolSlug: _t }: Props) {
  const [price, setPrice] = useState('100');
  const [discPct, setDiscPct] = useState('20');
  const [result, setResult] = useState<{ saved: number; finalPrice: number } | null>(null);

  function calculate() {
    const p = parseFloat(price);
    const d = parseFloat(discPct);
    if (!p) return;
    const saved = p * (d / 100);
    const finalPrice = p - saved;
    setResult({ saved, finalPrice });
  }

  const fmt = (n: number) => n.toLocaleString(lang === "zh" ? "zh-CN" : "en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const curr = getCurrencySymbol(lang);

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Discount Calculator')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Original Price')} ({curr})</label>
          <input type="number" value={price} onChange={e => setPrice(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Discount')} (%)</label>
          <input type="number" value={discPct} onChange={e => setDiscPct(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ gridColumn: "span 2" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--spacing-md)", textAlign: "center" }}>
            <div><div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-success, #22c55e)" }}>{curr}{fmt(result.saved)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'You Save')}</div></div>
            <div><div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-primary)" }}>{curr}{fmt(result.finalPrice)}</div><div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Final Price')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}