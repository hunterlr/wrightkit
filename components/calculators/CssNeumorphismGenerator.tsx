'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function CssNeumorphismGenerator({ lang, toolSlug: _t }: Props) {
  const [size, setSize] = useState(10);
  const [blur, setBlur] = useState(20);
  const [intensity, setIntensity] = useState(15);
  const [bgColor, setBgColor] = useState('#e0e5ec');

  const darkShadow = `rgba(163,177,198,${intensity / 100})`;
  const lightShadow = `rgba(255,255,255,${intensity / 100})`;
  const css = `background: ${bgColor};\nborder-radius: 16px;\nbox-shadow: ${size}px ${size}px ${blur}px ${darkShadow}, -${size}px -${size}px ${blur}px ${lightShadow};`;
  const insetCss = `background: ${bgColor};\nborder-radius: 16px;\nbox-shadow: inset ${size}px ${size}px ${blur}px ${darkShadow}, inset -${size}px -${size}px ${blur}px ${lightShadow};`;

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CSS Neumorphism Generator')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Size')}</span><span>{size}px</span></div>
          <input type="range" min="1" max="30" value={size} onChange={e => setSize(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Blur')}</span><span>{blur}px</span></div>
          <input type="range" min="1" max="50" value={blur} onChange={e => setBlur(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Intensity')}</span><span>{intensity}%</span></div>
          <input type="range" min="5" max="40" value={intensity} onChange={e => setIntensity(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'BG Color')}</label>
          <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ width: '36px', height: '30px', border: 'none', cursor: 'pointer' }} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '120px', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ width: '80px', height: '80px', background: bgColor, borderRadius: '16px', boxShadow: `${size}px ${size}px ${blur}px ${darkShadow}, -${size}px -${size}px ${blur}px ${lightShadow}` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '120px', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ width: '80px', height: '80px', background: bgColor, borderRadius: '16px', boxShadow: `inset ${size}px ${size}px ${blur}px ${darkShadow}, inset -${size}px -${size}px ${blur}px ${lightShadow}` }} />
        </div>
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Raised')}</div>
      <pre style={{ padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.7rem', overflow: 'auto', whiteSpace: 'pre-wrap', marginBottom: 'var(--spacing-sm)' }}>{css}</pre>
      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Inset')}</div>
      <pre style={{ padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.7rem', overflow: 'auto', whiteSpace: 'pre-wrap' }}>{insetCss}</pre>
    </div>
  );
}
