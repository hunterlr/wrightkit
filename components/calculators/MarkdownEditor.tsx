'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function MarkdownEditor({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('# Hello Markdown\n\nThis is **bold** and *italic* text.\n\n- Item 1\n- Item 2\n- Item 3');
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');

  const getPreview = (md: string) => {
    return md
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
      .replace(/\n\n/g, '<br/><br/>');
  };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Markdown Editor')}</h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setTab('edit')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: tab === 'edit' ? 'var(--color-primary)' : 'var(--color-bg)', color: tab === 'edit' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem' }}>{_(lang, 'Edit')}</button>
        <button onClick={() => setTab('preview')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: tab === 'preview' ? 'var(--color-primary)' : 'var(--color-bg)', color: tab === 'preview' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem' }}>{_(lang, 'Preview')}</button>
      </div>
      {tab === 'edit' ? (
        <textarea value={input} onChange={e => setInput(e.target.value)} style={{ width: '100%', minHeight: '200px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box' }} />
      ) : (
        <div dangerouslySetInnerHTML={{ __html: getPreview(input) }} style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', minHeight: '200px', fontSize: '0.9rem', lineHeight: '1.6' }} />
      )}
      <ResultActions>
        <CopyButton lang={lang} text={input} label="Copy Markdown" />
        <CopyButton lang={lang} text={getPreview(input)} label="Copy HTML" />
      </ResultActions>
    </div>
  );
}
