'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

type Mode = 'generate' | 'verify';

// bcrypt is pulled in on demand so its cost is only paid on this page.
type BcryptModule = typeof import('bcryptjs');

export default function BcryptGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [mode, setMode] = useState<Mode>('generate');
  const [password, setPassword] = useState('');
  const [cost, setCost] = useState(12);
  const [hash, setHash] = useState('');
  const [existing, setExisting] = useState('');
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [timing, setTiming] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadBcrypt(): Promise<BcryptModule> {
    return (await import('bcryptjs')).default ?? (await import('bcryptjs'));
  }

  async function generate() {
    setError(null);
    setHash('');
    setVerifyResult(null);
    if (password === '') { setError(_(lang, 'Enter a password first.')); return; }

    setBusy(true);
    try {
      const bcrypt = await loadBcrypt();
      const t0 = performance.now();
      const out = await bcrypt.hash(password, cost);
      setTiming(Math.round(performance.now() - t0));
      setHash(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setError(null);
    setVerifyResult(null);
    if (password === '') { setError(_(lang, 'Enter the password to check.')); return; }
    if (existing.trim() === '') { setError(_(lang, 'Paste the stored hash to check against.')); return; }

    setBusy(true);
    try {
      const bcrypt = await loadBcrypt();
      const t0 = performance.now();
      const out = await bcrypt.compare(password, existing.trim());
      setTiming(Math.round(performance.now() - t0));
      setVerifyResult(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function copy(text: string) {
    if (navigator.clipboard) await navigator.clipboard.writeText(text);
  }

  const inputStyle = {
    width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)',
    border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
    background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem',
  };
  const labelStyle = {
    display: 'block', marginBottom: 'var(--spacing-xs)',
    color: 'var(--color-text-secondary)', fontSize: '0.875rem',
  };
  const btn = {
    padding: 'var(--spacing-xs) var(--spacing-md)', border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text)', cursor: 'pointer', fontSize: '0.875rem',
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'Bcrypt Generator')}</h3>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8125rem', marginBottom: 'var(--spacing-md)' }}>
        {_(lang, 'Hashing runs locally in your browser. Your password is never uploaded or stored.')}
      </p>

      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <button
          onClick={() => { setMode('generate'); setVerifyResult(null); }}
          style={{ ...btn, flex: 1, fontWeight: mode === 'generate' ? 700 : 400, background: mode === 'generate' ? 'var(--color-primary)' : 'var(--color-bg-tertiary)', color: mode === 'generate' ? '#fff' : 'var(--color-text)', border: 'none' }}
        >
          {_(lang, 'Generate')}
        </button>
        <button
          onClick={() => { setMode('verify'); setHash(''); }}
          style={{ ...btn, flex: 1, fontWeight: mode === 'verify' ? 700 : 400, background: mode === 'verify' ? 'var(--color-primary)' : 'var(--color-bg-tertiary)', color: mode === 'verify' ? '#fff' : 'var(--color-text)', border: 'none' }}
        >
          {_(lang, 'Verify')}
        </button>
      </div>

      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={labelStyle} htmlFor="bcrypt-password">{_(lang, 'Password')}</label>
        <input
          id="bcrypt-password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          autoComplete="new-password"
          style={inputStyle}
        />
      </div>

      {mode === 'generate' ? (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={labelStyle} htmlFor="bcrypt-cost">{_(lang, 'Cost factor (rounds)')} — {cost}</label>
          <input
            id="bcrypt-cost"
            type="range"
            min={4}
            max={15}
            value={cost}
            onChange={e => setCost(parseInt(e.target.value, 10))}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6875rem', color: 'var(--color-text-muted)' }}>
            <span>4</span><span>12</span><span>15</span>
          </div>
        </div>
      ) : (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={labelStyle} htmlFor="bcrypt-hash">{_(lang, 'Stored bcrypt hash')}</label>
          <input
            id="bcrypt-hash"
            value={existing}
            onChange={e => setExisting(e.target.value)}
            placeholder="$2b$12$..."
            spellCheck={false}
            style={{ ...inputStyle, fontFamily: 'monospace', fontSize: '0.8125rem' }}
          />
        </div>
      )}

      <button
        onClick={mode === 'generate' ? generate : verify}
        disabled={busy}
        style={{ width: '100%', marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: busy ? 'progress' : 'pointer', fontWeight: 600, opacity: busy ? 0.7 : 1 }}
      >
        {busy ? _(lang, 'Working…') : mode === 'generate' ? _(lang, 'Generate hash') : _(lang, 'Verify password')}
      </button>

      {error && (
        <div style={{ padding: 'var(--spacing-sm) var(--spacing-md)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', marginBottom: 'var(--spacing-md)', fontSize: '0.8125rem' }}>
          {error}
        </div>
      )}

      {hash && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{_(lang, 'Hash')}</span>
            <button onClick={() => copy(hash)} style={btn}>{_(lang, 'Copy')}</button>
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', wordBreak: 'break-all', marginBottom: 'var(--spacing-xs)' }}>
            {hash}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
            {_(lang, 'Length')}: {hash.length} · {_(lang, 'Took')}: {timing} ms
          </div>
        </div>
      )}

      {verifyResult !== null && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)' }}>
          <strong style={{ color: verifyResult ? 'var(--color-primary)' : 'var(--color-error)' }}>
            {verifyResult ? _(lang, 'Password matches this hash') : _(lang, 'Password does not match this hash')}
          </strong>
          {timing !== null && (
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              {_(lang, 'Took')}: {timing} ms
            </div>
          )}
        </div>
      )}

      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-sm)' }}>
        {_(lang, 'Store the entire hash string including the version prefix, cost and salt — bcrypt needs all of it to verify later.')}
      </div>
    </div>
  );
}