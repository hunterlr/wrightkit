'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function IdealWeightCalculator({ lang, toolSlug: _t }: Props) {
  const [gender, setGender] = useState('male');
  const [height, setHeight] = useState('170');
  const [age, setAge] = useState('30');
  const [result, setResult] = useState<{ devine: number; robinson: number; miller: number; hamwi: number; bmi: number } | null>(null);

  function calculate() {
    const h = parseFloat(height);
    const a = parseFloat(age);
    const hInInches = h / 2.54;
    const hInMeters = h / 100;
    const base50 = gender === 'male' ? 50 : 45.5;
    const base52 = gender === 'male' ? 52 : 49;
    const base56 = gender === 'male' ? 56 : 53;
    const base48 = gender === 'male' ? 48 : 45;
    const inchesOver5 = hInInches - 60;
    const devine = base50 + 2.3 * inchesOver5;
    const robinson = base52 + 1.9 * inchesOver5;
    const miller = base56 + 1.41 * inchesOver5;
    const hamwi = base48 + 2.7 * inchesOver5;
    const bmi = 22 * hInMeters * hInMeters;
    setResult({ devine, robinson, miller, hamwi, bmi });
  }

  const fmt = (n: number) => n.toFixed(1);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setGender('male')} style={{ flex: 1, padding: 'var(--spacing-sm)', background: gender === 'male' ? 'var(--color-primary)' : 'var(--color-bg-tertiary)', color: gender === 'male' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Male')}</button>
        <button onClick={() => setGender('female')} style={{ flex: 1, padding: 'var(--spacing-sm)', background: gender === 'female' ? 'var(--color-primary)' : 'var(--color-bg-tertiary)', color: gender === 'female' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Female')}</button>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Height (cm)')}</label>
          <input type="number" value={height} onChange={e => setHeight(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Age')}</label>
          <input type="number" value={age} onChange={e => setAge(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
            <div><div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-primary)' }}>{fmt(result.devine)} kg</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Devine Formula')}</div></div>
            <div><div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{fmt(result.robinson)} kg</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Robinson Formula')}</div></div>
            <div><div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-text)' }}>{fmt(result.miller)} kg</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Miller Formula')}</div></div>
            <div><div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-text)' }}>{fmt(result.hamwi)} kg</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Hamwi Formula')}</div></div>
          </div>
          <div style={{ marginTop: 'var(--spacing-sm)', textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
            {_(lang, 'BMI Reference Weight')}: <strong>{fmt(result.bmi)} kg</strong>
          </div>
        </div>
      )}
    </div>
  );
}
