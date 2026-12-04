'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function ReadingTimeCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('This is a sample text to calculate reading time.');
  const [wpm, setWpm] = useState('200');
  const [result, setResult] = useState<{ words: number; chars: number; minutes: number; seconds: number } | null>(null);

  function calculate() {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const speed = parseInt(wpm) || 200;
    const minutes = words / speed;
    setResult({ words, chars, minutes, seconds: Math.round(minutes * 60) });
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Reading Time Calculator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Your Text')}</label>
        <textarea value={text} onChange={e=>setText(e.target.value)} rows={5} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem',resize:'vertical' }} />
      </div>
      <div style={{ display:'grid',gap:'var(--spacing-md)',gridTemplateColumns:'1fr 1fr',marginBottom:'var(--spacing-md)' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Reading Speed (WPM)')}</label><input type="number" value={wpm} onChange={e=>setWpm(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={calculate} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Calculate')}</button></div>
      </div>
      {result && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'var(--spacing-md)',textAlign:'center' }}>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-primary)' }}>{result.words}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Words')}</div></div>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-secondary)' }}>{result.chars}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Characters')}</div></div>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-text)' }}>{Math.floor(result.minutes)}:{String(result.seconds % 60).padStart(2,'0')}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Reading Time')}</div></div>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-primary)' }}>{result.seconds}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Total Seconds')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
