'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function HtmlBeautifier({ lang, toolSlug: _toolSlug }: Props) {
  const [html, setHtml] = useState('');
  const [indent, setIndent] = useState('2');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const beautify = () => {
    try {
      const indentSize = parseInt(indent) || 2;
      const spaces = ' '.repeat(indentSize);
      let result = '';
      let depth = 0;
      const tokens = html.replace(/>\s+</g, '><').replace(/></g, '>\n<').split('\n');
      tokens.forEach(token => {
        const trimmed = token.trim();
        if (!trimmed) return;
        if (trimmed.match(/^<\//)) depth = Math.max(0, depth - 1);
        result += spaces.repeat(depth) + trimmed + '\n';
        if (trimmed.match(/^<(div|p|ul|ol|li|table|tr|td|th|head|body|html|section|article|nav|header|footer|form|input|select|textarea|h[1-6]|span|a|img|script|style|link|meta|br|hr)[\s>]/i) && !trimmed.match(/\/>$/) && !trimmed.match(/<\//)) depth++;
      });
      setOutput(result.trim());
      setError('');
    } catch (e) {
      setError(_(lang, 'Failed to format'));
    }
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'HTML Beautifier')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'HTML Code')}</label>
        <textarea value={html} onChange={e => setHtml(e.target.value)} rows={6} placeholder={_(lang, 'Paste HTML code...')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.9rem', fontFamily: '"Courier New", monospace', resize: 'vertical' }} />
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.75rem' }}>{_(lang, 'Indent Size')}</label>
          <select value={indent} onChange={e => setIndent(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }}>
            <option value="2">2</option>
            <option value="4">4</option>
            <option value="8">8</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'end' }}>
          <button onClick={beautify} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            {_(lang, 'Beautify')}
          </button>
        </div>
      </div>
      {error && <div style={{ padding: 'var(--spacing-sm)', background: '#fef2f2', borderRadius: 'var(--radius-sm)', color: '#dc2626', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>{error}</div>}
      {output && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontFamily: '"Courier New", monospace', fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--color-text)', whiteSpace: 'pre-wrap' }}>{output}</div>
        </div>
      )}
    </div>
  );
}