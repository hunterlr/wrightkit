'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { cleanHost, dohLookup, DnsError, DNS_TYPE_NAMES } from '@/lib/net';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const dnsTypes = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SOA', 'SRV', 'PTR', 'CAA', 'DNSKEY', 'DS', 'NAPTR', 'TLSA', 'SSHFP', 'LOC'];

interface Row { type: string; value: string; ttl: string; }

export default function DnsLookup({ lang, toolSlug: _t }: Props) {
  const [domain, setDomain] = useState('');
  const [recordType, setRecordType] = useState('A');
  const [results, setResults] = useState<Row[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [queried, setQueried] = useState('');
  const [provider, setProvider] = useState('');
  const [copied, setCopied] = useState(false);

  async function lookup() {
    const name = cleanHost(domain);
    setSearched(true);
    setResults([]);
    setCopied(false);
    setQueried(name);
    setProvider('');
    if (!name) { setError(_(lang, 'Enter a domain name')); return; }
    setLoading(true);
    setError('');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const types = recordType === 'ALL' ? dnsTypes : [recordType];
      const answered = new Set<string>();
      const settled = await Promise.all(types.map(async t => {
        try {
          const res = await dohLookup(name, t, controller.signal);
          if (res.rows.length > 0) answered.add(res.provider);
          return { rows: res.rows };
        } catch (e) {
          return {
            failed: t,
            code: e instanceof DnsError ? e.code : '',
            message: e instanceof Error ? e.message : String(e),
          };
        }
      }));
      const rows: Row[] = [];
      const failures: string[] = [];
      let nxdomain = false;
      for (const s of settled) {
        if (s.rows) rows.push(...s.rows);
        else if (s.code === 'NXDOMAIN') nxdomain = true;
        else if (s.message && !/abort/i.test(s.message)) failures.push(`${s.failed}: ${s.message}`);
      }
      setResults(rows);
      setProvider(Array.from(answered).join(', '));
      if (rows.length === 0 && nxdomain) setError(_(lang, 'Domain not found (NXDOMAIN)'));
      else if (rows.length === 0 && failures.length > 0) setError(`${_(lang, 'Query failed')} — ${failures.join('; ')}`);
    } catch (e) {
      const aborted = e instanceof Error && e.name === 'AbortError';
      setError(aborted ? _(lang, 'Query timed out') : `${_(lang, 'Query failed')} — ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  async function copyResults() {
    const text = results.map(r => `${r.type}\t${r.value}\t${r.ttl}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { setError(_(lang, 'Clipboard unavailable')); }
  }

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'DNS Lookup')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <input type="text" value={domain} onChange={e => setDomain(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !loading) lookup(); }} placeholder={_(lang, 'Enter domain...')} style={{ padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', boxSizing: 'border-box' }} />
        <button onClick={lookup} disabled={loading} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '0.875rem', whiteSpace: 'nowrap', opacity: loading ? 0.6 : 1 }}>{loading ? '...' : _(lang, 'Lookup')}</button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        {['ALL', ...dnsTypes].map(t => (
          <button key={t} onClick={() => setRecordType(t)} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: recordType === t ? 'var(--color-primary)' : 'var(--color-bg)', color: recordType === t ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>{t === 'ALL' ? _(lang, 'All') : t}</button>
        ))}
      </div>
      {error && <div style={{ marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', color: 'var(--color-danger, #e74c3c)', fontSize: '0.8rem', wordBreak: 'break-word' }}>{error}</div>}
      {searched && !loading && results.length === 0 && !error && (
        <div style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'No records found')}</div>
      )}
      {results.length > 0 && (
        <>
        <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 80px', padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-bg)', fontSize: '0.7rem', fontWeight: 600, color: 'var(--color-text-secondary)', borderBottom: '1px solid var(--color-border)' }}>
            <span>TYPE</span><span>VALUE</span><span>TTL</span>
          </div>
          {results.map((r, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 80px', padding: 'var(--spacing-xs) var(--spacing-sm)', fontSize: '0.75rem', fontFamily: 'monospace', borderBottom: i < results.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
              <span style={{ color: 'var(--color-primary)' }}>{r.type}</span>
              <span style={{ wordBreak: 'break-all' }}>{r.value}</span>
              <span style={{ color: 'var(--color-text-muted)' }}>{r.ttl}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
          <button onClick={copyResults} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>{copied ? _(lang, 'Copied!') : _(lang, 'Copy result')}</button>
          <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{queried}{provider ? ` · ${provider}` : ''} · {_(lang, 'Resolved via DNS over HTTPS')}</span>
        </div>
        </>
      )}
    </div>
  );
}
