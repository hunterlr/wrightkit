'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function PercentageChangeCalculator({ lang, toolSlug: _t }: Props) {
  const [oldVal, setOldVal] = useState('100');
  const [newVal, setNewVal] = useState('150');
  const [result, setResult] = useState<{ change: number; direction: string; ratio: number } | null>(null);

  function calculate() {
    const oldV = parseFloat(oldVal);
    const newV = parseFloat(newVal);
    if (!oldV) return;
    const change = ((newV - oldV) / Math.abs(oldV)) * 100;
    const direction = change > 0 ? 'increase' : change < 0 ? 'decrease' : 'no change';
    const ratio = newV / oldV;
    setResult({ change, direction, ratio });
  }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2 });

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Percentage Change Calculator')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Original Value')}</label>
          <input type="number" value={oldVal} onChange={e => setOldVal(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'New Value')}</label>
          <input type="number" value={newVal} onChange={e => setNewVal(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ gridColumn: "span 2" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate Change')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)", textAlign: "center" }}>
          <div style={{ fontSize: "2rem", fontWeight: 700, color: result.change >= 0 ? "var(--color-success)" : "var(--color-error)" }}>
            {result.change >= 0 ? '+' : ''}{fmt(result.change)}%
          </div>
          <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", marginTop: "var(--spacing-xs)" }}>
            {result.direction === 'increase' ? (_(lang, 'Increase')) : result.direction === 'decrease' ? (_(lang, 'Decrease')) : (_(lang, 'No Change'))}
            {' · '}({_(lang, 'Ratio')}: {fmt(result.ratio)}x)
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginTop: "var(--spacing-sm)" }}>
            {_(lang, 'Difference')}
          </div>
        </div>
      )}
    </div>
  );
}