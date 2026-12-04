'use client';
import { _ } from '@/lib/i18n';
import { useState, useCallback } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function PasswordGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = useCallback(() => {
    let chars = '';
    if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (numbers) chars += '0123456789';
    if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    if (!chars) return;
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(result);
    setCopied(false);
  }, [length, uppercase, lowercase, numbers, symbols]);

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Password Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Length')}: {length}</label>
        <input type="range" min="4" max="64" value={length} onChange={e => setLength(parseInt(e.target.value))} style={{ width: '100%' }} />
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-sm)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', cursor: 'pointer' }}>
          <input type="checkbox" checked={uppercase} onChange={e => setUppercase(e.target.checked)} />
          <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Uppercase (A-Z)')}</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', cursor: 'pointer' }}>
          <input type="checkbox" checked={lowercase} onChange={e => setLowercase(e.target.checked)} />
          <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Lowercase (a-z)')}</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', cursor: 'pointer' }}>
          <input type="checkbox" checked={numbers} onChange={e => setNumbers(e.target.checked)} />
          <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Numbers (0-9)')}</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', cursor: 'pointer' }}>
          <input type="checkbox" checked={symbols} onChange={e => setSymbols(e.target.checked)} />
          <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Symbols (!@#...)')}</span>
        </label>
      </div>
      <button onClick={generate} style={{ width: '100%', marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Generate Password')}</button>
      {password && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <code style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-primary)', wordBreak: 'break-all', fontFamily: 'monospace', flex: 1 }}>{password}</code>
            <button onClick={copyToClipboard} style={{ marginLeft: 'var(--spacing-sm)', padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
              {copied ? (_(lang, 'Copied!')) : (_(lang, 'Copy'))}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
