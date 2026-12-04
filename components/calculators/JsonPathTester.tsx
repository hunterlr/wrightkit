'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function JsonPathTester({ lang, toolSlug: _t }: Props) {
  const [json, setJson] = useState('{"store":{"book":[{"title":"A","price":10},{"title":"B","price":20}],"bicycle":{"color":"red","price":19.95}}}');
  const [path, setPath] = useState('$.store.book[*].price');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const evaluate = () => {
    try {
      const data = JSON.parse(json);
      const parts = path.replace(/^\$\.?/, '').split('.').filter(Boolean);
      let current: unknown = data;
      for (const part of parts) {
        if (part === '*') {
          if (Array.isArray(current)) { setResult(JSON.stringify(current, null, 2)); setError(''); return; }
          setError(_(lang, 'Wildcard * only works on arrays')); return;
        }
        const arrayMatch = part.match(/^(\w+)\[(\d+)\]$/);
        if (arrayMatch) {
          current = (current as Record<string, unknown>)[arrayMatch[1]];
          current = (current as unknown[])[parseInt(arrayMatch[2])];
        } else {
          current = (current as Record<string, unknown>)[part];
        }
      }
      setResult(JSON.stringify(current, null, 2));
      setError('');
    } catch {
      setError(_(lang, 'Invalid JSON or path'));
    }
  };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'JSON Path Tester')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>JSON</label>
        <textarea value={json} onChange={e => setJson(e.target.value)} style={{ width: '100%', minHeight: '100px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box' }} />
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>JSONPath {_(lang, 'Expression')}</label>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <input type="text" value={path} onChange={e => setPath(e.target.value)} style={{ flex: 1, padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', boxSizing: 'border-box' }} />
          <button onClick={evaluate} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>{_(lang, 'Evaluate')}</button>
        </div>
      </div>
      {error && <p style={{ color: 'red', fontSize: '0.8rem', marginBottom: 'var(--spacing-sm)' }}>{error}</p>}
      {result && (
        <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.8rem', overflow: 'auto', maxHeight: '150px', whiteSpace: 'pre-wrap' }}>{result}</pre>
      )}
    </div>
  );
}
