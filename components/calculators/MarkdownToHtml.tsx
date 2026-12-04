'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, DownloadButton, ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

function markdownToHtml(md: string): string {
  let html = md;
  html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
  html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/`(.*?)`/g, '<code>$1</code>');
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');
  html = html.replace(/^- (.*$)/gm, '<li>$1</li>');
  html = html.replace(/^\d+\. (.*$)/gm, '<li>$1</li>');
  html = html.replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>');
  html = html.replace(/^---$/gm, '<hr />');
  html = html.replace(/\n/g, '<br />');
  return html;
}

export default function MarkdownToHtml({ lang, toolSlug: _toolSlug }: Props) {
  const [markdown, setMarkdown] = useState('# Hello\n\nThis is **bold** and *italic*.\n\n- Item 1\n- Item 2\n\n> A quote');
  const [mode, setMode] = useState<'html' | 'preview'>('html');

  const html = markdownToHtml(markdown);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Markdown to HTML')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)', alignItems: 'stretch' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
<label style={{ marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem', height: '1.25rem', lineHeight: '1.25rem' }}>{_(lang, 'Markdown Input')}</label>
          <textarea value={markdown} onChange={e => setMarkdown(e.target.value)} style={{ flex: 1, minHeight: '200px' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)', height: '1.25rem' }}>
            <label style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', lineHeight: '1.25rem' }}>{mode === 'html' ? (_(lang, 'HTML Output')) : (_(lang, 'Preview'))}</label>
            <button onClick={() => setMode(mode === 'html' ? 'preview' : 'html')} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>
              {mode === 'html' ? (_(lang, 'Preview')) : (_(lang, 'HTML'))}
            </button>
          </div>
          {mode === 'html' ? (
            <textarea value={html} readOnly style={{ flex: 1, minHeight: '200px', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', fontFamily: 'monospace', resize: 'vertical' }} />
          ) : (
            <div dangerouslySetInnerHTML={{ __html: html }} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', minHeight: '200px', overflow: 'auto', flex: 1, whiteSpace: 'pre-wrap', fontFamily: 'monospace' }} />
          )}
        </div>
      </div>
      <ResultActions>
        <CopyButton lang={lang} text={html} label="Copy HTML" />
        <DownloadButton lang={lang} filename="converted.html" mime="text/html" content={html} label="Download" />
      </ResultActions>
    </div>
  );
}
