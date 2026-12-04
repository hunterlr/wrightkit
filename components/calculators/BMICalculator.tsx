'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function BMICalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [weight, setWeight] = useState('70');
  const [height, setHeight] = useState('175');
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [bmi, setBmi] = useState<number | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (!w || !h) return;
    let b: number;
    if (unit === 'metric') {
      b = w / ((h / 100) * (h / 100));
    } else {
      b = (w / (h * h)) * 703;
    }
    setBmi(Math.round(b * 100) / 100);
  }

  function getCategory(b: number): string {
    if (b < 18.5) return _(lang, 'Underweight');
    if (b < 25) return _(lang, 'Normal');
    if (b < 30) return _(lang, 'Overweight');
    return _(lang, 'Obese');
  }

  function getColor(b: number): string {
    if (b < 18.5) return 'var(--color-info)';
    if (b < 25) return 'var(--color-success)';
    if (b < 30) return 'var(--color-warning)';
    return 'var(--color-error)';
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>BMI {_(lang, 'Calculator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setUnit('metric')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', marginRight: 'var(--spacing-sm)', border: unit === 'metric' ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: unit === 'metric' ? 'var(--color-primary-light)' : 'var(--color-card-bg)', color: 'var(--color-text)', cursor: 'pointer' }}>{_(lang, 'Metric')}</button>
        <button onClick={() => setUnit('imperial')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', border: unit === 'imperial' ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: unit === 'imperial' ? 'var(--color-primary-light)' : 'var(--color-card-bg)', color: 'var(--color-text)', cursor: 'pointer' }}>{_(lang, 'Imperial')}</button>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Weight')} ({unit === 'metric' ? 'kg' : 'lbs'})</label>
          <input type="number" value={weight} onChange={e => setWeight(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Height')} ({unit === 'metric' ? 'cm' : 'inches'})</label>
          <input type="number" value={height} onChange={e => setHeight(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate BMI')}</button>
      {bmi !== null && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Your BMI')}</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: getColor(bmi) }}>{bmi}</div>
          <div style={{ fontSize: '1rem', fontWeight: 600, color: getColor(bmi) }}>{getCategory(bmi)}</div>
        </div>
      )}
    </div>
  );
}
