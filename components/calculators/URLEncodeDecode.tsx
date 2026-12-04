'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function URLEncodeDecode({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState('https://example.com/?name=John Doe&age=30');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('encode');

  function convert() {
    try {
      if (mode === 'encode') setOutput(encodeURIComponent(input));
      else setOutput(decodeURIComponent(input));
    } catch { setOutput(_(lang, 'Invalid URL')); }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'URL Encode / Decode')}</h3>
      <div style={{ display:'grid',gap:'var(--spacing-md)',gridTemplateColumns:'1fr 1fr',marginBottom:'var(--spacing-md)' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Mode')}</label>
          <select value={mode} onChange={e=>setMode(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }}>
            <option value="encode">{_(lang, 'Encode')}</option><option value="decode">{_(lang, 'Decode')}</option>
          </select>
        </div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={convert} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Convert')}</button></div>
      </div>
      <div style={{ marginBottom:'var(--spacing-md)' }}>
        <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Input')}</label>
        <textarea value={input} onChange={e=>setInput(e.target.value)} rows={3} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.875rem',fontFamily:'monospace',resize:'vertical' }} />
      </div>
      {output && (
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Output')}</label><textarea value={output} readOnly rows={3} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-card-bg)',color:'var(--color-text)',fontSize:'0.875rem',fontFamily:'monospace',resize:'vertical' }} /></div>
      )}
    </div>
  );
}
