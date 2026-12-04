'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function RandomGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [count, setCount] = useState('1');
  const [results, setResults] = useState<number[]>([]);

  function generate() {
    const mn = parseInt(min) || 0;
    const mx = parseInt(max) || 100;
    const n = Math.min(Math.max(parseInt(count) || 1, 1), 1000);
    if (mn > mx) return;
    const r: number[] = [];
    for (let i = 0; i < n; i++) r.push(Math.floor(Math.random() * (mx - mn + 1)) + mn);
    setResults(r);
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Random Generator')}</h3>
      <div style={{ display:'grid',gap:'var(--spacing-md)',gridTemplateColumns:'1fr 1fr 1fr',marginBottom:'var(--spacing-md)' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Min')}</label><input type="number" value={min} onChange={e=>setMin(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Max')}</label><input type="number" value={max} onChange={e=>setMax(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Count')}</label><input type="number" value={count} onChange={e=>setCount(e.target.value)} min="1" max="1000" style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
      </div>
      <button onClick={generate} style={{ width:'100%',marginBottom:'var(--spacing-md)',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Generate')}</button>
      {results.length > 0 && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ color:'var(--color-text-secondary)',fontSize:'0.75rem',marginBottom:'var(--spacing-xs)' }}>{_(lang, 'Results')}</div>
          <div style={{ display:'flex',flexWrap:'wrap',gap:'var(--spacing-xs)' }}>
            {results.map((r,i) => (
              <span key={i} style={{ padding:'var(--spacing-xs) var(--spacing-sm)',background:'var(--color-card-bg)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',fontSize:'1rem',fontWeight:600,color:'var(--color-primary)' }}>{r}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
