'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import { CopyButton, ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

function hexToRgb(hex: string) {
  const m = hex.replace('#', '').match(/.{1,2}/g);
  if (!m || m.length < 3) return null;
  return { r: parseInt(m[0], 16), g: parseInt(m[1], 16), b: parseInt(m[2], 16) };
}
function luminance(r: number, g: number, b: number) {
  const a = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}
function contrastRatio(c1: string, c2: string) {
  const rgb1 = hexToRgb(c1); const rgb2 = hexToRgb(c2);
  if (!rgb1 || !rgb2) return 0;
  const l1 = luminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = luminance(rgb2.r, rgb2.g, rgb2.b);
  const lighter = Math.max(l1, l2); const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export default function ColorContrastChecker({ lang, toolSlug: _t }: Props) {
  const [fg, setFg] = useState('#000000');
  const [bg, setBg] = useState('#ffffff');
  const ratio = useMemo(() => contrastRatio(fg, bg), [fg, bg]);
  const aaNormal = ratio >= 4.5; const aaaNormal = ratio >= 7;
  const aaLarge = ratio >= 3; const aaaLarge = ratio >= 4.5;

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Color Contrast Checker')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Foreground')}</label>
          <div style={{ display: 'flex', gap: 'var(--spacing-xs)' }}>
            <input type="color" value={fg} onChange={e => setFg(e.target.value)} style={{ width: '40px', height: '36px', border: 'none', cursor: 'pointer' }} />
            <input type="text" value={fg} onChange={e => setFg(e.target.value)} style={{ flex: 1, padding: 'var(--spacing-xs) var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace' }} />
          </div>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Background')}</label>
          <div style={{ display: 'flex', gap: 'var(--spacing-xs)' }}>
            <input type="color" value={bg} onChange={e => setBg(e.target.value)} style={{ width: '40px', height: '36px', border: 'none', cursor: 'pointer' }} />
            <input type="text" value={bg} onChange={e => setBg(e.target.value)} style={{ flex: 1, padding: 'var(--spacing-xs) var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace' }} />
          </div>
        </div>
      </div>
      <div style={{ padding: 'var(--spacing-lg)', background: bg, borderRadius: 'var(--radius-md)', textAlign: 'center', marginBottom: 'var(--spacing-md)', border: '1px solid var(--color-border)' }}>
        <span style={{ color: fg, fontSize: '1.5rem', fontWeight: 700 }}>{_(lang, 'Sample Text')}</span>
      </div>
      <ResultActions>
        <button type="button" onClick={() => { const f = fg; setFg(bg); setBg(f); }} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>{_(lang, 'Swap')}</button>
        <CopyButton lang={lang} text={`${fg} on ${bg} — contrast ratio ${ratio.toFixed(2)}:1 · AA normal ${aaNormal ? 'pass' : 'fail'} · AAA normal ${aaaNormal ? 'pass' : 'fail'}`} label="Copy result" />
      </ResultActions>
      <div style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 700, marginBottom: 'var(--spacing-sm)' }}>{ratio.toFixed(2)}:1</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-xs)', fontSize: '0.8rem' }}>
        <div style={{ padding: 'var(--spacing-xs)', background: aaNormal ? '#e6f4ea' : '#fce8e6', borderRadius: 'var(--radius-sm)' }}>AA Normal: {aaNormal ? '✓ Pass' : '✗ Fail'}</div>
        <div style={{ padding: 'var(--spacing-xs)', background: aaaNormal ? '#e6f4ea' : '#fce8e6', borderRadius: 'var(--radius-sm)' }}>AAA Normal: {aaaNormal ? '✓ Pass' : '✗ Fail'}</div>
        <div style={{ padding: 'var(--spacing-xs)', background: aaLarge ? '#e6f4ea' : '#fce8e6', borderRadius: 'var(--radius-sm)' }}>AA Large: {aaLarge ? '✓ Pass' : '✗ Fail'}</div>
        <div style={{ padding: 'var(--spacing-xs)', background: aaaLarge ? '#e6f4ea' : '#fce8e6', borderRadius: 'var(--radius-sm)' }}>AAA Large: {aaaLarge ? '✓ Pass' : '✗ Fail'}</div>
      </div>
    </div>
  );
}