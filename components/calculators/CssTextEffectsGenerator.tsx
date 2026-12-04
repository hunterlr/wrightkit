'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const effects = [
  { name: 'Glow', style: 'text-shadow: 0 0 10px var(--color-primary), 0 0 20px var(--color-primary);' },
  { name: 'Outline', style: '-webkit-text-stroke: 1px var(--color-text); color: transparent;' },
  { name: 'Gradient', style: 'background: linear-gradient(90deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent;' },
  { name: 'Retro', style: 'text-shadow: 3px 3px 0 var(--color-primary), 6px 6px 0 rgba(0,0,0,0.1);' },
  { name: 'Neon', style: 'text-shadow: 0 0 5px #fff, 0 0 10px #fff, 0 0 20px var(--color-primary), 0 0 40px var(--color-primary);' },
  { name: '3D', style: 'text-shadow: 1px 1px 0 #ccc, 2px 2px 0 #bbb, 3px 3px 0 #aaa, 4px 4px 5px rgba(0,0,0,0.2);' },
];

export default function CssTextEffectsGenerator({ lang, toolSlug: _t }: Props) {
  const [text, setText] = useState('WrightKit');
  const [selected, setSelected] = useState(0);
  const [color, setColor] = useState('#667eea');

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CSS Text Effects Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter Text')}</label>
        <input type="text" value={text} onChange={e => setText(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', boxSizing: 'border-box' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        {effects.map((fx, i) => (
          <button key={i} onClick={() => setSelected(i)} style={{ padding: 'var(--spacing-sm)', border: `2px solid ${selected === i ? 'var(--color-primary)' : 'var(--color-border)'}`, borderRadius: 'var(--radius-sm)', background: selected === i ? 'var(--color-primary-light, #f0f7ff)' : 'var(--color-bg)', cursor: 'pointer', fontSize: '0.75rem' }}>{fx.name}</button>
        ))}
      </div>
      <div style={{ padding: 'var(--spacing-xl)', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)', textAlign: 'center', marginBottom: 'var(--spacing-md)', border: '1px solid var(--color-border)' }}>
        <span style={{ fontSize: '2rem', fontWeight: 700, ...Object.fromEntries(effects[selected].style.split(';').filter(s => s.trim()).map(s => { const [k, v] = s.split(':'); return [k.trim(), v.trim()]; })) }}>{text || 'Preview'}</span>
      </div>
      <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.75rem', overflow: 'auto' }}>
        {effects[selected].style}
      </div>
    </div>
  );
}
