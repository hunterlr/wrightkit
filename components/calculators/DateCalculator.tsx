'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function DateCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [date1, setDate1] = useState(new Date().toISOString().slice(0, 10));
  const [date2, setDate2] = useState(new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10));
  const [addDays, setAddDays] = useState('30');
  const [addMode, setAddMode] = useState('diff');
  const [result, setResult] = useState<string>('');

  function calculate() {
    if (addMode === 'diff') {
      const d1 = new Date(date1);
      const d2 = new Date(date2);
      const diffMs = Math.abs(d2.getTime() - d1.getTime());
      const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const years = Math.floor(totalDays / 365);
      const months = Math.floor((totalDays % 365) / 30);
      const days = totalDays % 30;
      setResult(`${totalDays} days = ${years} years, ${months} months, ${days} days`);
    } else {
      const d = new Date(date1);
      const n = parseInt(addDays) || 0;
      d.setDate(d.getDate() + n);
      setResult(d.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US'));
    }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Date Calculator')}</h3>
      <div style={{ display:'grid',gap:'var(--spacing-md)',gridTemplateColumns:'1fr 1fr',marginBottom:'var(--spacing-md)' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Function')}</label>
          <select value={addMode} onChange={e=>setAddMode(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }}>
            <option value="diff">{_(lang, 'Date Difference')}</option><option value="add">{_(lang, 'Add/Subtract Days')}</option>
          </select>
        </div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={calculate} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Calculate')}</button></div>
      </div>
      <div style={{ display:'grid',gap:'var(--spacing-md)',gridTemplateColumns: addMode === 'diff' ? '1fr 1fr' : '1fr 1fr',marginBottom:'var(--spacing-md)' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Start Date')}</label><input type="date" value={date1} onChange={e=>setDate1(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        {addMode === 'diff' ? (
          <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'End Date')}</label><input type="date" value={date2} onChange={e=>setDate2(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        ) : (
          <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Days (negative to subtract)')}</label><input type="number" value={addDays} onChange={e=>setAddDays(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        )}
      </div>
      {result && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)',textAlign:'center' }}>
          <div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Result')}</div>
          <div style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--color-primary)' }}>{result}</div>
        </div>
      )}
    </div>
  );
}
