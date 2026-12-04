'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function YamlToJson({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('name: John\nage: 30\nemail: john@example.com\nactive: true\naddress:\n  city: New York\n  zip: 10001');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const parseSimpleYaml = (yaml: string): Record<string, unknown> => {
    const lines = yaml.split('\n');
    const result: Record<string, unknown> = {};
    const stack: { obj: Record<string, unknown>; indent: number }[] = [{ obj: result, indent: -1 }];
    for (const line of lines) {
      if (!line.trim() || line.trim().startsWith('#')) continue;
      const indent = line.search(/\S/);
      const [key, ...rest] = line.trim().split(':');
      const value = rest.join(':').trim();
      while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
      const current = stack[stack.length - 1].obj;
      if (!value) {
        const newObj: Record<string, unknown> = {};
        current[key.trim()] = newObj;
        stack.push({ obj: newObj, indent });
      } else {
        current[key.trim()] = value === 'true' ? true : value === 'false' ? false : isNaN(Number(value)) ? value : Number(value);
      }
    }
    return result;
  };

  const convert = () => {
    try {
      const parsed = parseSimpleYaml(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError('');
    } catch {
      setError(_(lang, 'YAML parse error'));
    }
  };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'YAML to JSON')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Input YAML')}</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} style={{ width: '100%', minHeight: '120px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box' }} />
      </div>
      <button onClick={convert} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Convert to JSON')}</button>
      {error && <p style={{ color: 'red', fontSize: '0.8rem', marginBottom: 'var(--spacing-sm)' }}>{error}</p>}
      {output && (
        <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.8rem', overflow: 'auto', maxHeight: '200px', whiteSpace: 'pre-wrap' }}>{output}</pre>
      )}
    </div>
  );
}
