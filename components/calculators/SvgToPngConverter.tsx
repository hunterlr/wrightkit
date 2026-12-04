'use client';
import { _ } from '@/lib/i18n';
import { useState, useRef } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function SvgToPngConverter({ lang, toolSlug: _t }: Props) {
  const [svgCode, setSvgCode] = useState('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><circle cx="100" cy="100" r="80" fill="#3498db"/></svg>');
  const [width, setWidth] = useState(400);
  const [height, setHeight] = useState(400);
  const [status, setStatus] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  function convert() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    const blob = new Blob([svgCode], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      setStatus( _(lang, 'Conversion complete, ready to download') );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setStatus( _(lang, 'SVG parse error') );
    };
    img.src = url;
  }

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'converted.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return (
    <div>
      <textarea value={svgCode} onChange={e => setSvgCode(e.target.value)} style={{ width: '100%', minHeight: 100, padding: 'var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical' }} />
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', margin: 'var(--spacing-md) 0' }}>
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Width') }</label>
          <input type="number" value={width} onChange={e => setWidth(Number(e.target.value))} style={{ width: 80, padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }} />
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Height') }</label>
          <input type="number" value={height} onChange={e => setHeight(Number(e.target.value))} style={{ width: 80, padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }} />
        </div>
        <button onClick={convert} style={{ alignSelf: 'flex-end', padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Convert') }</button>
        <button onClick={download} style={{ alignSelf: 'flex-end', padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-secondary, #27ae60)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Download') }</button>
      </div>
      {status && <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-sm)' }}>{status}</div>}
      <canvas ref={canvasRef} style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', maxWidth: '100%' }} />
    </div>
  );
}
