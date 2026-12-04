'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

export default function CaseConverter({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState('hello world');
  const [converted, setConverted] = useState('');

  function convert(type: string) {
    switch (type) {
      case 'upper': setConverted(input.toUpperCase()); break;
      case 'lower': setConverted(input.toLowerCase()); break;
      case 'title': setConverted(input.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())); break;
      case 'camel': setConverted(input.replace(/[-_\s]+(.)/g, (_, c) => c.toUpperCase()).replace(/^[A-Z]/, c => c.toLowerCase())); break;
      case 'pascal': setConverted(input.replace(/[-_\s]+(.)/g, (_, c) => c.toUpperCase()).replace(/^[a-z]/, c => c.toUpperCase())); break;
      case 'snake': setConverted(input.replace(/\s+/g, '_').replace(/-/g, '_').toLowerCase()); break;
      case 'kebab': setConverted(input.replace(/\s+/g, '-').replace(/_/g, '-').toLowerCase()); break;
      case 'constant': setConverted(input.replace(/\s+/g, '_').replace(/-/g, '_').toUpperCase()); break;
      default: setConverted(input);
    }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Case Converter')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Input Text')}</label>
        <textarea value={input} onChange={e=>setInput(e.target.value)} rows={3} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem',resize:'vertical' }} />
      </div>
      <div style={{ display:'flex',flexWrap:'wrap',gap:'var(--spacing-xs)',marginBottom:'var(--spacing-md)' }}>
        {['upper','lower','title','camel','pascal','snake','kebab','constant'].map(t => (
          <button key={t} onClick={()=>convert(t)} style={{ padding:'var(--spacing-xs) var(--spacing-sm)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.875rem',cursor:'pointer',fontWeight:600 }}>{t}</button>
        ))}
      </div>
      {converted && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)',marginBottom:'var(--spacing-xs)' }}>{_(lang, 'Result')}</div>
          <div style={{ wordBreak:'break-all',fontSize:'1rem',color:'var(--color-text)' }}>{converted}</div>
          <ResultActions>
            <CopyButton lang={lang} text={converted} label="Copy result" />
            <button type="button" onClick={() => { setInput(converted); convert(converted === converted.toUpperCase() ? 'lower' : 'upper'); }} style={{ padding:'var(--spacing-xs) var(--spacing-md)',background:'var(--color-bg)',color:'var(--color-text)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',cursor:'pointer',fontSize:'0.75rem' }}>{_(lang, 'Swap')}</button>
          </ResultActions>
        </div>
      )}
    </div>
  );
}
