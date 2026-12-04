'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function AverageCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [values, setValues] = useState('85, 92, 78, 95, 88');
  const [result, setResult] = useState<{ mean: number; median: number; mode: number[]; min: number; max: number; sum: number; count: number } | null>(null);

  function calculate() {
    const nums = values.split(/[,\s]+/).map(v => parseFloat(v.trim())).filter(v => !isNaN(v));
    if (nums.length === 0) return;
    const sum = nums.reduce((a, b) => a + b, 0);
    const count = nums.length;
    const mean = sum / count;
    const sorted = [...nums].sort((a, b) => a - b);
    const median = count % 2 === 0 ? (sorted[count / 2 - 1] + sorted[count / 2]) / 2 : sorted[Math.floor(count / 2)];
    const freq: Record<number, number> = {};
    let maxFreq = 0;
    nums.forEach(n => { freq[n] = (freq[n] || 0) + 1; if (freq[n] > maxFreq) maxFreq = freq[n]; });
    const mode = maxFreq > 1 ? Object.entries(freq).filter(([,f]) => f === maxFreq).map(([k]) => parseFloat(k)) : [];
    setResult({ mean, median, mode, min: sorted[0], max: sorted[count - 1], sum, count });
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Average Calculator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Enter numbers (comma or space separated)')}</label>
        <textarea value={values} onChange={e=>setValues(e.target.value)} rows={3} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem',resize:'vertical' }} />
      </div>
      <button onClick={calculate} style={{ width:'100%',marginBottom:'var(--spacing-md)',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Calculate')}</button>
      {result && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--spacing-sm)',textAlign:'center' }}>
            <div><div style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--color-primary)' }}>{format(result.mean)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Mean')}</div></div>
            <div><div style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--color-secondary)' }}>{format(result.median)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Median')}</div></div>
            <div><div style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--color-text)' }}>{result.mode.length > 0 ? result.mode.map(m=>format(m)).join(', ') : '-'}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Statistical mode')}</div></div>
            <div><div style={{ fontWeight:600 }}>{format(result.min)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Min')}</div></div>
            <div><div style={{ fontWeight:600 }}>{format(result.max)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Max')}</div></div>
            <div><div style={{ fontWeight:600 }}>{result.count}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Count')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
