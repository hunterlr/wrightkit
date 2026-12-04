'use client';
import { _ } from '@/lib/i18n';
import { useMemo, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

type AuthMode = 'none' | 'basic' | 'bearer';

type Header = { id: number; key: string; value: string; on: boolean };

/** Values that need quoting in a POSIX shell token. */
function shellQuote(value: string): string {
  // Safe characters that survive unquoted.
  if (value === '') return "''";
  if (/^[A-Za-z0-9_@%+=:,./-]+$/.test(value)) return value;
  // Single-quote and escape any embedded single quote the POSIX way.
  return "'" + value.replace(/'/g, `'\\''`) + "'";
}

export default function CurlCommandBuilder({ lang, toolSlug: _toolSlug }: Props) {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('https://api.example.com/v1/items?page=2');
  const [authMode, setAuthMode] = useState<AuthMode>('none');
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [token, setToken] = useState('');
  const [headers, setHeaders] = useState<Header[]>([
    { id: 1, key: 'Accept', value: 'application/json', on: true },
    { id: 2, key: '', value: '', on: true },
  ]);
  const [bodyType, setBodyType] = useState<'none' | 'json' | 'form' | 'raw'>('none');
  const [body, setBody] = useState('{\n  "name": "example",\n  "active": true\n}');
  const [indent, setIndent] = useState(true);
  const [copyState, setCopyState] = useState('');

  const activeHeaders = useMemo(() => headers.filter((h) => h.on && h.key.trim()), [headers]);

  const bodyLines = useMemo(() => {
    if (bodyType === 'none' || !body.trim()) return [] as string[];
    if (bodyType === 'json') {
      try {
        return ['--data-raw ' + shellQuote(JSON.stringify(JSON.parse(body), null, indent ? 2 : 0))];
      } catch {
        return ['--data-raw ' + shellQuote(body)];
      }
    }
    if (bodyType === 'form') {
      // Parse application/x-www-form-urlencoded pairs.
      const pairs = body.split('\n').map((l) => l.trim()).filter(Boolean).flatMap((line) => line.split('&')).filter(Boolean);
      const out: string[] = ['--data-urlencode '];
      pairs.forEach((p, i) => {
        const eq = p.indexOf('=');
        const k = eq === -1 ? p : p.slice(0, eq);
        const v = eq === -1 ? '' : p.slice(eq + 1);
        const flag = i === 0 ? '--data-urlencode ' : '--data-urlencode ';
        out.push(flag + shellQuote(k + '=' + v));
      });
      return out;
    }
    return ['--data-raw ' + shellQuote(body)];
  }, [body, bodyType, indent]);

  const curl = useMemo(() => {
    const parts: string[] = ['curl'];

    // GET and HEAD carry no body by convention, so no -X is needed.
    if (method !== 'GET' && method !== 'HEAD') parts.push('-X ' + method);

    for (const h of activeHeaders) parts.push('-H ' + shellQuote(`${h.key}: ${h.value}`));

    if (authMode === 'basic') {
      parts.push('-u ' + shellQuote(pass ? `${user}:${pass}` : user));
    } else if (authMode === 'bearer' && token.trim()) {
      parts.push('-H ' + shellQuote(`Authorization: Bearer ${token.trim()}`));
    }

    // A body implies POST unless another method was chosen explicitly.
    if (bodyType !== 'none' && method === 'GET') parts.push('-X POST');

    // Only add a Content-Type the header list does not already specify.
    const hasContentType = activeHeaders.some((h) => h.key.trim().toLowerCase() === 'content-type');
    if (!hasContentType && bodyType === 'json') parts.push('-H ' + shellQuote('Content-Type: application/json'));
    if (!hasContentType && bodyType === 'form') parts.push('-H ' + shellQuote('Content-Type: application/x-www-form-urlencoded'));

    parts.push(...bodyLines);
    // The URL goes through the same quoting as every other value: an unquoted
    // URL containing a space would be split into two shell arguments and the
    // command would silently request the wrong resource.
    parts.push(shellQuote(url.trim() || 'https://example.com'));

    return parts.join(' \\\n  ');
  }, [method, activeHeaders, authMode, user, pass, token, bodyType, bodyLines, url]);

  function setHeader(id: number, patch: Partial<Header>) {
    setHeaders((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(curl.replace(/\\\n\s*/g, ' '));
      setCopyState(_(lang, 'Copied to clipboard'));
    } catch {
      setCopyState(_(lang, 'Copy failed; select the text manually'));
    }
    setTimeout(() => setCopyState(''), 2500);
  }

  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };

  return (
    <div>
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>{_(lang, 'curl Command Builder')}</h2>

        <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap', marginBottom: 'var(--spacing-md)' }}>
          <div style={{ flex: '0 1 130px' }}>
            <label htmlFor="curl-method" style={labelStyle}>{_(lang, 'HTTP method')}</label>
            <select id="curl-method" value={method} onChange={(e) => setMethod(e.target.value)} style={inputStyle}>
              {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div style={{ flex: '3 1 300px' }}>
            <label htmlFor="curl-url" style={labelStyle}>{_(lang, 'URL')}</label>
            <input id="curl-url" value={url} onChange={(e) => setUrl(e.target.value)} style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }} />
          </div>
        </div>

        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 'var(--spacing-md) 0 var(--spacing-sm)' }}>{_(lang, 'Authentication')}</h3>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap', marginBottom: 'var(--spacing-md)' }}>
          {([['none', _(lang, 'None')], ['basic', 'Basic'], ['bearer', 'Bearer']] as Array<[AuthMode, string]>).map(([v, l]) => (
            <button key={v} type="button" onClick={() => setAuthMode(v)} style={{
              padding: '0.35rem 0.8rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem',
              border: '1px solid var(--color-border)',
              background: authMode === v ? 'var(--color-primary)' : 'transparent',
              color: authMode === v ? '#fff' : 'var(--color-text)',
            }}>{l}</button>
          ))}
        </div>

        {authMode === 'basic' && (
          <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 160px' }}>
              <label htmlFor="curl-user" style={labelStyle}>{_(lang, 'Username')}</label>
              <input id="curl-user" value={user} onChange={(e) => setUser(e.target.value)} style={inputStyle} />
            </div>
            <div style={{ flex: '1 1 160px' }}>
              <label htmlFor="curl-pass" style={labelStyle}>{_(lang, 'Password')}</label>
              <input id="curl-pass" type="password" value={pass} onChange={(e) => setPass(e.target.value)} style={inputStyle} />
            </div>
          </div>
        )}
        {authMode === 'bearer' && (
          <div style={{ marginBottom: 'var(--spacing-md)' }}>
            <label htmlFor="curl-token" style={labelStyle}>{_(lang, 'Bearer token')}</label>
            <input id="curl-token" value={token} onChange={(e) => setToken(e.target.value)} style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }} />
          </div>
        )}

        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 'var(--spacing-md) 0 var(--spacing-sm)' }}>{_(lang, 'Headers')}</h3>
        {headers.map((h) => (
          <div key={h.id} style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-xs)', alignItems: 'center', flexWrap: 'wrap' }}>
            <input type="checkbox" checked={h.on} onChange={(e) => setHeader(h.id, { on: e.target.checked })}
              aria-label={_(lang, 'Include this header')} style={{ width: 'auto' }} />
            <input value={h.key} onChange={(e) => setHeader(h.id, { key: e.target.value })} placeholder={_(lang, 'Header name')}
              aria-label={_(lang, 'Header name')} style={{ ...inputStyle, flex: '1 1 150px', fontFamily: 'var(--font-mono)' }} />
            <input value={h.value} onChange={(e) => setHeader(h.id, { value: e.target.value })} placeholder={_(lang, 'Header value')}
              aria-label={_(lang, 'Header value')} style={{ ...inputStyle, flex: '2 1 200px', fontFamily: 'var(--font-mono)' }} />
            <button type="button" onClick={() => setHeaders((prev) => prev.filter((x) => x.id !== h.id))}
              aria-label={_(lang, 'Remove header')}
              style={{ padding: '0.3rem 0.6rem', cursor: 'pointer', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'transparent', color: 'var(--color-text)' }}>×</button>
          </div>
        ))}
        <button type="button" onClick={() => setHeaders((prev) => [...prev, { id: Date.now(), key: '', value: '', on: true }])}
          style={{ marginTop: 'var(--spacing-xs)', padding: '0.35rem 0.8rem', cursor: 'pointer', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'transparent', color: 'var(--color-text)', fontSize: '0.85rem' }}>
          + {_(lang, 'Add header')}
        </button>

        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 'var(--spacing-lg) 0 var(--spacing-sm)' }}>{_(lang, 'Request body')}</h3>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
          {([['none', _(lang, 'No body')], ['json', 'JSON'], ['form', _(lang, 'Form fields')], ['raw', _(lang, 'Raw text')]] as Array<[typeof bodyType, string]>).map(([v, l]) => (
            <button key={v} type="button" onClick={() => setBodyType(v)} style={{
              padding: '0.35rem 0.8rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem',
              border: '1px solid var(--color-border)',
              background: bodyType === v ? 'var(--color-primary)' : 'transparent',
              color: bodyType === v ? '#fff' : 'var(--color-text)',
            }}>{l}</button>
          ))}
          {bodyType === 'json' && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', fontSize: '0.85rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={indent} onChange={(e) => setIndent(e.target.checked)} />
              {_(lang, 'Pretty-print')}
            </label>
          )}
        </div>

        {bodyType !== 'none' && (
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5}
            aria-label={_(lang, 'Request body')}
            placeholder={bodyType === 'form' ? 'name=example&active=true' : bodyType === 'json' ? '{ "name": "example" }' : 'raw text'}
            style={{ ...inputStyle, fontFamily: 'var(--font-mono)', resize: 'vertical', marginBottom: 'var(--spacing-md)' }} />
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-lg)' }}>
          <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{_(lang, 'Command')}</span>
          <button type="button" onClick={copy}
            style={{ padding: '0.35rem 0.9rem', cursor: 'pointer', border: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--color-primary)', color: '#fff', fontWeight: 600, fontSize: '0.85rem' }}>
            {_(lang, 'Copy')}
          </button>
          {copyState && <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>{copyState}</span>}
        </div>

        <pre style={{
          marginTop: 'var(--spacing-sm)', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)',
          border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflowX: 'auto',
          fontFamily: 'var(--font-mono)', fontSize: '0.85rem', lineHeight: 1.7, color: 'var(--color-text)',
        }}>{curl}</pre>

        <p style={{ marginTop: 'var(--spacing-md)', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
          {_(lang, 'The command is assembled in your browser and never sent anywhere. Values containing spaces or shell metacharacters are single-quoted so the command runs safely as written; a literal quote inside a value is escaped the POSIX way.')}
        </p>
      </div>
    </div>
  );
}