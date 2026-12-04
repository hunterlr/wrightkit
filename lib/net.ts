/**
 * Shared browser-side network helpers.
 *
 * Everything here runs in the visitor's browser, so every endpoint must be a
 * public API that sends `Access-Control-Allow-Origin`. Each call has a hard
 * timeout: a hung request must never leave a tool spinning forever.
 */

export interface DnsRecord {
  type: string;
  value: string;
  ttl: string;
}

export const DNS_TYPE_NAMES: Record<number, string> = {
  1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 12: 'PTR', 15: 'MX', 16: 'TXT',
  28: 'AAAA', 29: 'LOC', 33: 'SRV', 35: 'NAPTR', 43: 'DS', 44: 'SSHFP',
  46: 'RRSIG', 47: 'NSEC', 48: 'DNSKEY', 50: 'NSEC3', 52: 'TLSA', 53: 'SMIMEA',
  59: 'CDS', 60: 'CDNSKEY', 61: 'OPENPGPKEY', 64: 'SVCB', 65: 'HTTPS', 257: 'CAA',
};

interface DohProvider {
  name: string;
  url: string;
  headers?: Record<string, string>;
}

/**
 * Ordered by reachability rather than prestige: AliDNS answers from mainland
 * China where dns.google and cloudflare-dns.com are usually blocked, and the
 * JSON shape is the same for all three.
 */
const DOH_PROVIDERS: DohProvider[] = [
  { name: 'AliDNS', url: 'https://dns.alidns.com/resolve' },
  { name: 'Cloudflare', url: 'https://cloudflare-dns.com/dns-query', headers: { accept: 'application/dns-json' } },
  { name: 'Google Public DNS', url: 'https://dns.google/resolve' },
];

/** Strip scheme, path, credentials and port; lowercase; drop the trailing dot. */
export function cleanHost(raw: string): string {
  let s = raw.trim().toLowerCase();
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  s = s.split('/')[0].split('?')[0].split('#')[0];
  s = s.replace(/^[^@]*@/, '');
  s = s.replace(/:\d+$/, '');
  s = s.replace(/\.$/, '');
  return s;
}

export function looksLikeDomain(host: string): boolean {
  return /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host);
}

export function looksLikeIPv4(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  return parts.every(p => /^\d{1,3}$/.test(p) && Number(p) <= 255);
}

export function buildUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** fetch() with a hard timeout that also honours an outer abort signal. */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 15000,
  outer?: AbortSignal,
): Promise<Response> {
  const controller = new AbortController();
  const onOuterAbort = () => controller.abort();
  if (outer) {
    if (outer.aborted) controller.abort();
    else outer.addEventListener('abort', onOuterAbort, { once: true });
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener('abort', onOuterAbort);
  }
}

export async function fetchJson<T>(url: string, timeoutMs = 15000, init: RequestInit = {}): Promise<T> {
  const res = await fetchWithTimeout(url, init, timeoutMs);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

export async function fetchText(url: string, timeoutMs = 15000): Promise<string> {
  const res = await fetchWithTimeout(url, {}, timeoutMs);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function isDnsJson(data: unknown): data is { Status: number; Answer?: { type: number; TTL: number; data: string }[] } {
  return typeof data === 'object' && data !== null && typeof (data as { Status?: unknown }).Status === 'number';
}

export class DnsError extends Error {
  constructor(public code: 'NXDOMAIN' | 'FAILED', message: string) {
    super(message);
    this.name = 'DnsError';
  }
}

/**
 * Query one record type, walking the provider list until one answers. Returns
 * the provider that produced the answer so the UI can name it.
 */
export async function dohLookup(
  name: string,
  type: string,
  signal?: AbortSignal,
): Promise<{ rows: DnsRecord[]; provider: string }> {
  let lastError = '';
  for (const provider of DOH_PROVIDERS) {
    try {
      const url = `${provider.url}?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`;
      const data = await fetchJson<unknown>(url, 12000, { headers: provider.headers, signal });
      if (!isDnsJson(data)) throw new Error('unexpected response');
      if (data.Status === 3) throw new DnsError('NXDOMAIN', 'NXDOMAIN');
      if (data.Status !== 0) throw new Error(`DNS status ${data.Status}`);
      const rows = (data.Answer || []).map(a => ({
        type: DNS_TYPE_NAMES[a.type] || String(a.type),
        value: a.data,
        ttl: String(a.TTL),
      }));
      return { rows, provider: provider.name };
    } catch (e) {
      if (e instanceof DnsError) throw e;
      lastError = e instanceof Error ? e.message : String(e);
    }
  }
  throw new DnsError('FAILED', lastError || 'no DNS provider answered');
}

/** Resolve A records for a host, returning every IPv4 address. */
export async function resolveIPv4(
  host: string,
  signal?: AbortSignal,
): Promise<{ ips: string[]; provider: string }> {
  if (looksLikeIPv4(host)) return { ips: [host], provider: 'input' };
  const { rows, provider } = await dohLookup(host, 'A', signal);
  const ips = rows.map(r => r.value.trim()).filter(looksLikeIPv4);
  return { ips: Array.from(new Set(ips)), provider };
}

/** RDAP answers 404 with a JSON body when the registry has no record. */
export class RdapError extends Error {
  constructor(public code: 'NOT_FOUND' | 'BLOCKED' | 'FAILED', message: string) {
    super(message);
    this.name = 'RdapError';
  }
}

interface RdapBootstrap {
  services: [string[], string[]][];
}

/**
 * IANA's bootstrap file maps every TLD to the registry that serves its RDAP
 * records. Fetch it once per page, and fall back to the rdap.org redirector
 * only for TLDs that are missing from the file.
 */
let rdapBootstrapCache: RdapBootstrap | null = null;

async function rdapBases(tld: string, signal?: AbortSignal): Promise<string[]> {
  if (!rdapBootstrapCache) {
    rdapBootstrapCache = await fetchJson<RdapBootstrap>('https://data.iana.org/rdap/dns.json', 9000, { signal });
  }
  const entry = rdapBootstrapCache.services.find(([tlds]) =>
    tlds.some(t => t.toLowerCase() === tld),
  );
  return entry ? entry[1] : [];
}

export async function rdapLookup(
  domain: string,
  signal?: AbortSignal,
): Promise<{ data: Record<string, unknown>; endpoint: string }> {
  const tld = domain.split('.').pop()?.toLowerCase() || '';
  let bases: string[] = [];
  try {
    bases = await rdapBases(tld, signal);
  } catch {
    bases = [];
  }
  const urls = bases.map(base => `${base.replace(/\/+$/, '')}/domain/${encodeURIComponent(domain)}`);
  urls.push(`https://rdap.org/domain/${encodeURIComponent(domain)}`);

  let lastError = '';
  let blocked = false;
  for (const url of urls) {
    try {
      // 9s per endpoint, so a hung registry still leaves room for the next one
      // inside the caller's 25s budget.
      const res = await fetchWithTimeout(url, {}, 9000, signal);
      if (res.status === 404) {
        throw new RdapError('NOT_FOUND', 'not found');
      }
      if (!res.ok) {
        lastError = `HTTP ${res.status}`;
        continue;
      }
      const data = await res.json() as Record<string, unknown>;
      return { data, endpoint: new URL(url).hostname };
    } catch (e) {
      if (e instanceof RdapError) throw e;
      // An AbortError from our own per-request timer means this registry is
      // slow (Verisign resets connections from some networks): try the next
      // one. Only the caller's overall signal should end the chain.
      if (e instanceof Error && e.name === 'AbortError') {
        if (signal?.aborted) throw e;
        lastError = 'timeout';
        continue;
      }
      // A TypeError here is the browser refusing to read the response: either
      // the registry sends no CORS header or the network dropped the request.
      if (e instanceof TypeError) blocked = true;
      else lastError = e instanceof Error ? e.message : String(e);
    }
  }
  if (blocked && !lastError) throw new RdapError('BLOCKED', 'blocked');
  throw new RdapError('FAILED', lastError || 'no RDAP server answered');
}

export function daysUntil(iso: string): number {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return NaN;
  return Math.ceil((t - Date.now()) / 86400000);
}

export function shortDate(iso: string, lang: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  const localeMap: Record<string, string> = { zh: 'zh-CN', es: 'es-ES', hi: 'hi-IN', fr: 'fr-FR', de: 'de-DE', en: 'en-US' };
  return new Date(t).toLocaleDateString(localeMap[lang] || 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
