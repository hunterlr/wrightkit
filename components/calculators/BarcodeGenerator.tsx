'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import { DownloadButton, ResultActions, downloadBlob } from './ResultActions';
import AdContainer from '@/components/AdContainer';
import { code39Modules, ean13Modules, modulesToSvg } from '@/lib/barcode';

interface Props { lang: string; toolSlug: string; }

const HEIGHT = 80;
const SCALE = 2;

export default function BarcodeGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [value, setValue] = useState('12345678');
  const [barcodeType, setBarcodeType] = useState('code39');

  const encoded = useMemo(() => {
    if (!value) return null;
    if (barcodeType === 'ean13') {
      const e = ean13Modules(value);
      return e ? { modules: e.modules, label: e.full } : null;
    }
    const m = code39Modules(value);
    return m ? { modules: m, label: value.toUpperCase() } : null;
  }, [value, barcodeType]);

  const svg = encoded
    ? modulesToSvg(encoded.modules, HEIGHT, SCALE, barcodeType === 'ean13' ? 11 : 10, barcodeType === 'ean13' ? 7 : 10)
    : '';

  const error = !value ? ''
    : encoded ? ''
    : barcodeType === 'ean13'
      ? _(lang, 'EAN-13 needs 12 digits, or 13 with a valid check digit')
      : _(lang, 'Code 39 accepts digits, uppercase letters, space and - . $ / + %');

  function downloadRaster(mime: 'image/png' | 'image/jpeg', ext: string) {
    if (!svg) return;
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width * 2;
      canvas.height = (HEIGHT + 24) * 2;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, HEIGHT * 2);
      ctx.fillStyle = '#000';
      ctx.font = '28px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(encoded?.label ?? '', canvas.width / 2, canvas.height - 12);
      canvas.toBlob(b => { if (b) downloadBlob(b, `barcode.${ext}`); }, mime, 0.95);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  const inputStyle = { width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', boxSizing: 'border-box' } as const;

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Barcode Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter Value')}</label>
        <input type="text" value={value} onChange={e => setValue(barcodeType === 'ean13' ? e.target.value.replace(/\D/g, '').slice(0, 13) : e.target.value.slice(0, 30))} placeholder={barcodeType === 'ean13' ? '590123412345' : 'ABC-1234'} style={{ ...inputStyle, fontFamily: 'monospace' }} />
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Type')}</label>
        <select value={barcodeType} onChange={e => setBarcodeType(e.target.value)} style={inputStyle}>
          <option value="code39">Code 39</option>
          <option value="ean13">EAN-13</option>
        </select>
      </div>
      {error && <div style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.8rem', color: 'var(--color-danger, #e74c3c)' }}>{error}</div>}
      {encoded && (
        <>
          <div style={{ padding: 'var(--spacing-lg)', background: '#fff', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', textAlign: 'center', overflowX: 'auto' }}>
            <img src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} alt={`${barcodeType} barcode ${encoded.label}`} style={{ maxWidth: '100%', height: 'auto' }} />
            <div style={{ marginTop: 'var(--spacing-sm)', fontFamily: '"Courier New", monospace', fontSize: '0.85rem', letterSpacing: '3px', color: '#000' }}>{encoded.label}</div>
            <div style={{ fontSize: '0.65rem', color: '#666', marginTop: 'var(--spacing-xs)' }}>{barcodeType === 'ean13' ? 'EAN-13' : 'CODE 39'}</div>
          </div>
          <ResultActions>
            <DownloadButton lang={lang} filename="barcode.svg" mime="image/svg+xml" content={svg} label="Download SVG" />
            <button type="button" onClick={() => downloadRaster('image/png', 'png')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>{_(lang, 'Download PNG')}</button>
            <button type="button" onClick={() => downloadRaster('image/jpeg', 'jpg')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>{_(lang, 'Download JPEG')}</button>
          </ResultActions>
        </>
      )}
    </div>
  );
}