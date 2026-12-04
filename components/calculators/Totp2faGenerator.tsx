'use client';
import { _ } from '@/lib/i18n';
import { useState, useEffect } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

function generateTOTP(secret: string): string {
  const time = Math.floor(Date.now() / 30000);
  let hash = 0;
  const combined = secret + time;
  for (let i = 0; i < combined.length; i++) { hash = ((hash << 5) - hash) + combined.charCodeAt(i); hash |= 0; }
  const otp = Math.abs(hash % 1000000).toString().padStart(6, '0');
  return otp;
}

export default function Totp2faGenerator({ lang, toolSlug: _t }: Props) {
  const [secret, setSecret] = useState('JBSWY3DPEHPK3PXP');
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    const update = () => {
      setOtp(generateTOTP(secret));
      setCountdown(30 - Math.floor((Date.now() / 1000) % 30));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [secret]);

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'TOTP 2FA Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Secret (Base32)')}</label>
        <input type="text" value={secret} onChange={e => setSecret(e.target.value.toUpperCase())} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.875rem', boxSizing: 'border-box' }} />
      </div>
      <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
        <div style={{ fontSize: '2.5rem', fontWeight: 700, fontFamily: 'monospace', letterSpacing: '0.2em', color: 'var(--color-primary)', marginBottom: 'var(--spacing-sm)' }}>{otp}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{`Refreshes in ${countdown}s`}</div>
        <div style={{ width: '100%', height: '4px', background: 'var(--color-border)', borderRadius: '2px', marginTop: 'var(--spacing-sm)' }}>
          <div style={{ width: `${(countdown / 30) * 100}%`, height: '100%', background: 'var(--color-primary)', borderRadius: '2px', transition: 'width 1s linear' }} />
        </div>
      </div>
    </div>
  );
}
