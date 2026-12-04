'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function UUIDGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [count, setCount] = useState('1');
  const [uuids, setUuids] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  function generate() {
    const n = Math.max(1, Math.min(100, parseInt(count) || 1));
    const list: string[] = [];
    for (let i = 0; i < n; i++) {
      list.push('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      }));
    }
    setUuids(list);
    setCopied(false);
  }

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(uuids.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* fallback */ }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'UUID Generator')}</h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Count')} (1-100)</label>
          <input type="number" value={count} onChange={e => setCount(e.target.value)} min={1} max={100} style={{ width: '100px', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <button onClick={generate} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Generate UUIDs')}</button>
        {uuids.length > 0 && (
          <button onClick={copyAll} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-bg-tertiary)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer' }}>{copied ? (_(lang, 'Copied!')) : (_(lang, 'Copy All'))}</button>
        )}
      </div>
      {uuids.length > 0 && (
        <div style={{ marginTop: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: 'var(--spacing-md)', maxHeight: '300px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '0.85rem', wordBreak: 'break-all' }}>
          {uuids.map((uuid, i) => <div key={i} style={{ padding: '2px 0' }}>{uuid}</div>)}
        </div>
      )}
    </div>
  );
}
