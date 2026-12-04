'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function TextToSlug({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState('Hello World! This is a Test.');
  const [slug, setSlug] = useState('');

  function generateSlug() {
    const s = input.toLowerCase().trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    setSlug(s);
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Text to Slug')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Input Text')}</label>
        <textarea value={input} onChange={e=>setInput(e.target.value)} rows={3} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem',resize:'vertical' }} />
      </div>
      <button onClick={generateSlug} style={{ width:'100%',marginBottom:'var(--spacing-md)',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Generate Slug')}</button>
      {slug && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)',marginBottom:'var(--spacing-xs)' }}>Slug</div>
          <div style={{ wordBreak:'break-all',fontSize:'1rem',fontFamily:'monospace',color:'var(--color-primary)' }}>{slug}</div>
          <button onClick={()=>navigator.clipboard.writeText(slug)} style={{ marginTop:'var(--spacing-xs)',padding:'2px var(--spacing-sm)',background:'transparent',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',color:'var(--color-text-secondary)',fontSize:'0.75rem',cursor:'pointer' }}>{_(lang, 'Copy')}</button>
        </div>
      )}
    </div>
  );
}
