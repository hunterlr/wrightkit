'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function ROICalculator({ lang, toolSlug: _t }: Props) {
  const [gain, setGain] = useState('15000');
  const [cost, setCost] = useState('100000');
  const [result, setResult] = useState<{ roi: number; net: number } | null>(null);

  function calculate() {
    const g = parseFloat(gain);
    const c = parseFloat(cost);
    if (!c) return;
    const net = g - c;
    const roi = (net / c) * 100;
    setResult({ roi, net });
  }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2 });

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'ROI Calculator')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Final Value (return)')}</label>
          <input type="number" value={gain} onChange={e => setGain(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Cost of Investment')}</label>
          <input type="number" value={cost} onChange={e => setCost(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ gridColumn: "span 2" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate ROI')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "var(--spacing-md)", textAlign: "center" }}>
            <div>
              <div style={{ fontSize: "2rem", fontWeight: 700, color: result.roi >= 0 ? "var(--color-success, #22c55e)" : "var(--color-error, #ef4444)" }}>{result.roi >= 0 ? "+" : ""}{fmt(result.roi)}%</div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>ROI</div>
            </div>
            <div>
              <div style={{ fontSize: "2rem", fontWeight: 700, color: result.net >= 0 ? "var(--color-success, #22c55e)" : "var(--color-error, #ef4444)" }}>{result.net >= 0 ? "+" : ""}{fmt(result.net)}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Net Return')}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}