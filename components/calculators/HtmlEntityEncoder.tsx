'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

function encodeEntity(text: string): string {
  if (typeof document === 'undefined') return text; // SSR-safe fallback
  const ta = document.createElement('textarea');
  ta.textContent = text;
  return ta.innerHTML;
}

function decodeEntity(text: string): string {
  if (typeof document === 'undefined') return text; // SSR-safe fallback
  const ta = document.createElement('textarea');
  ta.innerHTML = text;
  return ta.value;
}

export default function HtmlEntityEncoder({ lang }: Props) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const output = mode === 'encode' ? encodeEntity(input) : decodeEntity(input);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'HTML Entity Encoder/Decoder')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <button onClick={() => setMode('encode')} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: mode === 'encode' ? 'var(--color-primary)' : 'var(--color-surface)', color: mode === 'encode' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>{_(lang, 'Encode')}</button>
          <button onClick={() => setMode('decode')} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: mode === 'decode' ? 'var(--color-primary)' : 'var(--color-surface)', color: mode === 'decode' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>{_(lang, 'Decode')}</button>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{mode === 'encode' ? (_(lang, 'Input Text')) : (_(lang, 'Input Entities'))}</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={3} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', resize: 'vertical' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Output')}</label>
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.85rem', wordBreak: 'break-all', minHeight: '60px' }}>{output}</div>
        </div>
      </div>
    </div>
  );
}