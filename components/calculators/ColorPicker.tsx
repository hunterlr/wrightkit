'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6; break;
      case gn: h = ((bn - rn) / d + 2) / 6; break;
      case bn: h = ((rn - gn) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h: number, s: number, l: number): string {
  const sn = s / 100, ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  const to = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

export default function ColorPicker({ lang, toolSlug: _toolSlug }: Props) {
  const [hex, setHex] = useState('#3b82f6');
  const [alpha, setAlpha] = useState(100);
  const rgb = hexToRgb(hex);
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;

  const alphaByte = Math.round((alpha / 100) * 255).toString(16).padStart(2, '0');
  const formats: { label: string; value: string }[] = rgb && hsl ? [
    { label: 'HEX', value: hex.toUpperCase() },
    { label: 'HEXA', value: `${hex.toUpperCase()}${alphaByte.toUpperCase()}` },
    { label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: 'RGBA', value: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(alpha / 100).toFixed(2)})` },
    { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
  ] : [];

  const harmonies: { label: string; offsets: number[] }[] = [
    { label: 'Complementary', offsets: [180] },
    { label: 'Analogous', offsets: [-30, 30] },
    { label: 'Triadic', offsets: [-120, 120] },
  ];

  const sliderRow = (label: string, value: number, max: number, onChange: (v: number) => void, background?: string) => (
    <div style={{ marginBottom: 'var(--spacing-sm)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>
        <span>{label}</span><span style={{ fontFamily: 'monospace' }}>{value}</span>
      </div>
      <input type="range" min={0} max={max} value={value} onChange={e => onChange(+e.target.value)} style={{ width: '100%', accentColor: 'var(--color-primary)', background }} />
    </div>
  );

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Color Picker')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '80px 1fr', marginBottom: 'var(--spacing-md)', alignItems: 'center' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Pick')}</label>
          <input type="color" value={hex} onChange={e => setHex(e.target.value)} style={{ width: '60px', height: '60px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'HEX Value')}</label>
          <input type="text" value={hex} onChange={e => { if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) setHex(e.target.value); }} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', fontFamily: 'monospace' }} />
        </div>
      </div>
      <div style={{ height: '50px', borderRadius: 'var(--radius-md)', background: `rgba(${rgb?.r ?? 0}, ${rgb?.g ?? 0}, ${rgb?.b ?? 0}, ${alpha / 100})`, marginBottom: 'var(--spacing-md)', border: '1px solid var(--color-border)', backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)', backgroundSize: '12px 12px', backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px' }} />
      {hsl && (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          {sliderRow(_(lang, 'Hue'), hsl.h, 360, v => setHex(hslToHex(v, hsl.s, hsl.l)), 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)')}
          {sliderRow(_(lang, 'Saturation'), hsl.s, 100, v => setHex(hslToHex(hsl.h, v, hsl.l)))}
          {sliderRow(_(lang, 'Lightness'), hsl.l, 100, v => setHex(hslToHex(hsl.h, hsl.s, v)))}
          {sliderRow(_(lang, 'Alpha'), alpha, 100, setAlpha)}
        </div>
      )}
      {formats.length > 0 && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-xs)' }}>
            {formats.map(f => (
              <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--color-text-secondary)', width: '48px', flexShrink: 0 }}>{f.label}</span>
                <code style={{ flex: 1, fontFamily: 'monospace', color: 'var(--color-primary)', fontWeight: 600, wordBreak: 'break-all' }}>{f.value}</code>
                <CopyButton lang={lang} text={f.value} />
              </div>
            ))}
          </div>
        </div>
      )}
      {hsl && (
        <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
          {harmonies.map(harm => (
            <div key={harm.label}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, harm.label)}</div>
              <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap' }}>
                {harm.offsets.map(off => {
                  const value = hslToHex((hsl.h + off + 360) % 360, hsl.s, hsl.l);
                  return (
                    <button key={off} type="button" onClick={() => setHex(value)} title={value} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                      <span style={{ width: '20px', height: '20px', borderRadius: 'var(--radius-sm)', background: value, border: '1px solid var(--color-border)' }} />
                      <span style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--color-text)' }}>{value.toUpperCase()}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
