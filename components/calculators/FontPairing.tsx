'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const pairings = [
  { heading: 'Playfair Display', body: 'Source Sans Pro', vibe: 'Elegant & Modern' },
  { heading: 'Montserrat', body: 'Open Sans', vibe: 'Clean & Professional' },
  { heading: 'Roboto Slab', body: 'Roboto', vibe: 'Tech & Modern' },
  { heading: 'Merriweather', body: 'Lato', vibe: 'Editorial & Classic' },
  { heading: 'Oswald', body: 'Quattrocento Sans', vibe: 'Bold & Minimal' },
  { heading: 'Poppins', body: 'Nunito', vibe: 'Friendly & Approachable' },
  { heading: 'Lora', body: 'Raleway', vibe: 'Sophisticated & Stylish' },
  { heading: 'Inter', body: 'IBM Plex Sans', vibe: 'Corporate & Neutral' },
];

export default function FontPairing({ lang, toolSlug: _t }: Props) {
  const [previewText, setPreviewText] = useState(_(lang, 'This is preview text. Great font pairings make design shine.'));
  const [selected, setSelected] = useState(0);
  const p = pairings[selected];

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Font Pairing Tool')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Preview Text')}</label>
        <textarea value={previewText} onChange={e => setPreviewText(e.target.value)} style={{ width: '100%', minHeight: '60px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', resize: 'vertical', boxSizing: 'border-box' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        {pairings.map((pair, i) => (
          <button key={i} onClick={() => setSelected(i)} style={{ padding: 'var(--spacing-sm)', border: `2px solid ${selected === i ? 'var(--color-primary)' : 'var(--color-border)'}`, borderRadius: 'var(--radius-sm)', background: selected === i ? 'var(--color-primary-light, #f0f7ff)' : 'var(--color-bg)', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{pair.vibe}</div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{pair.heading}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>+ {pair.body}</div>
          </button>
        ))}
      </div>
      <div style={{ padding: 'var(--spacing-lg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', background: 'var(--color-bg)' }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 'var(--spacing-sm)' }}>{previewText}</div>
        <div style={{ fontSize: '0.95rem', color: 'var(--color-text-secondary)' }}>{previewText}</div>
        <div style={{ marginTop: 'var(--spacing-sm)', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{_(lang, 'Heading')}: {p.heading} | {_(lang, 'Body')}: {p.body}</div>
      </div>
    </div>
  );
}