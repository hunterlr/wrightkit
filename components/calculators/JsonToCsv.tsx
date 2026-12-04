'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function JsonToCsv({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('[{"name":"Alice","age":30,"city":"NY"},{"name":"Bob","age":25,"city":"LDN"}]');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const convert = () => {
    try {
      const data = JSON.parse(input);
      if (!Array.isArray(data) || data.length === 0) { setError(_(lang, 'Please enter a non-empty JSON array')); return; }
      const headers = Object.keys(data[0]);
      const csvRows = [headers.join(',')];
      for (const item of data) {
        csvRows.push(headers.map(h => { const v = String(item[h] ?? ''); return v.includes(',') ? `"${v}"` : v; }).join(','));
      }
      setOutput(csvRows.join('\n'));
      setError('');
    } catch {
      setError(_(lang, 'Invalid JSON format'));
    }
  };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'JSON to CSV')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Input JSON Array')}</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} style={{ width: '100%', minHeight: '100px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box' }} />
      </div>
      <button onClick={convert} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Convert to CSV')}</button>
      {error && <p style={{ color: 'red', fontSize: '0.8rem', marginBottom: 'var(--spacing-sm)' }}>{error}</p>}
      {output && (
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'CSV Output')}</label>
          <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.8rem', overflow: 'auto', maxHeight: '150px', whiteSpace: 'pre-wrap' }}>{output}</pre>
        </div>
      )}
    </div>
  );
}
