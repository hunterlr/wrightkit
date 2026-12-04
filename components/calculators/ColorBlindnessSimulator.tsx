'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, DownloadButton, ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const types = [
  { id: 'protanopia', name: 'Protanopia', zh: '红色盲' },
  { id: 'deuteranopia', name: 'Deuteranopia', zh: '绿色盲' },
  { id: 'tritanopia', name: 'Tritanopia', zh: '蓝色盲' },
  { id: 'achromatopsia', name: 'Achromatopsia', zh: '全色盲' },
];

function simulate(hex: string, type: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  let nr = r, ng = g, nb = b;
  if (type === 'protanopia') { nr = 0.567 * r + 0.433 * g; ng = 0.558 * r + 0.442 * g; nb = 0.242 * g + 0.758 * b; }
  else if (type === 'deuteranopia') { nr = 0.625 * r + 0.375 * g; ng = 0.7 * r + 0.3 * g; nb = 0.3 * g + 0.7 * b; }
  else if (type === 'tritanopia') { nr = 0.95 * r + 0.05 * g; ng = 0.433 * g + 0.567 * b; nb = 0.475 * g + 0.525 * b; }
  else if (type === 'achromatopsia') { const gray = 0.299 * r + 0.587 * g + 0.114 * b; nr = ng = nb = gray; }
  return `#${Math.round(nr).toString(16).padStart(2, '0')}${Math.round(ng).toString(16).padStart(2, '0')}${Math.round(nb).toString(16).padStart(2, '0')}`;
}

export default function ColorBlindnessSimulator({ lang, toolSlug: _t }: Props) {
  const [color, setColor] = useState('#e74c3c');
  const [type, setType] = useState('deuteranopia');

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Color Blindness Simulator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Select Color')}</label>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'center' }}>
          <input type="color" value={color} onChange={e => setColor(e.target.value)} style={{ width: '48px', height: '40px', border: 'none', cursor: 'pointer' }} />
          <input type="text" value={color} onChange={e => setColor(e.target.value)} style={{ padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.875rem', flex: 1 }} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        {types.map(t => (
          <button key={t.id} onClick={() => setType(t.id)} style={{ padding: 'var(--spacing-sm)', border: `2px solid ${type === t.id ? 'var(--color-primary)' : 'var(--color-border)'}`, borderRadius: 'var(--radius-sm)', background: type === t.id ? 'var(--color-primary-light, #f0f7ff)' : 'var(--color-bg)', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{_(lang, t.name)}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', marginTop: 'var(--spacing-xs)' }}>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: color, border: '1px solid var(--color-border)' }} />
              <span style={{ fontSize: '0.7rem' }}>→</span>
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: simulate(color, t.id), border: '1px solid var(--color-border)' }} />
            </div>
          </button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-xs)' }}>
        <div style={{ padding: 'var(--spacing-md)', background: color, borderRadius: 'var(--radius-sm)', textAlign: 'center', color: '#fff', fontSize: '0.8rem', fontWeight: 600 }}>{_(lang, 'Original')}</div>
        <div style={{ padding: 'var(--spacing-md)', background: simulate(color, type), borderRadius: 'var(--radius-sm)', textAlign: 'center', color: '#fff', fontSize: '0.8rem', fontWeight: 600 }}>{_(lang, 'Simulated')}</div>
      </div>
      <ResultActions>
        <CopyButton lang={lang} text={types.map(t => `${t.name}: ${simulate(color, t.id)}`).join('\n')} label="Copy result" />
        <DownloadButton lang={lang} filename="color-blindness-simulation.csv" mime="text/csv" content={`type,original,simulated
${types.map(t => `${t.name},${color},${simulate(color, t.id)}`).join('\n')}`} label="Download" />
      </ResultActions>
    </div>
  );
}
