'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

const baseStyle = {
  padding: 'var(--spacing-xs) var(--spacing-md)',
  background: 'var(--color-bg)',
  color: 'var(--color-text)',
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-sm)',
  cursor: 'pointer',
  fontSize: '0.75rem',
  whiteSpace: 'nowrap',
} as const;

export function CopyButton({ lang, text, label = 'Copy' }: { lang: string; text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2000);
  }

  return (
    <button type="button" onClick={copy} disabled={!text} style={{ ...baseStyle, opacity: text ? 1 : 0.5, cursor: text ? 'pointer' : 'not-allowed' }}>
      {state === 'copied' ? _(lang, 'Copied!') : state === 'failed' ? _(lang, 'Clipboard unavailable') : _(lang, label)}
    </button>
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DownloadButton({ lang, filename, mime, content, label = 'Download' }: { lang: string; filename: string; mime: string; content: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => downloadBlob(new Blob([content], { type: mime }), filename)}
      disabled={!content}
      style={{ ...baseStyle, opacity: content ? 1 : 0.5, cursor: content ? 'pointer' : 'not-allowed' }}
    >
      {_(lang, label)}
    </button>
  );
}

export function ResultActions({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap', marginTop: 'var(--spacing-sm)' }}>{children}</div>;
}