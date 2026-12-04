'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, DownloadButton, ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

function hslToHex(h: number, s: number, l: number): string {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => { const k = (n + h / 30) % 12; const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1); return Math.round(255 * color).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function generatePalette(baseHue: number): string[] {
  return [hslToHex(baseHue, 70, 50), hslToHex((baseHue + 30) % 360, 60, 55), hslToHex((baseHue + 60) % 360, 65, 45), hslToHex((baseHue + 180) % 360, 55, 50), hslToHex((baseHue + 210) % 360, 50, 40)];
}

export default function ColorPaletteGenerator({ lang, toolSlug: _t }: Props) {
  const [hue, setHue] = useState(220);
  const [copiedIdx, setCopiedIdx] = useState(-1);
  const palette = generatePalette(hue);
  const copyColor = (color: string, idx: number) => { navigator.clipboard.writeText(color); setCopiedIdx(idx); setTimeout(() => setCopiedIdx(-1), 1500); };
  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Color Palette Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Base Hue')}: {hue}°</label>
        <input type="range" min="0" max="360" value={hue} onChange={e => setHue(Number(e.target.value))} style={{ width: '100%' }} />
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)' }}>
        {palette.map((color, i) => (
          <button key={i} onClick={() => copyColor(color, i)} style={{ flex: 1, height: '80px', background: color, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', position: 'relative' }}>
            <span style={{ position: 'absolute', bottom: '4px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.65rem', color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.5)', background: 'rgba(0,0,0,0.3)', padding: '1px 4px', borderRadius: '2px' }}>
              {copiedIdx === i ? (_(lang, 'Copied')) : color.toUpperCase()}
            </span>
          </button>
        ))}
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{_(lang, 'Click a swatch to copy its hex value')}</div>
      <ResultActions>
        <CopyButton lang={lang} text={palette.join(', ')} label="Copy result" />
        <DownloadButton lang={lang} filename="palette.css" mime="text/css" content={`:root {
${palette.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n')}
}`} label="CSS variables" />
        <DownloadButton lang={lang} filename="palette.scss" mime="text/plain" content={palette.map((c, i) => `$color-${i + 1}: ${c};`).join('\n')} label="SCSS" />
        <DownloadButton lang={lang} filename="palette-tailwind.js" mime="text/javascript" content={`module.exports = {
  theme: {
    extend: {
      colors: {
${palette.map((c, i) => `        brand${i + 1}: '${c}',`).join('\n')}
      },
    },
  },
};`} label="Tailwind config" />
      </ResultActions>
    </div>
  );
}