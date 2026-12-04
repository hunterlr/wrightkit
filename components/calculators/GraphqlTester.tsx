'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function GraphqlTester({ lang }: Props) {
  const [endpoint, setEndpoint] = useState('');
  const [query, setQuery] = useState('{ __typename }');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleQuery() {
    if (!endpoint) return;
    setLoading(true);
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) });
      const data = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (e: any) {
      setResult(_(lang, 'Query failed: ') + e.message);
    }
    setLoading(false);
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'GraphQL Tester')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Endpoint URL</label>
          <input value={endpoint} onChange={e => setEndpoint(e.target.value)} placeholder="https://api.example.com/graphql" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Query</label>
          <textarea value={query} onChange={e => setQuery(e.target.value)} rows={5} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.85rem', resize: 'vertical' }} />
        </div>
        <button onClick={handleQuery} disabled={loading} style={{ padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>
          {loading ? (_(lang, 'Querying...')) : (_(lang, 'Run Query'))}
        </button>
        {result && (
          <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', overflow: 'auto', maxHeight: '300px', whiteSpace: 'pre-wrap' }}>{result}</pre>
        )}
      </div>
    </div>
  );
}