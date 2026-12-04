'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function TextRepeater({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState(_(lang, 'Repeat this!'));
  const [count, setCount] = useState('5');
  const [separator, setSeparator] = useState('none');
  const [output, setOutput] = useState('');

  function repeat() {
    const n = parseInt(count) || 1;
    if (n > 10000) { setOutput(_(lang, 'Max repeat count is 10000')); return; }
    setOutput(Array(n).fill(text).join(separator === 'newline' ? '\n' : separator === 'space' ? ' ' : separator === 'comma' ? ', ' : ''));
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Text Repeater')}</h3>
      <div style={{ display:'grid',gap:'var(--spacing-md)',gridTemplateColumns:'1fr 1fr',marginBottom:'var(--spacing-md)' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Text')}</label><input type="text" value={text} onChange={e=>setText(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Repeat Count')}</label><input type="number" value={count} onChange={e=>setCount(e.target.value)} min="1" max="10000" style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Separator')}</label>
          <select value={separator} onChange={e=>setSeparator(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }}>
            <option value="newline">{_(lang, 'New Line')}</option><option value="space">{_(lang, 'Space')}</option><option value="comma">{_(lang, 'Comma')}</option><option value="none">{_(lang, 'None')}</option>
          </select>
        </div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={repeat} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Repeat')}</button></div>
      </div>
      {output && (
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Output')}</label><textarea value={output} readOnly rows={5} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-card-bg)',color:'var(--color-text)',fontSize:'0.875rem',resize:'vertical' }} /></div>
      )}
    </div>
  );
}


