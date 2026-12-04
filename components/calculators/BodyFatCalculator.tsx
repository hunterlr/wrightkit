'use client';
import { useState } from 'react';
import { _ } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function BodyFatCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [gender, setGender] = useState('male');
  const [waist, setWaist] = useState('80');
  const [neck, setNeck] = useState('38');
  const [height, setHeight] = useState('170');
  const [hip, setHip] = useState('90');
  const [result, setResult] = useState<{ bf: number; bfCat: string; fatMass: number; leanMass: number } | null>(null);

  function calc() {
    const w = parseFloat(waist);
    const n = parseFloat(neck);
    const h = parseFloat(height);
    const hp = parseFloat(hip) || 0;
    if (!w || !n || !h) { setResult(null); return; }
    let bf: number;
    if (gender === 'male') {
      bf = 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450;
    } else {
      bf = 495 / (1.29579 - 0.35004 * Math.log10(w + hp - n) + 0.22100 * Math.log10(h)) - 450;
    }
    bf = Math.max(3, Math.min(60, parseFloat(bf.toFixed(1))));
    let bfCat = '';
    if (gender === 'male') {
      if (bf < 6) bfCat = _(lang, 'Essential Fat (Very Low)');
      else if (bf < 14) bfCat = _(lang, 'Athletic');
      else if (bf < 18) bfCat = _(lang, 'Healthy');
      else if (bf < 25) bfCat = _(lang, 'Average');
      else bfCat = _(lang, 'Above Average');
    } else {
      if (bf < 14) bfCat = _(lang, 'Essential Fat (Very Low)');
      else if (bf < 21) bfCat = _(lang, 'Athletic');
      else if (bf < 25) bfCat = _(lang, 'Healthy');
      else if (bf < 32) bfCat = _(lang, 'Average');
      else bfCat = _(lang, 'Above Average');
    }
    const bodyWeight = 0; // not provided
    const fatMass = 0;
    const leanMass = 0;
    setResult({ bf, bfCat, fatMass, leanMass });
    // Simplified: show bf% and category only
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Body Fat Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Gender')}</label>
          <select value={gender} onChange={e => setGender(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="male">{_(lang, 'Male')}</option>
            <option value="female">{_(lang, 'Female')}</option>
          </select></div>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Height')} (cm)</label>
          <input type="number" value={height} onChange={e => setHeight(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} /></div>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Waist')} (cm)</label>
          <input type="number" value={waist} onChange={e => setWaist(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} /></div>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Neck')} (cm)</label>
          <input type="number" value={neck} onChange={e => setNeck(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} /></div>
        {gender === 'female' && (
          <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Hip')} (cm)</label>
            <input type="number" value={hip} onChange={e => setHip(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} /></div>
        )}
      </div>
      <div style={{ marginTop: 'var(--spacing-md)', textAlign: 'center' }}>
        <button onClick={calc} style={{ padding: 'var(--spacing-sm) var(--spacing-xl)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate Body Fat')}</button>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>{result.bf}%</div>
          <div style={{ fontSize: '1rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>{result.bfCat}</div>
        </div>
      )}
    </div>
  );
}
