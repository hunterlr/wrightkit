'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function SleepCalculator({ lang, toolSlug: _t }: Props) {
  const [wakeTime, setWakeTime] = useState('07:00');
  const [result, setResult] = useState<{ bedtime: string; cycles: number; totalHours: number } | null>(null);

  function calculate() {
    const [h, m] = wakeTime.split(':').map(Number);
    const wakeMinutes = h * 60 + m;
    // Recommend 5 cycles (90 min each) = 7.5 hours of sleep
    const sleepMinutes = 5 * 90 + 14; // 14 min to fall asleep
    let bedMinutes = wakeMinutes - sleepMinutes;
    if (bedMinutes < 0) bedMinutes += 24 * 60;
    const bedH = Math.floor(bedMinutes / 60) % 24;
    const bedM = bedMinutes % 60;
    const bedtime = String(bedH).padStart(2, '0') + ':' + String(bedM).padStart(2, '0');
    const cycles = 5;
    const totalHours = (cycles * 90) / 60;
    setResult({ bedtime, cycles, totalHours });
  }

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Sleep Cycle Calculator')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Wake-up Time')}</label>
          <input type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <button onClick={calculate} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Calculate Best Bedtime')}</button>
      </div>
      {result && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)", textAlign: "center" }}>
          <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Suggested Bedtime (5 full cycles)')}</div>
          <div style={{ fontSize: "2rem", fontWeight: 700 }}>{result.bedtime}</div>
          <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", marginTop: "var(--spacing-xs)" }}>
            {result.cycles} {_(lang, 'sleep cycles')} · {result.totalHours} {_(lang, 'hours of sleep')}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginTop: "var(--spacing-sm)" }}>
            {_(lang, 'Each sleep cycle is ~90 min. Waking at the end of a cycle helps you feel more refreshed.')}
          </div>
        </div>
      )}
    </div>
  );
}