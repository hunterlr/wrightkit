'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

function jsonToYaml(obj: unknown, indent: number): string {
  const prefix = '  '.repeat(indent);
  if (obj === null) return 'null';
  if (typeof obj !== 'object') return String(obj);
  if (Array.isArray(obj)) {
    if (obj.length === 0) return '[]';
    return obj.map(item => {
      if (typeof item === 'object' && item !== null) return prefix + '- ' + jsonToYaml(item, indent + 1).trimStart();
      return prefix + '- ' + String(item);
    }).join('\n');
  }
  const entries = Object.entries(obj as Record<string, unknown>);
  if (entries.length === 0) return '{}';
  return entries.map(([key, value]) => {
    if (typeof value === 'object' && value !== null) return prefix + key + ':\n' + jsonToYaml(value, indent + 1);
    return prefix + key + ': ' + String(value);
  }).join('\n');
}

export default function JsonToYaml({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('{\n  "name": "WrightKit",\n  "tools": ["calculator", "converter"],\n  "active": true\n}');
  const [error, setError] = useState('');
  let output = '';
  try { const parsed = JSON.parse(input); output = jsonToYaml(parsed, 0); if (error) setError(''); } catch { output = ''; if (input.trim()) setError(_(lang, 'Invalid JSON format')); else setError(''); }
  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'JSON to YAML Converter')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>JSON</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} style={{ width: '100%', minHeight: '180px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem', fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>YAML</label>
          <pre style={{ width: '100%', minHeight: '180px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: error ? 'red' : 'var(--color-text)', fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', overflow: 'auto', margin: 0, boxSizing: 'border-box' }}>{error || output}</pre>
        </div>
      </div>
    </div>
  );
}