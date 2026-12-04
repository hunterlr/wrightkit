'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function BinaryTranslator({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('Hello');
  const [mode, setMode] = useState<'text-to-binary' | 'binary-to-text'>('text-to-binary');

  const textToBinary = (text: string) => text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
  const binaryToText = (binary: string) => binary.trim().split(/\s+/).map(b => String.fromCharCode(parseInt(b, 2))).join('');

  const output = mode === 'text-to-binary' ? textToBinary(input) : binaryToText(input);

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Binary Translator')}</h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setMode('text-to-binary')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: mode === 'text-to-binary' ? 'var(--color-primary)' : 'var(--color-bg)', color: mode === 'text-to-binary' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem' }}>{_(lang, 'Text → Binary')}</button>
        <button onClick={() => setMode('binary-to-text')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: mode === 'binary-to-text' ? 'var(--color-primary)' : 'var(--color-bg)', color: mode === 'binary-to-text' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem' }}>{_(lang, 'Binary → Text')}</button>
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{mode === 'text-to-binary' ? (_(lang, 'Input Text')) : (_(lang, 'Input Binary'))}</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} style={{ width: '100%', minHeight: '80px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box' }} />
      </div>
      <div>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Output')}</label>
        <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.8rem', overflow: 'auto', maxHeight: '120px', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{output}</pre>
      </div>
    </div>
  );
}
