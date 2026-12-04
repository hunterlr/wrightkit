'use client';

import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

function toTS(obj: unknown, name: string): string {
  if (obj === null) return 'null';
  if (Array.isArray(obj)) {
    if (obj.length === 0) return 'any[]';
    const types = new Set(obj.map(item => toTS(item, 'Item')));
    return `${Array.from(types).join(' | ')}[]`;
  }
  if (typeof obj === 'object') {
    const lines = Object.entries(obj as Record<string, unknown>).map(([key, value]) => {
      const optional = value === null;
      const tsType = toTS(value, key.charAt(0).toUpperCase() + key.slice(1));
      return `  ${key}${optional ? '?' : ''}: ${tsType};`;
    });
    return `interface ${name} {\n${lines.join('\n')}\n}`;
  }
  return typeof obj;
}

export default function JsonToTypeScript({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const convert = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(toTS(parsed, 'RootObject'));
      setError('');
    } catch {
      setError(_(lang, 'Invalid JSON format'));
      setOutput('');
    }
  };

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* noop */ }
  };

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Paste JSON')}</label>
      <textarea
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder='{ "name": "example", "age": 25 }'
        style={{ width: '100%', minHeight: '150px', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }}
      />

      <button onClick={convert} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600, marginTop: 'var(--spacing-md)' }}>
        {_(lang, 'Convert to TypeScript')}
      </button>

      {error && <p style={{ color: 'red', margin: 'var(--spacing-sm) 0 0', fontSize: '0.875rem' }}>{error}</p>}

      {output && (
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
            <label style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>TypeScript Interface</label>
            <button onClick={copyOutput} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', fontSize: '0.75rem', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
              {copied ? (_(lang, '✓ Copied')) : (_(lang, 'Copy'))}
            </button>
          </div>
          <textarea
            readOnly
            value={output}
            style={{ width: '100%', minHeight: '150px', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }}
          />
        </div>
      )}
    </div>
  );
}
