'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function BMRCalculator({ lang, toolSlug: _t }: Props) {
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [weight, setWeight] = useState('70');
  const [height, setHeight] = useState('175');
  const [age, setAge] = useState('30');
  const [result, setResult] = useState<{ bmr: number; sedentary: number; moderate: number; active: number } | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    const a = parseFloat(age);
    if (!w || !h || !a) return;
    let bmr: number;
    if (gender === 'male') {
      bmr = 88.362 + (13.397 * w) + (4.799 * h) - (5.677 * a);
    } else {
      bmr = 447.593 + (9.247 * w) + (3.098 * h) - (4.330 * a);
    }
    setResult({
      bmr: Math.round(bmr),
      sedentary: Math.round(bmr * 1.2),
      moderate: Math.round(bmr * 1.55),
      active: Math.round(bmr * 1.725),
    });
  }

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'BMR Calculator')}</h3>
      <div style={{ marginBottom: "var(--spacing-md)" }}>
        <button onClick={() => setGender('male')} style={{ padding: "var(--spacing-xs) var(--spacing-md)", marginRight: "var(--spacing-sm)", border: gender === 'male' ? "2px solid var(--color-primary)" : "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: gender === 'male' ? "var(--color-primary-light)" : "var(--color-card-bg)", color: "var(--color-text)", cursor: "pointer" }}>{_(lang, 'Male')}</button>
        <button onClick={() => setGender('female')} style={{ padding: "var(--spacing-xs) var(--spacing-md)", border: gender === 'female' ? "2px solid var(--color-primary)" : "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: gender === 'female' ? "var(--color-primary-light)" : "var(--color-card-bg)", color: "var(--color-text)", cursor: "pointer" }}>{_(lang, 'Female')}</button>
      </div>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Weight (kg)')}</label>
          <input type="number" value={weight} onChange={e => setWeight(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Height (cm)')}</label>
          <input type="number" value={height} onChange={e => setHeight(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Age')}</label>
          <input type="number" value={age} onChange={e => setAge(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate BMR')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
          <div style={{ textAlign: "center", marginBottom: "var(--spacing-md)" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Your BMR')}</div>
            <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--color-success)" }}>{result.bmr} {_(lang, 'kcal/day')}</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--spacing-sm)", textAlign: "center", fontSize: "0.85rem" }}>
            <div>
              <div style={{ fontWeight: 600 }}>{_(lang, 'Sedentary')}</div>
              <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{result.sedentary}</div>
              <div style={{ fontSize: "0.7rem", color: "var(--color-text-secondary)" }}>{_(lang, 'kcal/day')}</div>
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>{_(lang, 'Moderate')}</div>
              <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{result.moderate}</div>
              <div style={{ fontSize: "0.7rem", color: "var(--color-text-secondary)" }}>{_(lang, 'kcal/day')}</div>
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>{_(lang, 'Very Active')}</div>
              <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{result.active}</div>
              <div style={{ fontSize: "0.7rem", color: "var(--color-text-secondary)" }}>{_(lang, 'kcal/day')}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}