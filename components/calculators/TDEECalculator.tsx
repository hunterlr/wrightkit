'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function TDEECalculator({ lang, toolSlug: _t }: Props) {
  const [gender, setGender] = useState('male');
  const [weight, setWeight] = useState('70');
  const [height, setHeight] = useState('175');
  const [age, setAge] = useState('30');
  const [activity, setActivity] = useState('1.55');
  const [result, setResult] = useState<{ bmr: number; tdee: number; macros: { protein: number; carbs: number; fat: number } } | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    const a = parseFloat(age);
    const act = parseFloat(activity);
    const bmr = gender === 'male' ? 10 * w + 6.25 * h - 5 * a + 5 : 10 * w + 6.25 * h - 5 * a - 161;
    const tdee = bmr * act;
    setResult({
      bmr, tdee,
      macros: {
        protein: Math.round(tdee * 0.3 / 4),
        carbs: Math.round(tdee * 0.5 / 4),
        fat: Math.round(tdee * 0.2 / 9),
      }
    });
  }

  const fmt = (n: number) => Math.round(n).toLocaleString();

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setGender('male')} style={{ flex: 1, padding: 'var(--spacing-sm)', background: gender === 'male' ? 'var(--color-primary)' : 'var(--color-bg-tertiary)', color: gender === 'male' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Male')}</button>
        <button onClick={() => setGender('female')} style={{ flex: 1, padding: 'var(--spacing-sm)', background: gender === 'female' ? 'var(--color-primary)' : 'var(--color-bg-tertiary)', color: gender === 'female' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Female')}</button>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Weight (kg)')}</label><input type="number" value={weight} onChange={e => setWeight(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} /></div>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Height (cm)')}</label><input type="number" value={height} onChange={e => setHeight(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} /></div>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Age')}</label><input type="number" value={age} onChange={e => setAge(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} /></div>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Activity Level')}</label>
          <select value={activity} onChange={e => setActivity(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="1.2">{_(lang, 'Sedentary')}</option>
            <option value="1.375">{_(lang, 'Light')}</option>
            <option value="1.55">{_(lang, 'Moderate')}</option>
            <option value="1.725">{_(lang, 'Active')}</option>
            <option value="1.9">{_(lang, 'Extreme')}</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center', marginBottom: 'var(--spacing-md)' }}>
            <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{fmt(result.tdee)} kcal</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'TDEE')}</div></div>
            <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{fmt(result.bmr)} kcal</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'BMR')}</div></div>
          </div>
          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-md)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 'var(--spacing-sm)', textAlign: 'center' }}>{_(lang, 'Recommended Macronutrients')}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div><strong style={{ color: 'var(--color-primary)' }}>{result.macros.protein}g</strong><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Protein')}</div></div>
              <div><strong style={{ color: 'var(--color-secondary)' }}>{result.macros.carbs}g</strong><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Carbs')}</div></div>
              <div><strong style={{ color: 'var(--color-text)' }}>{result.macros.fat}g</strong><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Fat')}</div></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
