'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, DownloadButton, ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const presets = [
  { name: 'Circle', path: 'circle(50% at 50% 50%)' },
  { name: 'Triangle', path: 'polygon(50% 0%, 0% 100%, 100% 100%)' },
  { name: 'Hexagon', path: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' },
  { name: 'Star', path: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' },
  { name: 'Arrow', path: 'polygon(50% 0%, 100% 50%, 75% 50%, 75% 100%, 25% 100%, 25% 50%, 0% 50%)' },
  { name: 'Rhombus', path: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
  { name: 'Frame', path: 'polygon(0% 0%, 0% 100%, 25% 100%, 25% 25%, 75% 25%, 75% 75%, 25% 75%, 25% 100%, 100% 100%, 100% 0%)' },
];

export default function CssClipPathGenerator({ lang, toolSlug: _t }: Props) {
  const [selected, setSelected] = useState(0);
  const [customPath, setCustomPath] = useState('');

  const clipPath = customPath || presets[selected].path;
  const css = `clip-path: ${clipPath};`;

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CSS Clip Path Generator')}</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        {presets.map((p, i) => (
          <button key={i} onClick={() => { setSelected(i); setCustomPath(''); }} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: selected === i && !customPath ? 'var(--color-primary)' : 'var(--color-bg)', color: selected === i && !customPath ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>{p.name}</button>
        ))}
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>{_(lang, 'Custom Path')}</label>
        <input type="text" value={customPath} onChange={e => setCustomPath(e.target.value)} placeholder="polygon(...)" style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.75rem', boxSizing: 'border-box' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 'var(--spacing-xl)', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginBottom: 'var(--spacing-md)' }}>
        <div style={{ width: '150px', height: '150px', background: 'linear-gradient(135deg, #667eea, #764ba2)', clipPath }} />
      </div>
      <pre style={{ padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.75rem', overflow: 'auto', whiteSpace: 'pre-wrap' }}>{css}</pre>
      <ResultActions>
        <CopyButton lang={lang} text={css} label="Copy CSS" />
        <DownloadButton lang={lang} filename="clip-path.css" mime="text/css" content={css} label="Download" />
      </ResultActions>
    </div>
  );
}
