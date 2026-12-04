'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function IpAddressLookup({ lang }: Props) {
  const [ip, setIp] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function handleLookup() {
    if (!ip) return;
    setLoading(true);
    try {
      const res = await fetch('https://ipapi.co/' + ip + '/json/');
      const data = await res.json();
      setResult(data);
    } catch (e: any) {
      setResult({ error: e.message });
    }
    setLoading(false);
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'IP Address Lookup')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <input value={ip} onChange={e => setIp(e.target.value)} placeholder="8.8.8.8" style={{ flex: 1, padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace' }} />
          <button onClick={handleLookup} disabled={loading} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>
            {loading ? '...' : (_(lang, 'Lookup'))}
          </button>
        </div>
        {result && !result.error && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)', fontSize: '0.85rem' }}>
            {Object.entries(result).slice(0, 8).map(([k, v]) => (
              <div key={k} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ color: 'var(--color-text-secondary)', textTransform: 'capitalize' }}>{k}:</span> <strong>{String(v)}</strong>
              </div>
            ))}
          </div>
        )}
        {result?.error && <div style={{ color: 'var(--color-danger, #e74c3c)', fontSize: '0.85rem' }}>{result.error}</div>}
      </div>
    </div>
  );
}