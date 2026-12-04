'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function JsonSchemaGenerator({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('{"name":"John","age":30,"email":"john@example.com","active":true}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const generate = () => {
    try {
      const data = JSON.parse(input);
      const schema = buildSchema(data);
      setOutput(JSON.stringify(schema, null, 2));
      setError('');
    } catch {
      setError(_(lang, 'Invalid JSON format'));
    }
  };

  const buildSchema = (obj: unknown, schema: Record<string, unknown> = {}): Record<string, unknown> => {
    if (schema.type === undefined) {
      if (obj === null) { return { type: 'null' }; }
      if (Array.isArray(obj)) {
        schema.type = 'array';
        if (obj.length > 0) { schema.items = buildSchema(obj[0]); }
        return schema;
      }
      schema.type = typeof obj;
      if (schema.type === 'object') {
        schema.properties = {};
        schema.required = [];
        for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
          (schema.properties as Record<string, unknown>)[key] = buildSchema(value);
          (schema.required as string[]).push(key);
        }
      }
    }
    return schema;
  };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'JSON Schema Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Input Sample JSON')}</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} style={{ width: '100%', minHeight: '100px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box' }} />
      </div>
      <button onClick={generate} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Generate Schema')}</button>
      {error && <p style={{ color: 'red', fontSize: '0.8rem', marginBottom: 'var(--spacing-sm)' }}>{error}</p>}
      {output && (
        <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.8rem', overflow: 'auto', maxHeight: '200px', whiteSpace: 'pre-wrap' }}>{output}</pre>
      )}
    </div>
  );
}
