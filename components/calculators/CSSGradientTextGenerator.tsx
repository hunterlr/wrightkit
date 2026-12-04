'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function CSSGradientTextGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [color1, setColor1] = useState('#ff6b6b');
  const [color2, setColor2] = useState('#4ecdc4');
  const [color3, setColor3] = useState('#45b7d1');
  const [angle, setAngle] = useState(135);
  const [useColor3, setUseColor3] = useState(false);

  const gradientColors = useColor3 ? `${color1}, ${color2}, ${color3}` : `${color1}, ${color2}`;
  const cssCode = `background: linear-gradient(${angle}deg, ${gradientColors});
-webkit-background-clip: text;
-webkit-text-fill-color: transparent;
background-clip: text;`;

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CSS Gradient Text Generator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Primary')}</label>
          <input type="color" value={color1} onChange={e => setColor1(e.target.value)} style={{ width: '100%', height: '40px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Secondary')}</label>
          <input type="color" value={color2} onChange={e => setColor2(e.target.value)} style={{ width: '100%', height: '40px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Third')}</label>
          <input type="color" value={color3} onChange={e => setColor3(e.target.value)} disabled={!useColor3} style={{ width: '100%', height: '40px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: useColor3 ? 'pointer' : 'not-allowed', opacity: useColor3 ? 1 : 0.4 }} />
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', cursor: 'pointer' }}>
          <input type="checkbox" checked={useColor3} onChange={e => setUseColor3(e.target.checked)} />
          <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Use 3-color gradient')}</span>
        </label>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Angle')}: {angle}°</label>
          <input type="range" min="0" max="360" value={angle} onChange={e => setAngle(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
      </div>
      <div style={{ padding: 'var(--spacing-xl)', borderRadius: 'var(--radius-md)', textAlign: 'center', marginBottom: 'var(--spacing-md)' }}>
        <span style={{ fontSize: '2.5rem', fontWeight: 800, background: `linear-gradient(${angle}deg, ${gradientColors})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          {_(lang, 'Gradient Text')}
        </span>
      </div>
      <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>CSS:</div>
        <pre style={{ fontSize: '0.8rem', color: 'var(--color-primary)', whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontFamily: 'monospace', margin: 0 }}>{cssCode}</pre>
      </div>
    </div>
  );
}
