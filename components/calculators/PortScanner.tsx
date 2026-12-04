'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { cleanHost, fetchJson, looksLikeDomain, looksLikeIPv4, resolveIPv4 } from '@/lib/net';

interface Props { lang: string; toolSlug: string; }

const SERVICE_NAMES: Record<number, string> = {
  20: 'FTP data', 21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS',
  67: 'DHCP', 69: 'TFTP', 80: 'HTTP', 110: 'POP3', 111: 'rpcbind', 123: 'NTP',
  135: 'MS RPC', 137: 'NetBIOS', 138: 'NetBIOS', 139: 'NetBIOS', 143: 'IMAP',
  161: 'SNMP', 389: 'LDAP', 443: 'HTTPS', 445: 'SMB', 465: 'SMTPS', 500: 'IKE',
  514: 'Syslog', 587: 'SMTP submission', 636: 'LDAPS', 873: 'rsync', 990: 'FTPS',
  993: 'IMAPS', 995: 'POP3S', 1080: 'SOCKS', 1433: 'Microsoft SQL Server',
  1521: 'Oracle', 1723: 'PPTP', 2049: 'NFS', 2082: 'cPanel', 2083: 'cPanel (TLS)',
  2086: 'WHM', 2087: 'WHM (TLS)', 2095: 'Webmail', 2096: 'Webmail (TLS)',
  2375: 'Docker', 2376: 'Docker (TLS)', 3000: 'Dev server', 3306: 'MySQL',
  3389: 'Remote Desktop', 4443: 'HTTPS alt', 5000: 'Dev server', 5060: 'SIP',
  5432: 'PostgreSQL', 5900: 'VNC', 6379: 'Redis', 8000: 'HTTP alt', 8080: 'HTTP alt',
  8081: 'HTTP alt', 8443: 'HTTPS alt', 8880: 'HTTP alt', 8888: 'HTTP alt',
  9000: 'App server', 9090: 'Web console', 9200: 'Elasticsearch', 9300: 'Elasticsearch',
  11211: 'Memcached', 27017: 'MongoDB', 27018: 'MongoDB',
};

const REFERENCE_PORTS = [21, 22, 23, 25, 53, 80, 110, 143, 443, 445, 587, 993, 995, 1433, 3306, 3389, 5432, 6379, 8080, 8443, 27017];

interface InternetDb {
  ip?: string;
  ports?: number[];
  hostnames?: string[];
  cpes?: string[];
  vulns?: string[];
  tags?: string[];
}

export default function PortScanner({ lang }: Props) {
  const [target, setTarget] = useState('');
  const [ip, setIp] = useState('');
  const [data, setData] = useState<InternetDb | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');

  const refRows = REFERENCE_PORTS
    .map(p => ({ port: p, service: SERVICE_NAMES[p] || 'unknown' }))
    .filter(p => String(p.port).includes(filter) || p.service.toLowerCase().includes(filter.toLowerCase()));

  async function handleCheck() {
    const host = cleanHost(target);
    setData(null);
    setNotFound(false);
    setError('');
    setIp('');
    if (!host) { setError(_(lang, 'Enter a hostname or IP address')); return; }
    if (!looksLikeDomain(host) && !looksLikeIPv4(host)) { setError(_(lang, 'That does not look like a hostname or IP address')); return; }
    setLoading(true);
    try {
      const resolved = await resolveIPv4(host);
      if (resolved.ips.length === 0) {
        setError(_(lang, 'No IPv4 address found for this host'));
        return;
      }
      setIp(resolved.ips[0]);
      try {
        const json = await fetchJson<InternetDb>(`https://internetdb.shodan.io/${encodeURIComponent(resolved.ips[0])}`, 15000);
        setData(json);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (/404/.test(msg)) setNotFound(true);
        else throw e;
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(/429/.test(msg)
        ? _(lang, 'A free API this tool depends on is rate-limiting requests right now. Try again in a minute.')
        : `${_(lang, 'Query failed')} — ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  const ports = (data?.ports || []).filter(Boolean).slice().sort((a, b) => a - b);

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Port Check')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)' }}>
        <input
          value={target}
          onChange={e => setTarget(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !loading) handleCheck(); }}
          placeholder={_(lang, 'Hostname or IP, e.g. example.com')}
          style={{ padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
        />
        <button
          onClick={handleCheck}
          disabled={loading}
          style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 600, opacity: loading ? 0.6 : 1 }}
        >
          {loading ? '...' : _(lang, 'Check ports')}
        </button>
      </div>

      {error && <div style={{ color: 'var(--color-danger, #e74c3c)', fontSize: '0.85rem', marginBottom: 'var(--spacing-sm)', wordBreak: 'break-word' }}>{error}</div>}

      {ip && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)' }}>
          <div style={{ fontSize: '0.8rem', marginBottom: 'var(--spacing-sm)' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Resolved IP')}: </span>
            <strong style={{ fontFamily: 'monospace' }}>{ip}</strong>
          </div>

          {notFound && (
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
              {_(lang, 'This IP address is not in the scan index, which usually means no open port was ever recorded for it. Shared hosting and brand-new addresses often land here.')}
            </div>
          )}

          {data && (
            <>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>
                {_(lang, 'Open ports observed')} · {ports.length}
              </div>
              {ports.length === 0 ? (
                <div style={{ fontSize: '0.85rem' }}>{_(lang, 'No open ports recorded for this address')}</div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-sm)' }}>
                  {ports.map(p => (
                    <span key={p} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '999px', background: 'var(--color-primary-light)', fontSize: '0.78rem', fontFamily: 'monospace' }}>
                      <strong>{p}</strong>
                      <span style={{ fontFamily: 'inherit', color: 'var(--color-text-secondary)' }}>{SERVICE_NAMES[p] || _(lang, 'unknown')}</span>
                    </span>
                  ))}
                </div>
              )}

              {data.hostnames && data.hostnames.length > 0 && (
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '4px', wordBreak: 'break-all' }}>
                  {_(lang, 'Hostnames seen')}: <span style={{ fontFamily: 'monospace' }}>{data.hostnames.slice(0, 8).join(', ')}</span>
                </div>
              )}
              {data.vulns && data.vulns.length > 0 && (
                <div style={{ fontSize: '0.75rem', color: '#b3261e', wordBreak: 'break-all' }}>
                  {_(lang, 'Known vulnerabilities')}: <span style={{ fontFamily: 'monospace' }}>{data.vulns.slice(0, 8).join(', ')}</span>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', lineHeight: 1.5, marginTop: 0, marginBottom: 'var(--spacing-lg)' }}>
        {_(lang, 'Ports come from Shodan InternetDB, an index built from internet-wide scans. It is a record of what those scans saw open, not a live probe from your browser — a port closed since the last scan may still be listed, and a port that was never scanned will not be.')}
      </p>

      <h4 style={{ marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'Common Port Reference')}</h4>
      <input
        value={filter}
        onChange={e => setFilter(e.target.value)}
        placeholder={_(lang, 'Search ports...')}
        style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', marginBottom: 'var(--spacing-md)' }}
      />
      <div style={{ display: 'grid', gap: 'var(--spacing-xs)' }}>
        {refRows.map(p => (
          <div key={p.port} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)' }}>
            <span style={{ fontFamily: 'monospace', fontWeight: 700, minWidth: '56px', color: 'var(--color-primary)' }}>{p.port}</span>
            <span style={{ fontSize: '0.82rem' }}>{p.service}</span>
          </div>
        ))}
        {refRows.length === 0 && <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'No matching port')}</div>}
      </div>
    </div>
  );
}
