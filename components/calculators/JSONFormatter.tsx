'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function JSONFormatter({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState('{"name":"John","age":30,"city":"New York"}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function formatJSON() {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError('');
    } catch (e: any) {
      setError(e.message);
      setOutput('');
    }
  }

  function minifyJSON() {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError('');
    } catch (e: any) {
      setError(e.message);
      setOutput('');
    }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'JSON Formatter')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Input JSON')}</label>
        <textarea value={input} onChange={e=>setInput(e.target.value)} rows={5} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.875rem',fontFamily:'monospace',resize:'vertical' }} />
      </div>
      <div style={{ display:'flex',gap:'var(--spacing-sm)',marginBottom:'var(--spacing-md)' }}>
        <button onClick={formatJSON} style={{ flex:1,padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Format')}</button>
        <button onClick={minifyJSON} style={{ flex:1,padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-secondary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Minify')}</button>
      </div>
      {error && <div style={{ padding:'var(--spacing-sm)',background:'#fef2f2',borderRadius:'var(--radius-sm)',color:'#dc2626',fontSize:'0.875rem',marginBottom:'var(--spacing-md)' }}>{error}</div>}
      {output && (
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Output')}</label><textarea value={output} readOnly rows={8} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-card-bg)',color:'var(--color-text)',fontSize:'0.875rem',fontFamily:'monospace',resize:'vertical' }} /></div>
      )}
    </div>
  );
}
