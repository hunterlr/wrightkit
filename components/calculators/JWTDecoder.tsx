'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function JWTDecoder({ lang, toolSlug: _t }: Props) {
  const [token, setToken] = useState('');
  const [header, setHeader] = useState<string | null>(null);
  const [payload, setPayload] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function decode() {
    setError(null);
    setHeader(null);
    setPayload(null);
    const parts = token.trim().split('.');
    if (parts.length !== 3) {
      setError(_(lang, 'Invalid JWT format. A JWT should have 3 parts separated by dots.'));
      return;
    }
    try {
      const decodedHeader = JSON.parse(atob(parts[0]));
      const decodedPayload = JSON.parse(atob(parts[1]));
      setHeader(JSON.stringify(decodedHeader, null, 2));
      setPayload(JSON.stringify(decodedPayload, null, 2));
    } catch {
      setError(_(lang, 'Base64 decode failed. Make sure you entered a valid JWT token.'));
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <textarea
        value={token}
        onChange={e => setToken(e.target.value)}
        placeholder={_(lang, 'Paste your JWT token here...')}
        rows={4}
        style={{ width: '100%', padding: 'var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }}
      />
      <div style={{ marginTop: 'var(--spacing-sm)', display: 'flex', gap: 'var(--spacing-sm)' }}>
        <button onClick={decode} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Decode')}</button>
        <button onClick={() => { setToken(''); setHeader(null); setPayload(null); setError(null); }} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-bg-tertiary)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', cursor: 'pointer' }}>{_(lang, 'Clear')}</button>
      </div>
      {error && (
        <div style={{ marginTop: 'var(--spacing-md)', padding: 'var(--spacing-md)', background: '#fef2f2', color: '#dc2626', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}
      {header && (
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
            <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{_(lang, 'Header')}</h4>
            <button onClick={() => copyToClipboard(header!)} style={{ fontSize: '0.75rem', color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer' }}>{_(lang, 'Copy')}</button>
          </div>
          <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all', color: 'var(--color-text)', margin: 0 }}>{header}</pre>
        </div>
      )}
      {payload && (
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
            <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{_(lang, 'Payload')}</h4>
            <button onClick={() => copyToClipboard(payload!)} style={{ fontSize: '0.75rem', color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer' }}>{_(lang, 'Copy')}</button>
          </div>
          <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all', color: 'var(--color-text)', margin: 0 }}>{payload}</pre>
        </div>
      )}
    </div>
  );
}
