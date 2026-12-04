'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { buildUrl, cleanHost, daysUntil, fetchJson, fetchText, resolveIPv4 } from '@/lib/net';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

interface Check {
  id: string;
  label: string;
  state: 'pass' | 'warn' | 'fail';
  detail: string;
}

interface MicrolinkResponse {
  status: string;
  message?: string;
  statusCode?: number;
  data?: Record<string, unknown>;
}

interface Issuance {
  dns_names: string[];
  issuer?: { friendly_name?: string; name?: string };
  not_before: string;
  not_after: string;
  revoked: boolean;
}

const PICK = [
  { key: 'docTitle', selector: 'title', type: 'text' },
  { key: 'docDesc', selector: 'meta[name="description"]', attr: 'content' },
  { key: 'ogTitle', selector: 'meta[property="og:title"]', attr: 'content' },
  { key: 'ogDesc', selector: 'meta[property="og:description"]', attr: 'content' },
  { key: 'ogImage', selector: 'meta[property="og:image"]', attr: 'content' },
  { key: 'viewport', selector: 'meta[name="viewport"]', attr: 'content' },
  { key: 'canonical', selector: 'link[rel="canonical"]', attr: 'href' },
  { key: 'lang', selector: 'html', attr: 'lang' },
  { key: 'robots', selector: 'meta[name="robots"]', attr: 'content' },
  { key: 'finalUrl', selector: 'link[rel="canonical"]', attr: 'href' },
];

function pick(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    const first = value.find(v => typeof v === 'string' && v.trim());
    return typeof first === 'string' ? first.trim() : '';
  }
  return '';
}

function parseHeaders(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i <= 0) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    const value = line.slice(i + 1).trim();
    if (!key || key.startsWith('http/')) continue;
    if (!(key in out)) out[key] = value;
  }
  return out;
}

export default function RoastMyWebsite({ lang }: Props) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [checks, setChecks] = useState<Check[] | null>(null);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState<string[]>([]);
  const [audited, setAudited] = useState('');

  async function runAudit() {
    const target = buildUrl(url);
    setError('');
    setChecks(null);
    setNotes([]);
    setAudited(target);
    if (!target) { setError(_(lang, 'Enter a website URL')); return; }
    let parsed: URL;
    try { parsed = new URL(target); } catch { setError(_(lang, 'Enter a website URL')); return; }
    if (!/^https?:$/.test(parsed.protocol)) { setError(_(lang, 'Only http and https pages can be audited')); return; }

    setLoading(true);
    const findings: Check[] = [];
    const localNotes: string[] = [];
    const host = cleanHost(parsed.hostname);

    // 1. Meta tags, page reachability — Microlink renders the page and returns its tags.
    let meta: Record<string, string> = {};
    let statusCode = 0;
    try {
      const params = new URLSearchParams({ url: target, meta: 'false' });
      for (const t of PICK) {
        params.set(`data.${t.key}.selector`, t.selector);
        if (t.attr) params.set(`data.${t.key}.attr`, t.attr);
        if (t.type) params.set(`data.${t.key}.type`, t.type);
      }
      const json = await fetchJson<MicrolinkResponse>(`https://api.microlink.io/?${params.toString()}`, 35000);
      statusCode = json.statusCode || 0;
      for (const t of PICK) meta[t.key] = pick(json.data?.[t.key]);
      if (json.status !== 'success') throw new Error(json.message || json.status);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(/429/.test(msg)
        ? _(lang, 'A free API this tool depends on is rate-limiting requests right now. Try again in a minute.')
        : `${_(lang, 'Could not load that page')} — ${msg}`);
      setLoading(false);
      return;
    }

    const title = meta.ogTitle || meta.docTitle;
    findings.push({
      id: 'reachable',
      label: _(lang, 'Page loads'),
      state: statusCode >= 200 && statusCode < 400 ? 'pass' : 'fail',
      detail: statusCode ? `HTTP ${statusCode}` : _(lang, 'no response'),
    });
    findings.push({
      id: 'https',
      label: _(lang, 'Served over HTTPS'),
      state: parsed.protocol === 'https:' ? 'pass' : 'fail',
      detail: parsed.protocol === 'https:' ? 'https://' : _(lang, 'the URL you entered is plain http'),
    });

    const titleLen = title.length;
    findings.push({
      id: 'title',
      label: _(lang, 'Page title'),
      state: !title ? 'fail' : titleLen >= 15 && titleLen <= 60 ? 'pass' : 'warn',
      detail: !title
        ? _(lang, 'no title found')
        : `${titleLen} ${_(lang, 'characters')} · ${_(lang, 'aim for 15–60')}`,
    });

    const desc = meta.ogDesc || meta.docDesc;
    const descLen = desc.length;
    findings.push({
      id: 'description',
      label: _(lang, 'Meta description'),
      state: !desc ? 'fail' : descLen >= 50 && descLen <= 160 ? 'pass' : 'warn',
      detail: !desc
        ? _(lang, 'no description found')
        : `${descLen} ${_(lang, 'characters')} · ${_(lang, 'aim for 50–160')}`,
    });

    findings.push({
      id: 'ogimage',
      label: _(lang, 'Social share image'),
      state: meta.ogImage ? 'pass' : 'warn',
      detail: meta.ogImage ? _(lang, 'og:image is set') : _(lang, 'no og:image — shared links show no picture'),
    });

    findings.push({
      id: 'viewport',
      label: _(lang, 'Mobile viewport'),
      state: meta.viewport ? 'pass' : 'fail',
      detail: meta.viewport ? meta.viewport.slice(0, 60) : _(lang, 'no viewport tag — mobile browsers zoom the page out'),
    });

    findings.push({
      id: 'canonical',
      label: _(lang, 'Canonical URL'),
      state: meta.canonical ? 'pass' : 'warn',
      detail: meta.canonical ? meta.canonical.slice(0, 80) : _(lang, 'no canonical link'),
    });

    findings.push({
      id: 'lang',
      label: _(lang, 'Page language'),
      state: meta.lang ? 'pass' : 'warn',
      detail: meta.lang ? `lang="${meta.lang}"` : _(lang, 'html lang attribute is missing'),
    });

    // 2. Response headers — HackerTarget echoes them back with CORS enabled.
    try {
      const raw = await fetchText(`https://api.hackertarget.com/httpheaders/?q=${encodeURIComponent(target)}`, 20000);
      if (/error|exceeded/i.test(raw.slice(0, 60)) && !raw.includes(':')) {
        localNotes.push(_(lang, 'Header checks were skipped: the header service is rate-limiting right now.'));
      } else {
        const h = parseHeaders(raw);
        const has = (name: string) => Boolean(h[name]);
        if (Object.keys(h).length === 0) {
          localNotes.push(_(lang, 'Header checks were skipped: no headers came back.'));
        } else {
          findings.push({
            id: 'hsts',
            label: 'Strict-Transport-Security',
            state: has('strict-transport-security') ? 'pass' : 'warn',
            detail: has('strict-transport-security') ? h['strict-transport-security'] : _(lang, 'missing — the first request can still be downgraded to http'),
          });
          findings.push({
            id: 'csp',
            label: 'Content-Security-Policy',
            state: has('content-security-policy') ? 'pass' : 'warn',
            detail: has('content-security-policy') ? _(lang, 'present') : _(lang, 'missing — no defence in depth against injected scripts'),
          });
          findings.push({
            id: 'nosniff',
            label: 'X-Content-Type-Options',
            state: has('x-content-type-options') ? 'pass' : 'warn',
            detail: has('x-content-type-options') ? h['x-content-type-options'] : _(lang, 'missing — browsers may sniff a different content type'),
          });
          findings.push({
            id: 'referrer',
            label: 'Referrer-Policy',
            state: has('referrer-policy') ? 'pass' : 'warn',
            detail: has('referrer-policy') ? h['referrer-policy'] : _(lang, 'missing — full URLs leak to third parties'),
          });
          if (h['server']) {
            findings.push({
              id: 'server',
              label: _(lang, 'Server header'),
              state: 'warn',
              detail: `${_(lang, 'announces')}: ${h['server'].slice(0, 60)}`,
            });
          }
        }
      }
    } catch {
      localNotes.push(_(lang, 'Header checks were skipped: the header service could not be reached.'));
    }

    // 3. DNS + certificate — is the host actually resolvable, and when does TLS expire?
    try {
      const resolved = await resolveIPv4(host);
      findings.push({
        id: 'dns',
        label: _(lang, 'DNS resolves'),
        state: resolved.ips.length > 0 ? 'pass' : 'fail',
        detail: resolved.ips.slice(0, 3).join(', ') || _(lang, 'no IPv4 address'),
      });
    } catch {
      findings.push({
        id: 'dns',
        label: _(lang, 'DNS resolves'),
        state: 'warn',
        detail: _(lang, 'the lookup did not answer'),
      });
    }

    try {
      const certs = await fetchJson<Issuance[]>(
        `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(host)}&include_subdomains=true&expand=dns_names`,
        20000,
      );
      certs.sort((a, b) => Date.parse(b.not_before) - Date.parse(a.not_before));
      const latest = certs[0];
      if (!latest) {
        findings.push({
          id: 'cert',
          label: _(lang, 'TLS certificate'),
          state: 'warn',
          detail: _(lang, 'no certificate found in the public logs'),
        });
      } else {
        const days = daysUntil(latest.not_after);
        findings.push({
          id: 'cert',
          label: _(lang, 'TLS certificate'),
          state: days < 0 ? 'fail' : days <= 30 ? 'warn' : 'pass',
          detail: days < 0
            ? _(lang, 'the newest logged certificate has expired')
            : `${days} ${_(lang, 'days until expiry')} · ${latest.issuer?.friendly_name || latest.issuer?.name || ''}`,
        });
      }
    } catch {
      localNotes.push(_(lang, 'Certificate check was skipped: the log service did not answer.'));
    }

    setChecks(findings);
    setNotes(localNotes);
    setLoading(false);
  }

  const passed = checks?.filter(c => c.state === 'pass').length ?? 0;
  const warned = checks?.filter(c => c.state === 'warn').length ?? 0;
  const total = checks?.length ?? 0;
  const score = total > 0 ? Math.round(((passed + warned * 0.5) / total) * 100) : 0;
  const verdict = score >= 80
    ? _(lang, 'Solid foundations — this page gets the basics right.')
    : score >= 55
      ? _(lang, 'Workable, but the gaps below are costing you clicks and shares.')
      : _(lang, 'Several basics are missing. Fix the red and amber items first.');

  const tone = (state: Check['state']) => state === 'pass'
    ? { bg: '#e8f5e9', fg: '#1b5e20', icon: '✓' }
    : state === 'warn'
      ? { bg: '#fff8e1', fg: '#8a6100', icon: '!' }
      : { bg: '#fdecea', fg: '#b3261e', icon: '×' };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Roast My Website')}</h3>
      <p style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', marginTop: 0, marginBottom: 'var(--spacing-md)' }}>
        {_(lang, 'Rude on the surface, honest underneath: this reads the real page, its response headers and its certificate, then tells you what is actually wrong.')}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <input
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !loading) runAudit(); }}
          placeholder="https://example.com"
          style={{ padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
        />
        <button
          onClick={runAudit}
          disabled={loading}
          style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: loading ? 'var(--color-border)' : 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, whiteSpace: 'nowrap' }}
        >
          {loading ? _(lang, 'Auditing...') : _(lang, 'Run the audit')}
        </button>
      </div>

      {error && <div style={{ color: 'var(--color-danger, #e74c3c)', fontSize: '0.85rem', marginBottom: 'var(--spacing-sm)', wordBreak: 'break-word' }}>{error}</div>}

      {checks && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', flexWrap: 'wrap', padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1, color: score >= 80 ? '#1b5e20' : score >= 55 ? '#8a6100' : '#b3261e' }}>{score}</div>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{passed} / {total} {_(lang, 'checks passed')}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', marginTop: '2px' }}>{verdict}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '2px', wordBreak: 'break-all' }}>{audited}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-sm)' }}>
            {checks.map(c => {
              const t = tone(c.state);
              return (
                <div key={c.id} style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'flex-start', padding: 'var(--spacing-xs) var(--spacing-sm)', background: c.state === 'pass' ? 'transparent' : t.bg, borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                  <span style={{ flexShrink: 0, width: '18px', height: '18px', borderRadius: '50%', background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 800, marginTop: '1px' }}>{t.icon}</span>
                  <span style={{ fontSize: '0.78rem', lineHeight: 1.45, wordBreak: 'break-word' }}>
                    <strong>{c.label}</strong>
                    <span style={{ color: 'var(--color-text-secondary)' }}> · {c.detail}</span>
                  </span>
                </div>
              );
            })}
          </div>

          {notes.map((n, i) => (
            <div key={i} style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{n}</div>
          ))}
        </>
      )}

      <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', lineHeight: 1.5, marginTop: 'var(--spacing-md)', marginBottom: 0 }}>
        {_(lang, 'Sources: the rendered page and its meta tags (Microlink), the response headers (HackerTarget), DNS records (public DoH resolvers) and certificate history (Cert Spotter). Every finding is computed from those answers — nothing here is random. Scores are a rule of thumb, not a Google ranking factor.')}
      </p>
    </div>
  );
}
