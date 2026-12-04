'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function CssGlassmorphismGenerator({ lang, toolSlug: _t }: Props) {
  const [blur, setBlur] = useState(12);
  const [opacity, setOpacity] = useState(25);
  const [borderOpacity, setBorderOpacity] = useState(30);
  const [bgColor, setBgColor] = useState('#ffffff');

  const css = `background: ${bgColor}${Math.round(opacity * 2.55).toString(16).padStart(2, '0')};\nbackdrop-filter: blur(${blur}px);\n-webkit-backdrop-filter: blur(${blur}px);\nborder: 1px solid ${bgColor}${Math.round(borderOpacity * 2.55).toString(16).padStart(2, '0')};`;

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CSS Glassmorphism Generator')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Blur')}</span><span>{blur}px</span></div>
          <input type="range" min="0" max="40" value={blur} onChange={e => setBlur(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Opacity')}</span><span>{opacity}%</span></div>
          <input type="range" min="0" max="100" value={opacity} onChange={e => setOpacity(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Border Opacity')}</span><span>{borderOpacity}%</span></div>
          <input type="range" min="0" max="100" value={borderOpacity} onChange={e => setBorderOpacity(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
          <label style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Color')}</label>
          <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ width: '36px', height: '30px', border: 'none', cursor: 'pointer' }} />
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 'var(--spacing-xl)', background: 'linear-gradient(135deg, #667eea, #764ba2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginBottom: 'var(--spacing-md)' }}>
        <div style={{ width: '180px', height: '120px', background: `${bgColor}${Math.round(opacity * 2.55).toString(16).padStart(2, '0')}`, backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)`, border: `1px solid ${bgColor}${Math.round(borderOpacity * 2.55).toString(16).padStart(2, '0')}`, borderRadius: '12px' }} />
      </div>
      <pre style={{ padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.75rem', overflow: 'auto', whiteSpace: 'pre-wrap' }}>{css}</pre>
    </div>
  );
}
