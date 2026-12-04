'use client';

import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

export default function HexRgbConverter({ lang, toolSlug: _t }: Props) {
  const [mode, setMode] = useState<'hexToRgb' | 'rgbToHex'>('hexToRgb');
  const [hexInput, setHexInput] = useState('#FF5733');
  const [r, setR] = useState(255);
  const [g, setG] = useState(87);
  const [b, setB] = useState(51);
  const [result, setResult] = useState('rgb(255, 87, 51)');
  const [preview, setPreview] = useState('#FF5733');

  const hexToRgb = (hex: string) => {
    const clean = hex.replace('#', '');
    if (!/^[0-9A-Fa-f]{6}$/.test(clean)) return null;
    return {
      r: parseInt(clean.substring(0, 2), 16),
      g: parseInt(clean.substring(2, 4), 16),
      b: parseInt(clean.substring(4, 6), 16),
    };
  };

  const rgbToHexVal = (rv: number, gv: number, bv: number) => {
    return '#' + [rv, gv, bv].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('').toUpperCase();
  };

  const handleHexChange = (val: string) => {
    setHexInput(val);
    const rgb = hexToRgb(val);
    if (rgb) {
      setResult(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`);
      setPreview(val);
    } else {
      setResult(_(lang, 'Invalid HEX'));
    }
  };

  const handleRgbChange = (nr: number, ng: number, nb: number) => {
    setR(nr); setG(ng); setB(nb);
    const h = rgbToHexVal(nr, ng, nb);
    setResult(h);
    setPreview(h);
  };

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <div style={{ display: 'flex', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setMode('hexToRgb')} style={{ flex: 1, padding: 'var(--spacing-sm)', background: mode === 'hexToRgb' ? 'var(--color-primary)' : 'var(--color-bg)', color: mode === 'hexToRgb' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>
          HEX → RGB
        </button>
        <button onClick={() => setMode('rgbToHex')} style={{ flex: 1, padding: 'var(--spacing-sm)', background: mode === 'rgbToHex' ? 'var(--color-primary)' : 'var(--color-bg)', color: mode === 'rgbToHex' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>
          RGB → HEX
        </button>
      </div>

      {mode === 'hexToRgb' ? (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Enter HEX value')}</label>
          <input type="text" value={hexInput} onChange={e => handleHexChange(e.target.value)} placeholder="#FF5733"
            style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', boxSizing: 'border-box' }} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>R</label>
            <input type="number" min={0} max={255} value={r} onChange={e => handleRgbChange(+e.target.value, g, b)}
              style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>G</label>
            <input type="number" min={0} max={255} value={g} onChange={e => handleRgbChange(r, +e.target.value, b)}
              style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>B</label>
            <input type="number" min={0} max={255} value={b} onChange={e => handleRgbChange(r, g, +e.target.value)}
              style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', boxSizing: 'border-box' }} />
          </div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
        <div style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-sm)', background: preview, border: '1px solid var(--color-border)', flexShrink: 0 }} />
        <div style={{ flex: 1, padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '1rem' }}>
          {result}
        </div>
      </div>
      <ResultActions><CopyButton lang={lang} text={result} label="Copy result" /></ResultActions>
    </div>
  );
}
