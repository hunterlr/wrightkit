'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { cleanHost, daysUntil, fetchJson, looksLikeDomain, shortDate } from '@/lib/net';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

interface Issuance {
  id: string;
  dns_names: string[];
  issuer: { friendly_name: string; name: string };
  not_before: string;
  not_after: string;
  revoked: boolean;
}

/** A wildcard entry covers one label only, per RFC 6125. */
function covers(certNames: string[], host: string): boolean {
  return certNames.some(name => {
    const n = name.toLowerCase();
    if (n === host) return true;
    if (n.startsWith('*.')) {
      const base = n.slice(2);
      const dot = host.indexOf('.');
      return dot > 0 && host.slice(dot + 1) === base;
    }
    return false;
  });
}

export default function SslChecker({ lang }: Props) {
  const [domain, setDomain] = useState('');
  const [host, setHost] = useState('');
  const [certs, setCerts] = useState<Issuance[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCheck() {
    const h = cleanHost(domain);
    setCerts(null);
    setError('');
    setHost(h);
    if (!h) { setError(_(lang, 'Enter a domain name')); return; }
    if (!looksLikeDomain(h)) { setError(_(lang, 'That does not look like a domain name')); return; }
    setLoading(true);
    try {
      const url = `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(h)}&include_subdomains=true&expand=dns_names&expand=issuer`;
      const data = await fetchJson<Issuance[]>(url, 20000);
      const relevant = data.filter(c => covers(c.dns_names || [], h));
      relevant.sort((a, b) => Date.parse(b.not_before) - Date.parse(a.not_before));
      setCerts(relevant);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(/429/.test(msg)
        ? _(lang, 'The certificate log is rate-limiting requests right now. Try again in a minute.')
        : `${_(lang, 'Query failed')} — ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  const latest = certs && certs.length > 0 ? certs[0] : null;
  const latestDays = latest ? daysUntil(latest.not_after) : 0;
  const latestValid = latest ? latestDays >= 0 && !latest.revoked : false;
  const latestName = latest?.dns_names?.includes(host)
    ? host
    : (latest?.dns_names || []).find(n => covers([n], host)) || '';

  const badge = (text: string, tone: 'ok' | 'warn' | 'bad') => {
    const colors = tone === 'ok'
      ? { bg: '#e8f5e9', fg: '#1b5e20' }
      : tone === 'warn'
        ? { bg: '#fff8e1', fg: '#8a6100' }
        : { bg: '#fdecea', fg: '#b3261e' };
    return (
      <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '999px', background: colors.bg, color: colors.fg, fontSize: '0.75rem', fontWeight: 700 }}>
        {text}
      </span>
    );
  };

  const cell = { padding: 'var(--spacing-xs) var(--spacing-sm)', fontSize: '0.78rem', borderBottom: '1px solid var(--color-border)' } as const;

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'SSL Certificate Checker')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <input
          value={domain}
          onChange={e => setDomain(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !loading) handleCheck(); }}
          placeholder={_(lang, 'Enter domain...')}
          style={{ padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
        />
        <button
          onClick={handleCheck}
          disabled={loading}
          style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 600, opacity: loading ? 0.6 : 1 }}
        >
          {loading ? '...' : _(lang, 'Check certificate')}
        </button>
      </div>

      {error && <div style={{ color: 'var(--color-danger, #e74c3c)', fontSize: '0.85rem', marginBottom: 'var(--spacing-sm)', wordBreak: 'break-word' }}>{error}</div>}

      {certs !== null && certs.length === 0 && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          {_(lang, 'No certificate covering this host was found in the public Certificate Transparency logs. Either the site has no HTTPS certificate, or every certificate for it was issued before CT logging became mandatory.')}
        </div>
      )}

      {latest && certs && (
        <>
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', flexWrap: 'wrap', marginBottom: 'var(--spacing-xs)' }}>
              {latestValid ? badge(_(lang, 'Valid certificate'), 'ok') : latest.revoked ? badge(_(lang, 'Revoked'), 'bad') : badge(_(lang, 'Expired'), 'bad')}
              {latestValid && latestDays <= 30 && badge(`${_(lang, 'Expires soon')} · ${latestDays}`, 'warn')}
              <span style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', wordBreak: 'break-all' }}>{latestName || host}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--spacing-xs)' }}>
              <div style={{ fontSize: '0.8rem' }}><span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Issuer')}: </span><strong>{latest.issuer?.friendly_name || latest.issuer?.name}</strong></div>
              <div style={{ fontSize: '0.8rem' }}><span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Valid from')}: </span><strong>{shortDate(latest.not_before, lang)}</strong></div>
              <div style={{ fontSize: '0.8rem' }}><span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Valid to')}: </span><strong>{shortDate(latest.not_after, lang)}</strong></div>
              <div style={{ fontSize: '0.8rem' }}><span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Days remaining')}: </span><strong>{latestDays}</strong></div>
            </div>
            {latest.dns_names?.length > 0 && (
              <div style={{ fontSize: '0.75rem', marginTop: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', wordBreak: 'break-all' }}>
                {_(lang, 'Covers')}: <span style={{ fontFamily: 'monospace' }}>{latest.dns_names.join(', ')}</span>
              </div>
            )}
          </div>

          {certs.length > 1 && (
            <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: 'var(--spacing-sm)' }}>
              <div style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-bg)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                {_(lang, 'Certificates found in the log')} · {certs.length}
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '420px' }}>
                  <thead>
                    <tr style={{ background: 'var(--color-bg)' }}>
                      <th style={{ ...cell, textAlign: 'left', fontWeight: 600 }}>{_(lang, 'Issuer')}</th>
                      <th style={{ ...cell, textAlign: 'left', fontWeight: 600 }}>{_(lang, 'Valid from')}</th>
                      <th style={{ ...cell, textAlign: 'left', fontWeight: 600 }}>{_(lang, 'Valid to')}</th>
                      <th style={{ ...cell, textAlign: 'left', fontWeight: 600 }}>{_(lang, 'Status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {certs.slice(0, 10).map(c => {
                      const d = daysUntil(c.not_after);
                      return (
                        <tr key={c.id}>
                          <td style={{ ...cell, wordBreak: 'break-word' }}>{c.issuer?.friendly_name || c.issuer?.name}</td>
                          <td style={{ ...cell, whiteSpace: 'nowrap' }}>{shortDate(c.not_before, lang)}</td>
                          <td style={{ ...cell, whiteSpace: 'nowrap' }}>{shortDate(c.not_after, lang)}</td>
                          <td style={cell}>{c.revoked ? _(lang, 'Revoked') : d < 0 ? _(lang, 'Expired') : _(lang, 'Valid')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', lineHeight: 1.5, margin: 0 }}>
        {_(lang, 'Data source: public Certificate Transparency logs via Cert Spotter. This reads the certificates that were logged for the host — it does not open a TLS connection from your browser, so a chain or protocol problem on the live server would not appear here.')}
      </p>
    </div>
  );
}
