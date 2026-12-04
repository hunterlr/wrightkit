'use client';
import { useState } from 'react';
import { _ } from '@/lib/i18n';

interface Props {
  text: string;
  lang: string;
  /** max lines before clamping, default 2 */
  lines?: number;
}

export default function CollapsibleText({ text, lang, lines = 2 }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <p
        style={{
          fontSize: '1rem',
          maxWidth: '760px',
          margin: 0,
          display: '-webkit-box',
          WebkitLineClamp: open ? undefined : lines,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          color: 'var(--color-text-secondary)',
          lineHeight: 1.6,
        }}
      >
        {text}
      </p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--color-primary)',
          cursor: 'pointer',
          fontSize: '0.875rem',
          fontWeight: 600,
          padding: 'var(--spacing-xs) 0',
          marginTop: 'var(--spacing-xs)',
        }}
      >
        {open ? _(lang, 'Show Less') : _(lang, 'Read More')} {open ? '▲' : '▼'}
      </button>
    </div>
  );
}
