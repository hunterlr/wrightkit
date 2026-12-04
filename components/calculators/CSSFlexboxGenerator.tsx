'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function CSSFlexboxGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [direction, setDirection] = useState('row');
  const [justify, setJustify] = useState('center');
  const [align, setAlign] = useState('center');
  const [wrap, setWrap] = useState('nowrap');
  const [gap, setGap] = useState(12);
  const [itemCount, setItemCount] = useState(4);

  const cssCode = `display: flex;
flex-direction: ${direction};
justify-content: ${justify};
align-items: ${align};
flex-wrap: ${wrap};
gap: ${gap}px;`;

  const items = Array.from({ length: itemCount }, (_, i) => i + 1);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CSS Flexbox Generator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Direction')}</label>
          <select value={direction} onChange={e => setDirection(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="row">{_(lang, 'Row')}</option>
            <option value="row-reverse">{_(lang, 'Row Reverse')}</option>
            <option value="column">{_(lang, 'Column')}</option>
            <option value="column-reverse">{_(lang, 'Column Reverse')}</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Justify')}</label>
          <select value={justify} onChange={e => setJustify(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="flex-start">{_(lang, 'Start')}</option>
            <option value="center">{_(lang, 'Center')}</option>
            <option value="flex-end">{_(lang, 'End')}</option>
            <option value="space-between">{_(lang, 'Space Between')}</option>
            <option value="space-around">{_(lang, 'Space Around')}</option>
            <option value="space-evenly">{_(lang, 'Space Evenly')}</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Align')}</label>
          <select value={align} onChange={e => setAlign(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="flex-start">{_(lang, 'Start')}</option>
            <option value="center">{_(lang, 'Center')}</option>
            <option value="flex-end">{_(lang, 'End')}</option>
            <option value="stretch">{_(lang, 'Stretch')}</option>
            <option value="baseline">{_(lang, 'Baseline')}</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Wrap')}</label>
          <select value={wrap} onChange={e => setWrap(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="nowrap">{_(lang, 'No Wrap')}</option>
            <option value="wrap">{_(lang, 'Wrap')}</option>
            <option value="wrap-reverse">{_(lang, 'Wrap Reverse')}</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Gap')}: {gap}px</label>
          <input type="range" min="0" max="48" value={gap} onChange={e => setGap(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Items')}: {itemCount}</label>
          <input type="range" min="2" max="8" value={itemCount} onChange={e => setItemCount(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: direction.includes('column') ? 'column' : 'row', justifyContent: justify, alignItems: align, flexWrap: wrap as "nowrap" | "wrap" | "wrap-reverse", gap: `${gap}px`, minHeight: '100px', padding: 'var(--spacing-md)', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border)', marginBottom: 'var(--spacing-md)' }}>
        {items.map(n => (
          <div key={n} style={{ width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-sm)', fontWeight: 700, fontSize: '0.875rem' }}>{n}</div>
        ))}
      </div>
      <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>CSS:</div>
        <pre style={{ fontSize: '0.8rem', color: 'var(--color-primary)', whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontFamily: 'monospace', margin: 0 }}>{cssCode}</pre>
      </div>
    </div>
  );
}
