'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, DownloadButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

export default function Base64EncodeDecode({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState('Hello World');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState('encode');

  function convert() {
    try {
      if (mode === 'encode') setOutput(btoa(unescape(encodeURIComponent(input))));
      else setOutput(decodeURIComponent(escape(atob(input))));
    } catch { setOutput(_(lang, 'Invalid Base64 string')); }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Base64 Encode / Decode')}</h3>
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
        <textarea value={input} onChange={e=>setInput(e.target.value)} rows={4} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.875rem',fontFamily:'monospace',resize:'vertical' }} />
      </div>
      {output && (
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Output')}</label><textarea value={output} readOnly rows={4} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-card-bg)',color:'var(--color-text)',fontSize:'0.875rem',fontFamily:'monospace',resize:'vertical' }} />
          <ResultActions>
            <CopyButton lang={lang} text={output} label="Copy result" />
            <DownloadButton lang={lang} filename={mode === 'encode' ? 'encoded.txt' : 'decoded.txt'} mime="text/plain" content={output} label="Download" />
          </ResultActions>
        </div>
      )}
    </div>
  );
}
