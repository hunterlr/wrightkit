'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

function base64urlEncode(str: string): string {
  return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export default function JwtGenerator({ lang }: Props) {
  const [header, setHeader] = useState('{"alg": "HS256", "typ": "JWT"}');
  const [payload, setPayload] = useState('{"sub": "1234567890", "name": "John Doe"}');
  const [secret, setSecret] = useState('your-secret-key');
  const [token, setToken] = useState('');

  function handleGenerate() {
    try {
      const h = base64urlEncode(header);
      const p = base64urlEncode(payload);
      const sig = base64urlEncode(secret + h + p);
      setToken(h + '.' + p + '.' + sig);
    } catch {
      setToken(_(lang, 'Invalid input'));
    }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'JWT Generator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Header</label>
          <textarea value={header} onChange={e => setHeader(e.target.value)} rows={2} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Payload</label>
          <textarea value={payload} onChange={e => setPayload(e.target.value)} rows={3} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Secret</label>
          <input value={secret} onChange={e => setSecret(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }} />
        </div>
        <button onClick={handleGenerate} style={{ padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>
          {_(lang, 'Generate JWT')}
        </button>
        {token && (
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.75rem', wordBreak: 'break-all', lineHeight: 1.6 }}>{token}</div>
        )}
      </div>
    </div>
  );
}