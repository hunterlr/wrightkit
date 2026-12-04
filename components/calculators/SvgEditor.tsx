'use client';
import { _ } from '@/lib/i18n';
import { useState, useRef } from 'react';
import { CopyButton, ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function SvgEditor({ lang, toolSlug: _t }: Props) {
  const [svgCode, setSvgCode] = useState('<circle cx="50" cy="50" r="40" fill="#3b82f6" />\n<rect x="70" y="20" width="40" height="40" fill="#6366f1" />');
  const [viewBox, setViewBox] = useState('0 0 150 100');
  const svgRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    const blob = new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n${svgCode}\n</svg>`], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'diagram.svg'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'SVG Online Editor')}</h3>
      <div style={{ marginBottom: 'var(--spacing-sm)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>viewBox</label>
        <input type="text" value={viewBox} onChange={e => setViewBox(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', boxSizing: 'border-box' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'SVG Code')}</label>
          <textarea value={svgCode} onChange={e => setSvgCode(e.target.value)} style={{ width: '100%', minHeight: '160px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem', fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }} />
        </div>
        <div ref={svgRef}>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Live Preview')}</label>
          <div style={{ width: '100%', minHeight: '160px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={`data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${svgCode}</svg>`)}}`} alt={_(lang, 'Live Preview')} style={{ maxWidth: '100%', maxHeight: '150px' }} />
          </div>
        </div>
      </div>
      <ResultActions>
        <button onClick={handleDownload} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', border: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--color-primary)', color: '#fff', cursor: 'pointer', fontSize: '0.75rem' }}>
          {_(lang, 'Download SVG')}
        </button>
        <CopyButton lang={lang} text={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">
${svgCode}
</svg>`} label="Copy SVG" />
      </ResultActions>
    </div>
  );
}