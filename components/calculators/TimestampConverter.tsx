'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function TimestampConverter({ lang, toolSlug: _toolSlug }: Props) {
  const [timestamp, setTimestamp] = useState(Math.floor(Date.now() / 1000).toString());
  const [dateStr, setDateStr] = useState(new Date().toISOString().slice(0, 16));
  const [mode, setMode] = useState('ts-to-date');
  const [result, setResult] = useState('');

  function convert() {
    if (mode === 'ts-to-date') {
      const ts = parseInt(timestamp);
      if (!ts) { setResult(_(lang, 'Invalid timestamp')); return; }
      setResult(new Date(ts * 1000).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US'));
    } else {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) { setResult(_(lang, 'Invalid date')); return; }
      setResult(Math.floor(d.getTime() / 1000).toString());
    }
  }

  function setNow() {
    setTimestamp(Math.floor(Date.now() / 1000).toString());
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Timestamp Converter')}</h3>
      <div style={{ display:'grid',gap:'var(--spacing-md)',gridTemplateColumns:'1fr 1fr',marginBottom:'var(--spacing-md)' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Direction')}</label>
          <select value={mode} onChange={e=>setMode(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }}>
            <option value="ts-to-date">{_(lang, 'Timestamp ➔ Date')}</option><option value="date-to-ts">{_(lang, 'Date ➔ Timestamp')}</option>
          </select>
        </div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={convert} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Convert')}</button></div>
      </div>
      {mode === 'ts-to-date' ? (
        <div style={{ marginBottom:'var(--spacing-md)' }}>
          <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Unix Timestamp (seconds)')}</label>
          <div style={{ display:'flex',gap:'var(--spacing-xs)' }}><input type="number" value={timestamp} onChange={e=>setTimestamp(e.target.value)} style={{ flex:1,padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /><button onClick={setNow} style={{ padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-secondary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.875rem',cursor:'pointer' }}>{_(lang, 'Now')}</button></div>
        </div>
      ) : (
        <div style={{ marginBottom:'var(--spacing-md)' }}>
          <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Date & Time')}</label>
          <input type="datetime-local" value={dateStr} onChange={e=>setDateStr(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} />
        </div>
      )}
      {result && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)',textAlign:'center' }}>
          <div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Result')}</div>
          <div style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--color-primary)',wordBreak:'break-all' }}>{result}</div>
        </div>
      )}
    </div>
  );
}
