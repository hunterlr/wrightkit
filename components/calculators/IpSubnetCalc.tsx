'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function IpSubnetCalc({ lang, toolSlug: _t }: Props) {
  const [ip, setIp] = useState('192.168.1.0');
  const [cidr, setCidr] = useState(24);

  const calcSubnet = () => {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) return null;
    const ipNum = (parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3];
    const mask = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0;
    const network = (ipNum & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const first = network + 1;
    const last = broadcast - 1;
    const hosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.pow(2, 32 - cidr) - 2;
    const toIp = (n: number) => `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;
    return { network: toIp(network), broadcast: toIp(broadcast), first: toIp(first), last: toIp(last), mask: toIp(mask), hosts, cidr };
  };

  const result = calcSubnet();

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'IP Subnet Calculator')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>IP Address</label>
          <input type="text" value={ip} onChange={e => setIp(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.875rem', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>CIDR</label>
          <select value={cidr} onChange={e => setCidr(Number(e.target.value))} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', boxSizing: 'border-box' }}>
            {Array.from({ length: 33 }, (_, i) => i).map(n => <option key={n} value={n}>/{n}</option>)}
          </select>
        </div>
      </div>
      {result ? (
        <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
          {[
            { label:_(lang, 'Subnet Mask'), value: result.mask },
            { label:_(lang, 'Network Address'), value: result.network },
            { label:_(lang, 'First Usable'), value: result.first },
            { label:_(lang, 'Last Usable'), value: result.last },
            { label:_(lang, 'Broadcast'), value: result.broadcast },
            { label:_(lang, 'Usable Hosts'), value: result.hosts.toLocaleString() },
          ].map((row, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', padding: 'var(--spacing-xs) var(--spacing-sm)', borderBottom: '1px solid var(--color-border)', fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{row.label}</span>
              <span style={{ fontFamily: 'monospace' }}>{row.value}</span>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: 'red', fontSize: '0.8rem' }}>{_(lang, 'Please enter a valid IPv4 address')}</p>
      )}
    </div>
  );
}
