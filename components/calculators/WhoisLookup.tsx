'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { rdapLookup, RdapError } from '@/lib/net';

interface Props { lang: string; toolSlug: string; }

interface VCardEntry extends Array<string | Record<string, string> | string[]> {
  0: string;
  3: string;
}

function vcard(entity: { vcardArray?: [string, VCardEntry[]] } | undefined, prop: string): string {
  const entries = entity?.vcardArray?.[1];
  if (!Array.isArray(entries)) return '';
  const hit = entries.find(e => Array.isArray(e) && e[0] === prop);
  return hit ? String(hit[3] ?? '').replace(/\\n/g, ', ') : '';
}

function eventDate(events: { eventAction: string; eventDate: string }[] | undefined, action: string): string {
  const hit = events?.find(e => e.eventAction === action);
  return hit ? hit.eventDate.slice(0, 10) : '';
}

interface Rdap {
  ldhName?: string;
  status?: string[];
  events?: { eventAction: string; eventDate: string }[];
  nameservers?: { ldhName?: string }[];
  entities?: { roles?: string[]; handle?: string; vcardArray?: [string, VCardEntry[]] }[];
  secureDNS?: { delegationSigned?: boolean };
}

export default function WhoisLookup({ lang }: Props) {
  const [domain, setDomain] = useState('');
  const [data, setData] = useState<Rdap | null>(null);
  const [raw, setRaw] = useState('');
  const [showRaw, setShowRaw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [queried, setQueried] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleLookup() {
    const d = domain.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '').replace(/\.$/, '').toLowerCase();
    setQueried(d);
    setEndpoint('');
    setData(null);
    setRaw('');
    setShowRaw(false);
    setCopied(false);
    if (!d) { setError(_(lang, 'Enter a domain name')); return; }
    setLoading(true);
    setError('');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const { data: json, endpoint } = await rdapLookup(d, controller.signal);
      setEndpoint(endpoint);
      setData(json as Rdap);
      setRaw(JSON.stringify(json, null, 2));
    } catch (e) {
      if (e instanceof RdapError && e.code === 'NOT_FOUND') {
        setError(_(lang, 'Domain not found'));
      } else if (e instanceof RdapError && e.code === 'BLOCKED') {
        setError(_(lang, "The browser could not read the registry's answer (CORS or network block). A command-line WHOIS client can still query this domain."));
      } else {
        const aborted = e instanceof Error && e.name === 'AbortError';
        setError(aborted ? _(lang, 'Query timed out') : `${_(lang, 'Query failed')} — ${e instanceof Error ? e.message : String(e)}`);
      }
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  async function copyRaw() {
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { setError(_(lang, 'Clipboard unavailable')); }
  }

  const registrar = data?.entities?.find(e => e.roles?.includes('registrar'));
  const registrant = data?.entities?.find(e => e.roles?.includes('registrant'));
  const rows: [string, string][] = data ? ([
    [_(lang, 'Registrar'), vcard(registrar, 'fn') || registrar?.handle || ''],
    [_(lang, 'Created'), eventDate(data.events, 'registration')],
    [_(lang, 'Updated'), eventDate(data.events, 'last changed')],
    [_(lang, 'Expires'), eventDate(data.events, 'expiration')],
    [_(lang, 'Registrant'), vcard(registrant, 'fn') || vcard(registrant, 'org')],
    ['DNSSEC', data.secureDNS?.delegationSigned === undefined ? '' : (data.secureDNS.delegationSigned ? _(lang, 'Yes') : _(lang, 'No'))],
  ] as [string, string][]).filter(([, v]) => v) : [];

  const cellStyle = { padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', wordBreak: 'break-word' } as const;

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'WHOIS Domain Lookup')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <input value={domain} onChange={e => setDomain(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !loading) handleLookup(); }} placeholder="example.com" style={{ flex: 1, padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }} />
          <button onClick={handleLookup} disabled={loading} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 600, opacity: loading ? 0.6 : 1 }}>
            {loading ? '...' : _(lang, 'Lookup')}
          </button>
        </div>
        {error && <div style={{ color: 'var(--color-danger, #e74c3c)', fontSize: '0.85rem' }}>{error}</div>}
        {data && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-xs)' }}>
              {rows.map(([k, v]) => (
                <div key={k} style={cellStyle}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>{k}: </span><strong>{v}</strong>
                </div>
              ))}
            </div>
            {data.nameservers && data.nameservers.length > 0 && (
              <div style={cellStyle}>
                <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Name servers')}: </span>
                <span style={{ fontFamily: 'monospace' }}>{data.nameservers.map(n => n.ldhName).filter(Boolean).join(', ')}</span>
              </div>
            )}
            {data.status && data.status.length > 0 && (
              <div style={cellStyle}>
                <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Domain status')}: </span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{data.status.join(', ')}</span>
              </div>
            )}
            <div style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => setShowRaw(v => !v)} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>{_(lang, 'Raw response')}</button>
              <button onClick={copyRaw} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>{copied ? _(lang, 'Copied!') : _(lang, 'Copy JSON')}</button>
              <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{queried}{endpoint ? ` · ${endpoint}` : ''} · {_(lang, 'Registration data via RDAP')}</span>
            </div>
            {showRaw && (
              <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-all', maxHeight: '400px', overflow: 'auto', margin: 0 }}>{raw}</pre>
            )}
          </>
        )}
      </div>
    </div>
  );
}