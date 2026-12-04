'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function BoxShadowGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [offsetX, setOffsetX] = useState(4);
  const [offsetY, setOffsetY] = useState(4);
  const [blur, setBlur] = useState(10);
  const [spread, setSpread] = useState(0);
  const [color, setColor] = useState('#000000');
  const [opacity, setOpacity] = useState(20);
  const [inset, setInset] = useState(false);

  const shadowColor = `${color}${Math.round(opacity * 2.55).toString(16).padStart(2, '0')}`;
  const shadowValue = `${inset ? 'inset ' : ''}${offsetX}px ${offsetY}px ${blur}px ${spread}px ${shadowColor}`;

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Box Shadow Generator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Offset X')}: {offsetX}px</label>
          <input type="range" min="-50" max="50" value={offsetX} onChange={e => setOffsetX(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Offset Y')}: {offsetY}px</label>
          <input type="range" min="-50" max="50" value={offsetY} onChange={e => setOffsetY(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Blur')}: {blur}px</label>
          <input type="range" min="0" max="100" value={blur} onChange={e => setBlur(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Spread')}: {spread}px</label>
          <input type="range" min="-50" max="50" value={spread} onChange={e => setSpread(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Color')}</label>
          <input type="color" value={color} onChange={e => setColor(e.target.value)} style={{ width: '100%', height: '40px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Opacity')}: {opacity}%</label>
          <input type="range" min="0" max="100" value={opacity} onChange={e => setOpacity(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', cursor: 'pointer', padding: 'var(--spacing-sm)' }}>
            <input type="checkbox" checked={inset} onChange={e => setInset(e.target.checked)} />
            <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Inset')}</span>
          </label>
        </div>
      </div>
      <div style={{ height: '80px', background: '#fff', borderRadius: 'var(--radius-md)', boxShadow: shadowValue, marginBottom: 'var(--spacing-md)' }} />
      <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>CSS:</div>
        <code style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-primary)', wordBreak: 'break-all', fontFamily: 'monospace' }}>box-shadow: {shadowValue};</code>
      </div>
    </div>
  );
}
