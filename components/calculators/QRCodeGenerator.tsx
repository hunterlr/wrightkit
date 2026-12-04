'use client';
import { _ } from '@/lib/i18n';
import { useState, useCallback } from 'react';
import Image from 'next/image';
import QRCode from 'qrcode';

interface Props { lang: string; toolSlug: string; }

export default function QRCodeGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('https://example.com');
  const [size, setSize] = useState(200);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [error, setError] = useState('');

  const generate = useCallback(async () => {
    if (!text) return;
    setError('');
    try {
      const url = await QRCode.toDataURL(text, {
        width: size,
        margin: 2,
        color: { dark: '#000000', light: '#ffffff' },
      });
      setQrDataUrl(url);
    } catch (err: any) {
      setError(err.message || 'Failed to generate QR code');
    }
  }, [text, size]);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'QR Code Generator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Content')}</label>
          <input type="text" value={text} onChange={e => setText(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Size (px)')}</label>
          <input type="number" value={size} onChange={e => setSize(parseInt(e.target.value) || 200)} min="100" max="1000" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <button onClick={generate} style={{ width: '100%', marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Generate QR Code')}</button>
      {error && (
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-error-light)', borderRadius: 'var(--radius-md)', color: 'var(--color-error)' }}>
          {error}
        </div>
      )}
      {qrDataUrl && (
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <Image src={qrDataUrl} alt="QR Code" width={size} height={size} style={{ maxWidth: '100%', borderRadius: 'var(--radius-sm)' }} />
        </div>
      )}
    </div>
  );
}
