'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function ApiTester({ lang }: Props) {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('');
  const [response, setResponse] = useState('');
  const [status, setStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    if (!url) return;
    setLoading(true);
    setResponse('');
    setStatus(null);
    try {
      const res = await fetch(url, { method, mode: 'cors' });
      setStatus(res.status);
      const text = await res.text();
      setResponse(text.substring(0, 2000));
    } catch (e: any) {
      setResponse(_(lang, 'Request failed: ') + e.message);
    }
    setLoading(false);
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'API Tester')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <select value={method} onChange={e => setMethod(e.target.value)} style={{ padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }}>
            <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option><option>PATCH</option>
          </select>
          <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://api.example.com/data" style={{ flex: 1, padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }} />
          <button onClick={handleSend} disabled={loading} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>
            {loading ? (_(lang, 'Sending...')) : (_(lang, 'Send'))}
          </button>
        </div>
        {status !== null && (
          <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>
            {_(lang, 'Status: ')} <strong style={{ color: status < 400 ? 'var(--color-success, #27ae60)' : 'var(--color-danger, #e74c3c)' }}>{status}</strong>
          </div>
        )}
        {response && (
          <div>
            <label style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Response')}</label>
            <pre style={{ marginTop: 'var(--spacing-xs)', padding: 'var(--spacing-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', overflow: 'auto', maxHeight: '300px', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{response}</pre>
          </div>
        )}
      </div>
    </div>
  );
}