'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function HeartRateZoneCalculator({ lang, toolSlug: _t }: Props) {
  const [age, setAge] = useState('30');
  const [result, setResult] = useState<{ max: number; zones: { name: string; min: number; max: number }[] } | null>(null);

  function calculate() {
    const a = parseFloat(age);
    const max = 220 - a;
    const zones = [
      { name:_(lang, 'Recovery'), min: Math.round(max * 0.5), max: Math.round(max * 0.6) },
      { name:_(lang, 'Fat Burn'), min: Math.round(max * 0.6), max: Math.round(max * 0.7) },
      { name:_(lang, 'Cardio'), min: Math.round(max * 0.7), max: Math.round(max * 0.8) },
      { name:_(lang, 'Anaerobic'), min: Math.round(max * 0.8), max: Math.round(max * 0.9) },
      { name:_(lang, 'Maximum'), min: Math.round(max * 0.9), max: max },
    ];
    setResult({ max, zones });
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Age')}</label>
          <input type="number" value={age} onChange={e => setAge(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)' }}>
          <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-md)' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result.max} bpm</span>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Max Heart Rate')}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
            {result.zones.map((z, i) => (
              <div key={i} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{z.name}</span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{z.min} - {z.max} bpm</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
