'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function CssBorderRadiusGenerator({ lang, toolSlug: _t }: Props) {
  const [tl, setTl] = useState(16);
  const [tr, setTr] = useState(16);
  const [br, setBr] = useState(16);
  const [bl, setBl] = useState(16);
  const [link, setLink] = useState(true);

  const sync = (val: number) => { setTl(val); setTr(val); setBr(val); setBl(val); };
  const radius = link ? `${tl}px` : `${tl}px ${tr}px ${br}px ${bl}px`;
  const css = `border-radius: ${radius};`;

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CSS Border Radius Generator')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Top Left')}</span><span>{tl}px</span></div>
          <input type="range" min="0" max="100" value={tl} onChange={e => link ? sync(Number(e.target.value)) : setTl(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Top Right')}</span><span>{tr}px</span></div>
          <input type="range" min="0" max="100" value={tr} onChange={e => link ? sync(Number(e.target.value)) : setTr(Number(e.target.value))} disabled={link} style={{ width: '100%', opacity: link ? 0.5 : 1 }} />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Bottom Left')}</span><span>{bl}px</span></div>
          <input type="range" min="0" max="100" value={bl} onChange={e => link ? sync(Number(e.target.value)) : setBl(Number(e.target.value))} disabled={link} style={{ width: '100%', opacity: link ? 0.5 : 1 }} />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '2px' }}><span>{_(lang, 'Bottom Right')}</span><span>{br}px</span></div>
          <input type="range" min="0" max="100" value={br} onChange={e => link ? sync(Number(e.target.value)) : setBr(Number(e.target.value))} disabled={link} style={{ width: '100%', opacity: link ? 0.5 : 1 }} />
        </div>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', fontSize: '0.8rem', marginBottom: 'var(--spacing-md)', cursor: 'pointer' }}>
        <input type="checkbox" checked={link} onChange={e => { setLink(e.target.checked); if (e.target.checked) sync(tl); }} />
        {_(lang, 'Link corners')}
      </label>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 'var(--spacing-xl)', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginBottom: 'var(--spacing-md)' }}>
        <div style={{ width: '120px', height: '120px', background: 'var(--color-primary)', borderRadius: radius }} />
      </div>
      <pre style={{ padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.75rem', overflow: 'auto' }}>{css}</pre>
    </div>
  );
}
