'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function PercentageCalculator({ lang, toolSlug: _t }: Props) {
  const [mode, setMode] = useState('pctOf');
  const [val1, setVal1] = useState('20');
  const [val2, setVal2] = useState('100');
  const [result, setResult] = useState<string | null>(null);

  function calculate() {
    const a = parseFloat(val1);
    const b = parseFloat(val2);
    if (mode === 'pctOf') {
      if (!b) return;
      const p = (a / b) * 100;
      setResult(`${a} is ${p.toFixed(2)}% of ${b}`);
    } else if (mode === 'pctOff') {
      if (!b) return;
      const p = (a / 100) * b;
      setResult(`${a}% of ${b} = ${p.toFixed(2)}`);
    } else if (mode === 'change') {
      if (!b) return;
      const p = ((a - b) / b) * 100;
      const sign = p >= 0 ? "+" : "";
      setResult(`Change from ${b} to ${a}: ${sign}${p.toFixed(2)}%`);
    }
  }

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Percentage Calculator')}</h3>
      <div style={{ marginBottom: "var(--spacing-md)" }}>
        <select value={mode} onChange={e => setMode(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "0.9rem" }}>
          <option value="pctOf">{_(lang, 'A is what % of B')}</option>
          <option value="pctOff">{_(lang, 'What is A% of B')}</option>
          <option value="change">{_(lang, '% change from A to B')}</option>
        </select>
      </div>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{mode === "change" ? (_(lang, 'New Value')) : "A"}</label>
          <input type="number" value={val1} onChange={e => setVal1(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>B</label>
          <input type="number" value={val2} onChange={e => setVal2(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ gridColumn: "span 2" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)", textAlign: "center" }}>
          <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-primary)" }}>{result}</div>
        </div>
      )}
    </div>
  );
}
