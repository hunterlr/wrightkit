'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function HtmlEntitiesConverter({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('<div>Hello & "World" © 2026</div>');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');

  const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '©': '&copy;', '®': '&reg;', '™': '&trade;', '—': '&mdash;', '–': '&ndash;', ' ': '&nbsp;', '€': '&euro;', '£': '&pound;', '¥': '&yen;' };

  const encode = (text: string) => text.split('').map(c => entities[c] || c).join('');
  const decode = (text: string) => {
    const reverse: Record<string, string> = Object.fromEntries(Object.entries(entities).map(([k, v]) => [v, k]));
    let result = text;
    for (const [entity, char] of Object.entries(reverse)) {
      result = result.split(entity).join(char);
    }
    return result;
  };

  const output = mode === 'encode' ? encode(input) : decode(input);

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'HTML Entities Converter')}</h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setMode('encode')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: mode === 'encode' ? 'var(--color-primary)' : 'var(--color-bg)', color: mode === 'encode' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem' }}>{_(lang, 'Encode')}</button>
        <button onClick={() => setMode('decode')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: mode === 'decode' ? 'var(--color-primary)' : 'var(--color-bg)', color: mode === 'decode' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem' }}>{_(lang, 'Decode')}</button>
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Input')}</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} style={{ width: '100%', minHeight: '80px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box' }} />
      </div>
      <div>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Output')}</label>
        <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.8rem', overflow: 'auto', maxHeight: '120px', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{output}</pre>
      </div>
    </div>
  );
}
