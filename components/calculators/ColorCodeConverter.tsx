'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return isNaN(r) ? null : { r, g, b };
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export default function ColorCodeConverter({ lang }: Props) {
  const [hex, setHex] = useState('#3498db');
  const [alpha, setAlpha] = useState(100);
  const rgb = hexToRgb(hex);
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;
  const a = alpha / 100;
  const alphaByte = Math.round(a * 255).toString(16).padStart(2, '0');
  const outputs: { label: string; value: string }[] = rgb && hsl ? [
    { label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: 'RGBA', value: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a.toFixed(2)})` },
    { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { label: 'HSLA', value: `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${a.toFixed(2)})` },
    { label: 'HEX8', value: `${hex.toUpperCase()}${alphaByte.toUpperCase()}` },
  ] : [];

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Color Code Converter')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>HEX</label>
          <div style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'center' }}>
            <input type="color" value={hex} onChange={e => setHex(e.target.value)} style={{ width: '48px', height: '48px', border: 'none', cursor: 'pointer' }} />
            <input value={hex} onChange={e => setHex(e.target.value)} style={{ flex: 1, padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace' }} />
          </div>
        </div>
        <div style={{ height: '60px', borderRadius: 'var(--radius-md)', background: rgb ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a})` : hex, border: '1px solid var(--color-border)' }} />
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>
            <span>{_(lang, 'Alpha')}</span><span style={{ fontFamily: 'monospace' }}>{alpha}%</span>
          </div>
          <input type="range" min={0} max={100} value={alpha} onChange={e => setAlpha(+e.target.value)} style={{ width: '100%', accentColor: 'var(--color-primary)' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
          {outputs.map(o => (
            <div key={o.label} style={{ padding: 'var(--spacing-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{o.label}</div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.9rem', wordBreak: 'break-all' }}>{o.value}</div>
              <ResultActions><CopyButton lang={lang} text={o.value} /></ResultActions>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}