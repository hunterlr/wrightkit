'use client';

import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function MetaTagGenerator({ lang, toolSlug: _t }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [author, setAuthor] = useState('');
  const [ogImage, setOgImage] = useState('');
  const [twitterCard, setTwitterCard] = useState('summary_large_image');
  const [canonical, setCanonical] = useState('');
  const [copied, setCopied] = useState(false);

  function generateTags(): string {
    const lines: string[] = [];
    lines.push('<!-- Standard Meta Tags -->');
    if (title) lines.push(`<title>${escapeHtml(title)}</title>`);
    if (title) lines.push(`<meta name="title" content="${escapeHtml(title)}" />`);
    if (description) lines.push(`<meta name="description" content="${escapeHtml(description)}" />`);
    if (keywords) lines.push(`<meta name="keywords" content="${escapeHtml(keywords)}" />`);
    if (author) lines.push(`<meta name="author" content="${escapeHtml(author)}" />`);
    lines.push('');
    lines.push('<!-- Open Graph / Facebook -->');
    if (title) lines.push(`<meta property="og:title" content="${escapeHtml(title)}" />`);
    if (description) lines.push(`<meta property="og:description" content="${escapeHtml(description)}" />`);
    if (ogImage) lines.push(`<meta property="og:image" content="${escapeHtml(ogImage)}" />`);
    lines.push(`<meta property="og:type" content="website" />`);
    if (canonical) lines.push(`<meta property="og:url" content="${escapeHtml(canonical)}" />`);
    lines.push('');
    lines.push('<!-- Twitter -->');
    lines.push(`<meta name="twitter:card" content="${twitterCard}" />`);
    if (title) lines.push(`<meta name="twitter:title" content="${escapeHtml(title)}" />`);
    if (description) lines.push(`<meta name="twitter:description" content="${escapeHtml(description)}" />`);
    if (ogImage) lines.push(`<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`);
    lines.push('');
    lines.push('<!-- Canonical -->');
    if (canonical) lines.push(`<link rel="canonical" href="${escapeHtml(canonical)}" />`);
    return lines.join('\n');
  }

  function escapeHtml(str: string): string {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(generateTags());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  }

  const previewTitle = title || (_(lang, 'Page Title'));
  const previewDesc = description || (_(lang, 'Page description will appear here...'));

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Meta Tag Generator')}</h3>

      <div style={{ display: 'grid', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            {_(lang, 'Page Title')}
          </label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder={_(lang, 'Enter page title')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
          <div style={{ fontSize: '0.7rem', color: title.length > 60 ? 'var(--color-danger)' : 'var(--color-text-muted)', marginTop: '2px' }}>
            {title.length}/60
          </div>
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            {_(lang, 'Page Description')}
          </label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder={_(lang, 'Enter page description')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", resize: 'vertical' }} />
          <div style={{ fontSize: '0.7rem', color: description.length > 160 ? 'var(--color-danger)' : 'var(--color-text-muted)', marginTop: '2px' }}>
            {description.length}/160
          </div>
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            {_(lang, 'Keywords (comma separated)')}
          </label>
          <input type="text" value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="keyword1, keyword2, keyword3" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)' }}>
          <div>
            <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
              {_(lang, 'Author')}
            </label>
            <input type="text" value={author} onChange={e => setAuthor(e.target.value)} placeholder="Author Name" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
              Twitter Card
            </label>
            <select value={twitterCard} onChange={e => setTwitterCard(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }}>
              <option value="summary">summary</option>
              <option value="summary_large_image">summary_large_image</option>
              <option value="app">app</option>
              <option value="player">player</option>
            </select>
          </div>
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            {_(lang, 'OG Image URL')}
          </label>
          <input type="url" value={ogImage} onChange={e => setOgImage(e.target.value)} placeholder="https://example.com/image.jpg" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            {_(lang, 'Canonical URL')}
          </label>
          <input type="url" value={canonical} onChange={e => setCanonical(e.target.value)} placeholder="https://example.com/page" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
      </div>

      {/* Preview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        {/* Facebook Preview */}
        <div>
          <h4 style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>Facebook</h4>
          <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            {ogImage ? (
              <div style={{ width: '100%', height: '100px', backgroundImage: `url(${ogImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
            ) : (
              <div style={{ width: '100%', height: '100px', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>{_(lang, 'No Image')}</div>
            )}
            <div style={{ padding: 'var(--spacing-xs)', background: 'var(--color-card-bg)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                {canonical ? new URL(canonical).hostname : 'example.com'}
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {previewTitle}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', marginTop: '2px' }}>
                {previewDesc}
              </div>
            </div>
          </div>
        </div>

        {/* Twitter Preview */}
        <div>
          <h4 style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>Twitter</h4>
          <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            {ogImage ? (
              <div style={{ width: '100%', height: '100px', backgroundImage: `url(${ogImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
            ) : (
              <div style={{ width: '100%', height: '100px', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>{_(lang, 'No Image')}</div>
            )}
            <div style={{ padding: 'var(--spacing-xs)', background: 'var(--color-card-bg)' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {previewTitle}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', marginTop: '2px' }}>
                {previewDesc}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {canonical ? new URL(canonical).hostname : 'example.com'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Generated Code */}
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
          {_(lang, 'Generated Meta Code')}
        </label>
        <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontFamily: 'monospace', maxHeight: '200px', overflow: 'auto', color: 'var(--color-text)' }}>
          {generateTags() || (_(lang, 'Fill in fields above to generate code...'))}
        </pre>
      </div>

      {/* Copy Button */}
      <button onClick={copyToClipboard} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
        {copied ? (_(lang, '✓ Copied to Clipboard')) : (_(lang, 'Copy Code'))}
      </button>
    </div>
  );
}