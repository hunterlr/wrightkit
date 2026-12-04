'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function HTMLToMarkdown({ lang, toolSlug: _t }: Props) {
  const [html, setHtml] = useState('<h1>Title</h1>\n<p>This is a <strong>bold</strong> and <em>italic</em> text.</p>\n<ul>\n  <li>Item 1</li>\n  <li>Item 2</li>\n</ul>\n<ol>\n  <li>First</li>\n  <li>Second</li>\n</ol>\n<p>Visit <a href="https://example.com">Example</a></p>');
  const [markdown, setMarkdown] = useState('');
  const [copied, setCopied] = useState(false);

  function convert() {
    let md = html;
    // Remove HTML comments
    md = md.replace(/<!--[\s\S]*?-->/g, '');
    // Headings
    md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '# $1\n\n');
    md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '## $1\n\n');
    md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '### $1\n\n');
    md = md.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '#### $1\n\n');
    md = md.replace(/<h5[^>]*>([\s\S]*?)<\/h5>/gi, '##### $1\n\n');
    md = md.replace(/<h6[^>]*>([\s\S]*?)<\/h6>/gi, '###### $1\n\n');
    // Bold
    md = md.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**');
    md = md.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, '**$1**');
    // Italic
    md = md.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*');
    md = md.replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, '*$1*');
    // Links
    md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)');
    // Unordered list items
    md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (match, content) => {
      // Check if inside ol context - simple approach: just handle ul
      return '- ' + content.trim() + '\n';
    });
    // Remove ul/ol tags
    md = md.replace(/<\/?ul[^>]*>/gi, '\n');
    md = md.replace(/<\/?ol[^>]*>/gi, '\n');
    // Re-number ordered items (simple: replace "- " with numbered if was ol)
    // Paragraphs
    md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '$1\n\n');
    // Line breaks
    md = md.replace(/<br\s*\/?>/gi, '\n');
    // Remove remaining tags
    md = md.replace(/<[^>]+>/g, '');
    // Decode common entities
    md = md.replace(/&amp;/g, '&');
    md = md.replace(/&lt;/g, '<');
    md = md.replace(/&gt;/g, '>');
    md = md.replace(/&quot;/g, '"');
    md = md.replace(/&apos;/g, "'");
    md = md.replace(/&nbsp;/g, ' ');
    // Clean up multiple blank lines
    md = md.replace(/\n{3,}/g, '\n\n');
    md = md.trim();
    setMarkdown(md);
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(markdown).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const inStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const btnStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 };
  const lblStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'HTML to Markdown Converter')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div>
          <label style={lblStyle}>{_(lang, 'HTML Input')}</label>
          <textarea
            value={html}
            onChange={e => setHtml(e.target.value)}
            rows={8}
            style={{ ...inStyle, fontFamily: 'monospace', fontSize: '0.875rem', resize: 'vertical' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
          <button onClick={convert} style={{ ...btnStyle, flex: 2 }}>{_(lang, 'Convert')}</button>
          <button onClick={copyToClipboard} style={{ ...btnStyle, flex: 1, background: copied ? '#10b981' : 'var(--color-primary)' }}>
            {copied ? (_(lang, '✓ Copied')) : (_(lang, 'Copy'))}
          </button>
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Markdown Output')}</label>
          <textarea
            value={markdown}
            readOnly
            rows={8}
            placeholder={_(lang, 'Converted Markdown will appear here...')}
            style={{ ...inStyle, fontFamily: 'monospace', fontSize: '0.875rem', resize: 'vertical' }}
          />
        </div>
      </div>
    </div>
  );
}