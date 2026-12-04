'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { buildUrl, fetchJson } from '@/lib/net';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

interface MicrolinkResponse {
  status: string;
  message?: string;
  data?: Record<string, unknown>;
}

function pick(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    const first = value.find(v => typeof v === 'string' && v.trim());
    return typeof first === 'string' ? first.trim() : '';
  }
  return '';
}

const TAG_KEYS: { key: string; selector: string; attr?: string; type?: string }[] = [
  { key: 'ogTitle', selector: 'meta[property="og:title"]', attr: 'content' },
  { key: 'ogSite', selector: 'meta[property="og:site_name"]', attr: 'content' },
  { key: 'ogDesc', selector: 'meta[property="og:description"]', attr: 'content' },
  { key: 'ogImage', selector: 'meta[property="og:image"]', attr: 'content' },
  { key: 'ogType', selector: 'meta[property="og:type"]', attr: 'content' },
  { key: 'twCard', selector: 'meta[name="twitter:card"]', attr: 'content' },
  { key: 'twTitle', selector: 'meta[name="twitter:title"]', attr: 'content' },
  { key: 'twImage', selector: 'meta[name="twitter:image"]', attr: 'content' },
  { key: 'viewport', selector: 'meta[name="viewport"]', attr: 'content' },
  { key: 'canonical', selector: 'link[rel="canonical"]', attr: 'href' },
  { key: 'docTitle', selector: 'title', type: 'text' },
  { key: 'docDesc', selector: 'meta[name="description"]', attr: 'content' },
];

export default function OgPreviewTester({ lang, toolSlug: _toolSlug }: Props) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [siteName, setSiteName] = useState('');
  const [platform, setPlatform] = useState<'facebook' | 'twitter'>('facebook');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tags, setTags] = useState<Record<string, string> | null>(null);
  const [imageSize, setImageSize] = useState<{ w: number; h: number } | null>(null);
  const [checkedUrl, setCheckedUrl] = useState('');

  function probeImage(src: string) {
    setImageSize(null);
    if (!src) return;
    const img = new Image();
    img.onload = () => setImageSize({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => setImageSize(null);
    img.src = src;
  }

  async function handleFetch() {
    const target = buildUrl(url);
    setError('');
    setTags(null);
    setCheckedUrl(target);
    if (!target) { setError(_(lang, 'Enter a page URL')); return; }
    setLoading(true);
    try {
      const params = new URLSearchParams({ url: target, meta: 'false' });
      for (const t of TAG_KEYS) {
        params.set(`data.${t.key}.selector`, t.selector);
        if (t.attr) params.set(`data.${t.key}.attr`, t.attr);
        if (t.type) params.set(`data.${t.key}.type`, t.type);
      }
      const json = await fetchJson<MicrolinkResponse>(`https://api.microlink.io/?${params.toString()}`, 30000);
      if (json.status !== 'success' || !json.data) {
        throw new Error(json.message || json.status || 'no data');
      }
      const found: Record<string, string> = {};
      for (const t of TAG_KEYS) found[t.key] = pick(json.data[t.key]);
      setTags(found);
      setTitle(found.ogTitle || found.twTitle || found.docTitle || '');
      setDescription(found.ogDesc || found.docDesc || '');
      setImageUrl(found.ogImage || found.twImage || '');
      setSiteName(found.ogSite || new URL(target).hostname);
      probeImage(found.ogImage || found.twImage || '');
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(/429/.test(msg)
        ? _(lang, 'A free API this tool depends on is rate-limiting requests right now. Try again in a minute.')
        : `${_(lang, 'Could not read that page')} — ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  const missing = tags
    ? [
      !tags.ogTitle && 'og:title',
      !tags.ogDesc && 'og:description',
      !tags.ogImage && 'og:image',
      !tags.ogSite && 'og:site_name',
      !tags.twCard && 'twitter:card',
    ].filter(Boolean) as string[]
    : [];

  const fieldStyle = { width: '100%', padding: 'var(--spacing-xs) var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' } as const;
  const labelStyle = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' } as const;

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'OG Preview Tester')}</h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)' }}>
        <input
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !loading) handleFetch(); }}
          placeholder="https://example.com/page"
          style={fieldStyle}
        />
        <button
          onClick={handleFetch}
          disabled={loading}
          style={{ padding: 'var(--spacing-xs) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 600, fontSize: '0.82rem', opacity: loading ? 0.6 : 1, whiteSpace: 'nowrap' }}
        >
          {loading ? '...' : _(lang, 'Fetch page')}
        </button>
      </div>
      <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: 0, marginBottom: 'var(--spacing-md)' }}>
        {_(lang, 'The page is fetched through the Microlink API, so the tags below are the ones a crawler actually receives. Everything stays editable, so you can still test a draft.')}
      </p>

      {error && <div style={{ color: 'var(--color-danger, #e74c3c)', fontSize: '0.82rem', marginBottom: 'var(--spacing-sm)', wordBreak: 'break-word' }}>{error}</div>}

      {tags && (
        <div style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--spacing-md)', fontSize: '0.78rem' }}>
          <div style={{ marginBottom: '4px' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Tags found on')}: </span>
            <strong>{checkedUrl}</strong>
          </div>
          {missing.length === 0
            ? <div style={{ color: '#1b5e20' }}>{_(lang, 'All required Open Graph tags are present')}</div>
            : <div style={{ color: '#8a6100' }}>{_(lang, 'Missing tags')}: <span style={{ fontFamily: 'monospace' }}>{missing.join(', ')}</span></div>}
          {tags.viewport
            ? <div style={{ color: '#1b5e20', marginTop: '2px' }}>{_(lang, 'Mobile viewport tag present')}</div>
            : <div style={{ color: '#8a6100', marginTop: '2px' }}>{_(lang, 'No mobile viewport tag')}</div>}
          {imageSize && (
            <div style={{ marginTop: '2px', color: imageSize.w >= 600 && imageSize.h >= 315 ? '#1b5e20' : '#8a6100' }}>
              {_(lang, 'Image')}: {imageSize.w}×{imageSize.h}px
              {imageSize.w < 600 || imageSize.h < 315 ? ` · ${_(lang, 'below the 600×315 minimum, some platforms drop it')}` : ` · ${_(lang, 'large enough for large share cards')}`}
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={labelStyle}>og:title</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} style={fieldStyle} />
        </div>
        <div>
          <label style={labelStyle}>og:site_name</label>
          <input type="text" value={siteName} onChange={e => setSiteName(e.target.value)} style={fieldStyle} />
        </div>
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={labelStyle}>og:description</label>
        <input type="text" value={description} onChange={e => setDescription(e.target.value)} style={fieldStyle} />
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={labelStyle}>og:image URL</label>
        <input
          type="url"
          value={imageUrl}
          onChange={e => { setImageUrl(e.target.value); probeImage(e.target.value); }}
          placeholder="https://example.com/image.jpg"
          style={fieldStyle}
        />
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setPlatform('facebook')} style={{ flex: 1, padding: 'var(--spacing-xs)', border: platform === 'facebook' ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: platform === 'facebook' ? 'var(--color-primary-light)' : 'var(--color-bg)', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--color-text)' }}>Facebook</button>
        <button onClick={() => setPlatform('twitter')} style={{ flex: 1, padding: 'var(--spacing-xs)', border: platform === 'twitter' ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: platform === 'twitter' ? 'var(--color-primary-light)' : 'var(--color-bg)', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--color-text)' }}>Twitter/X</button>
      </div>
      <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        {imageUrl ? (
          <div style={{ width: '100%', height: '180px', backgroundImage: `url(${imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} />
        ) : (
          <div style={{ width: '100%', height: '180px', background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-border))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            {_(lang, 'Image preview will appear here')}
          </div>
        )}
        <div style={{ padding: 'var(--spacing-sm)', background: platform === 'facebook' ? '#f0f2f5' : '#fff', borderTop: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '2px' }}>{siteName}</div>
          <div style={{ fontSize: '0.95rem', fontWeight: 600, color: platform === 'facebook' ? '#1877f2' : '#000', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{description}</div>
        </div>
      </div>
      <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', lineHeight: 1.5, marginBottom: 0, marginTop: 'var(--spacing-sm)' }}>
        {_(lang, 'Recommended lengths: title under 60 characters, description 60–110 characters. Facebook and X truncate longer text without warning.')}
      </p>
    </div>
  );
}
