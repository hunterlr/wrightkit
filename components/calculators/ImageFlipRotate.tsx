'use client';
import { _ } from '@/lib/i18n';
import { useCallback, useEffect, useRef, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

type Op = 'rotate90' | 'rotate180' | 'rotate270' | 'flipH' | 'flipV';

/** Transforms applied to the source canvas, in the order the user clicked them. */
const OPS: Record<Op, { label: string; angle: number; fx: number; fy: number }> = {
  rotate90: { label: 'Rotate 90°', angle: 90, fx: 1, fy: 1 },
  rotate180: { label: 'Rotate 180°', angle: 180, fx: 1, fy: 1 },
  rotate270: { label: 'Rotate 270°', angle: 270, fx: 1, fy: 1 },
  flipH: { label: 'Flip horizontal', angle: 0, fx: -1, fy: 1 },
  flipV: { label: 'Flip vertical', angle: 0, fx: 1, fy: -1 },
};

export default function ImageFlipRotate({ lang, toolSlug: _toolSlug }: Props) {
  const source = useRef<HTMLCanvasElement | null>(null);
  const [ops, setOps] = useState<Op[]>([]);
  const [name, setName] = useState('');
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [mime, setMime] = useState('image/png');
  const [error, setError] = useState('');

  // Draw the current transform chain onto the visible preview canvas.
  const render = useCallback((src: HTMLCanvasElement, chain: Op[]) => {
    const target = document.getElementById('ifr-preview') as HTMLCanvasElement | null;
    if (!target) return;

    const quarterTurns = chain.reduce((a, op) => a + (OPS[op].angle / 90), 0) % 4;
    const swap = quarterTurns % 2 === 1;

    const w = swap ? src.height : src.width;
    const h = swap ? src.width : src.height;

    target.width = w;
    target.height = h;
    const ctx = target.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((quarterTurns * Math.PI) / 2);

    // Total mirror across both axes; one negative scale mirrors, two do not.
    let sx = 1;
    let sy = 1;
    for (const op of chain) { sx *= OPS[op].fx; sy *= OPS[op].fy; }
    ctx.scale(sx, sy);

    ctx.drawImage(src, -src.width / 2, -src.height / 2);
    ctx.restore();

    setDims({ w, h });
  }, []);

  // Clear any object URL still pointing at the previous file.
  useEffect(() => () => { if (source.current) source.current.width = 0; }, []);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError('');
    try {
      const img = await loadImage(f);
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('no 2d context');
      ctx.drawImage(img, 0, 0);
      source.current = c;
      setMime(f.type === 'image/jpeg' ? 'image/jpeg' : f.type === 'image/webp' ? 'image/webp' : 'image/png');
      setName(f.name.replace(/\.[^.]+$/, ''));
      setOps([]);
      render(c, []);
    } catch {
      setError(_(lang, 'Could not decode that image. PNG, JPEG, WebP and GIF are supported.'));
      setDims(null);
      setOps([]);
    }
  }

  function loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode failed')); };
      img.src = url;
    });
  }

  function apply(op: Op) {
    if (!source.current) return;
    const next = [...ops, op];
    setOps(next);
    render(source.current, next);
  }

  function undo() {
    if (!source.current) return;
    const next = ops.slice(0, -1);
    setOps(next);
    render(source.current, next);
  }

  function reset() {
    if (!source.current) return;
    setOps([]);
    render(source.current, []);
  }

  function download() {
    const target = document.getElementById('ifr-preview') as HTMLCanvasElement | null;
    if (!target || !dims) return;
    target.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const ext = mime === 'image/jpeg' ? 'jpg' : mime === 'image/webp' ? 'webp' : 'png';
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name || 'image'}-${ops.length ? ops.join('-') : 'original'}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
    }, mime, 0.92);
  }

  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };
  const btnStyle: React.CSSProperties = { padding: '0.4rem 0.9rem', cursor: 'pointer', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'transparent', color: 'var(--color-text)', fontWeight: 600 };

  return (
    <div>
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Image Flip and Rotate')}</h2>

        <label htmlFor="ifr-file" style={labelStyle}>{_(lang, 'Choose an image')}</label>
        <input id="ifr-file" type="file" accept="image/*" onChange={onFile} style={inputStyle} />

        {error && <p style={{ color: 'var(--color-error, #dc2626)', fontSize: '0.875rem', marginTop: 'var(--spacing-xs)' }}>{error}</p>}

        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap', margin: 'var(--spacing-md) 0' }}>
          {(Object.keys(OPS) as Op[]).map((op) => (
            <button key={op} type="button" onClick={() => apply(op)} disabled={!dims} style={{ ...btnStyle, opacity: dims ? 1 : 0.5, cursor: dims ? 'pointer' : 'not-allowed' }}>
              {_(lang, OPS[op].label)}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap', marginBottom: 'var(--spacing-md)' }}>
          <button type="button" onClick={undo} disabled={ops.length === 0} style={{ ...btnStyle, opacity: ops.length ? 1 : 0.5 }}>{_(lang, 'Undo last')}</button>
          <button type="button" onClick={reset} disabled={ops.length === 0} style={{ ...btnStyle, opacity: ops.length ? 1 : 0.5 }}>{_(lang, 'Reset')}</button>
          <button type="button" onClick={download} disabled={!dims} style={{
            ...btnStyle, background: 'var(--color-primary)', color: '#fff', border: 'none',
            opacity: dims ? 1 : 0.5, cursor: dims ? 'pointer' : 'not-allowed',
          }}>{_(lang, 'Download')}</button>
        </div>

        <div style={{
          minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)',
          border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'auto',
        }}>
          <canvas id="ifr-preview" style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain' }} />
        </div>

        {dims && (
          <p style={{ marginTop: 'var(--spacing-sm)', color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontFamily: 'var(--font-mono)' }}>
            {dims.w} × {dims.h} px
            {ops.length > 0 && <> — {_(lang, 'operations')}: {ops.map((o) => _(lang, OPS[o].label)).join(' → ')}</>}
          </p>
        )}

        <p style={{ marginTop: 'var(--spacing-lg)', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
          {_(lang, 'Operations apply in the order you click them, and you can undo one at a time. Rotating by an odd multiple of 90 degrees swaps width and height, because the image ends up on its side. The file is decoded and redrawn entirely in your browser and never leaves the page.')}
        </p>
      </div>
    </div>
  );
}