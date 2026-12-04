'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function GradeCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [scores, setScores] = useState('85, 92, 78, 95, 88');
  const [result, setResult] = useState<{ percentage: number; letter: string; gpa: number } | null>(null);

  function calculate() {
    const nums = scores.split(/[,\s]+/).map(v => parseFloat(v.trim())).filter(v => !isNaN(v));
    if (nums.length === 0) return;
    const total = nums.reduce((a, b) => a + b, 0);
    const maxPossible = nums.length * 100;
    const pct = (total / maxPossible) * 100;
    let letter: string;
    if (pct >= 93) letter = 'A'; else if (pct >= 90) letter = 'A-'; else if (pct >= 87) letter = 'B+'; else if (pct >= 83) letter = 'B'; else if (pct >= 80) letter = 'B-';
    else if (pct >= 77) letter = 'C+'; else if (pct >= 73) letter = 'C'; else if (pct >= 70) letter = 'C-'; else if (pct >= 67) letter = 'D+'; else if (pct >= 63) letter = 'D';
    else if (pct >= 60) letter = 'D-'; else letter = 'F';
    const gpaMap: Record<string, number> = { 'A':4.0,'A-':3.7,'B+':3.3,'B':3.0,'B-':2.7,'C+':2.3,'C':2.0,'C-':1.7,'D+':1.3,'D':1.0,'D-':0.7,'F':0.0 };
    setResult({ percentage: pct, letter, gpa: gpaMap[letter] });
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Grade Calculator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Enter scores (0-100), comma separated')}</label>
        <textarea value={scores} onChange={e=>setScores(e.target.value)} rows={3} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem',resize:'vertical' }} />
      </div>
      <button onClick={calculate} style={{ width:'100%',marginBottom:'var(--spacing-md)',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Calculate')}</button>
      {result && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--spacing-md)',textAlign:'center' }}>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-primary)' }}>{result.percentage.toFixed(1)}%</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Percentage')}</div></div>
            <div><div style={{ fontSize:'2rem',fontWeight:700,color:'var(--color-secondary)' }}>{result.letter}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Letter Grade')}</div></div>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-text)' }}>{result.gpa.toFixed(1)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>GPA</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
