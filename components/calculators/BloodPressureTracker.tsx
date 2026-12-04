'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function BloodPressureTracker({ lang, toolSlug: _toolSlug }: Props) {
  const [systolic, setSystolic] = useState('120');
  const [diastolic, setDiastolic] = useState('80');
  const [pulse, setPulse] = useState('72');
  const [result, setResult] = useState<{ category: string; color: string; risk: string } | null>(null);

  function calculate() {
    const s = parseInt(systolic);
    const d = parseInt(diastolic);
    if (!s || !d) return;
    let category: string, risk: string;
    if (s < 120 && d < 80) { category = _(lang, 'Normal'); risk = _(lang, 'Low Risk'); }
    else if (s < 130 && d < 80) { category = _(lang, 'Elevated'); risk = _(lang, 'Monitor Lifestyle'); }
    else if (s < 140 || d < 90) { category = _(lang, 'Stage 1 Hypertension'); risk = _(lang, 'Consult Doctor'); }
    else if (s >= 180 || d >= 120) { category = _(lang, 'Hypertensive Crisis'); risk = _(lang, 'Emergency!'); }
    else { category = _(lang, 'Stage 2 Hypertension'); risk = _(lang, 'Medication Needed'); }
    const color = s < 130 && d < 80 ? 'var(--color-primary)' : s < 140 ? 'var(--color-secondary)' : '#dc2626';
    setResult({ category, color, risk });
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Blood Pressure Tracker')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr 1fr' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Systolic (mmHg)')}</label><input type="number" value={systolic} onChange={e=>setSystolic(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Diastolic (mmHg)')}</label><input type="number" value={diastolic} onChange={e=>setDiastolic(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Pulse (bpm)')}</label><input type="number" value={pulse} onChange={e=>setPulse(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
      </div>
      <button onClick={calculate} style={{ width:'100%',marginTop:'var(--spacing-md)',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Assess')}</button>
      {result && (
        <div style={{ marginTop:'var(--spacing-lg)',padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)',textAlign:'center' }}>
          <div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Classification')}</div>
          <div style={{ fontSize:'1.5rem',fontWeight:700,color:result.color }}>{result.category}</div>
          <div style={{ fontSize:'1rem',marginTop:'var(--spacing-sm)',color:'var(--color-text-secondary)' }}>{result.risk}</div>
        </div>
      )}
    </div>
  );
}
