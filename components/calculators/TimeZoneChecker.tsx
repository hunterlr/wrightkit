'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const timeZones = [
  'UTC',
  // Asia
  'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Singapore', 'Asia/Tokyo', 'Asia/Seoul',
  'Asia/Kolkata', 'Asia/Dubai', 'Asia/Bangkok', 'Asia/Jakarta', 'Asia/Manila',
  'Asia/Karachi', 'Asia/Riyadh', 'Asia/Tehran', 'Asia/Ho_Chi_Minh', 'Asia/Kuala_Lumpur',
  'Asia/Taipei', 'Asia/Yangon', 'Asia/Dhaka', 'Asia/Kathmandu', 'Asia/Tashkent',
  // Europe
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Madrid', 'Europe/Rome',
  'Europe/Amsterdam', 'Europe/Moscow', 'Europe/Istanbul', 'Europe/Zurich', 'Europe/Stockholm',
  'Europe/Warsaw', 'Europe/Athens', 'Europe/Helsinki', 'Europe/Vienna', 'Europe/Prague',
  'Europe/Lisbon', 'Europe/Dublin', 'Europe/Brussels', 'Europe/Copenhagen', 'Europe/Budapest',
  // Americas
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Phoenix', 'America/Anchorage', 'America/Toronto', 'America/Vancouver',
  'America/Mexico_City', 'America/Sao_Paulo', 'America/Buenos_Aires', 'America/Lima',
  'America/Bogota', 'America/Santiago', 'America/Caracas', 'America/Halifax',
  // Oceania
  'Australia/Sydney', 'Australia/Melbourne', 'Australia/Perth', 'Australia/Brisbane',
  'Pacific/Auckland', 'Pacific/Fiji', 'Pacific/Honolulu', 'Pacific/Guam',
  // Africa
  'Africa/Cairo', 'Africa/Lagos', 'Africa/Johannesburg', 'Africa/Nairobi',
  'Africa/Casablanca', 'Africa/Accra', 'Africa/Addis_Ababa', 'Africa/Dar_es_Salaam',
];

export default function TimeZoneChecker({ lang, toolSlug: _toolSlug }: Props) {
  const [inputTime, setInputTime] = useState('12:00');
  const [fromZone, setFromZone] = useState('UTC');
  const [toZone, setToZone] = useState('Asia/Shanghai');
  const [results, setResults] = useState<{ zone: string; time: string }[]>([]);

  function convertTime() {
    const [hours, minutes] = inputTime.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return;
    const now = new Date();
    now.setUTCHours(hours, minutes, 0, 0);
    const offsetMs = getTimezoneOffset(fromZone, now) - getTimezoneOffset('UTC', now);
    const baseTime = now.getTime() + offsetMs;

    const converted = timeZones.map(zone => {
      const zOffset = getTimezoneOffset(zone, new Date(baseTime));
      const zTime = new Date(baseTime + (zOffset - getTimezoneOffset('UTC', new Date(baseTime))) * 60000);
      const h = zTime.getUTCHours().toString().padStart(2, '0');
      const m = zTime.getUTCMinutes().toString().padStart(2, '0');
      const dayOffset = Math.floor((zTime.getTime() - now.getTime() + offsetMs) / 86400000);
      const dayLabel = dayOffset === 0 ? '' : dayOffset > 0 ? ` (+${dayOffset}d)` : ` (${dayOffset}d)`;
      return { zone, time: `${h}:${m}${dayLabel}` };
    });
    setResults(converted);
  }

  function getTimezoneOffset(tz: string, date: Date): number {
    const utcStr = date.toLocaleString('en-US', { timeZone: 'UTC' });
    const tzStr = date.toLocaleString('en-US', { timeZone: tz });
    return (new Date(tzStr).getTime() - new Date(utcStr).getTime()) / 60000;
  }

  const searchPlaceholder = _(lang, 'Search timezone...');

  return (
    <>
      <datalist id="tz-list">
        {timeZones.map(tz => <option key={tz} value={tz} />)}
      </datalist>
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <AdContainer slot="top" lang={lang} />
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Time Zone Checker')}</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Time')}</label>
            <input type="text" value={inputTime} onChange={e => setInputTime(e.target.value)} placeholder="HH:MM" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', fontFamily: 'monospace' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'From')}</label>
            <input list="tz-list" value={fromZone} onChange={e => setFromZone(e.target.value)} placeholder={searchPlaceholder} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'To')}</label>
            <input list="tz-list" value={toZone} onChange={e => setToZone(e.target.value)} placeholder={searchPlaceholder} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem' }} />
          </div>
        </div>
        <button onClick={convertTime} style={{ width: '100%', marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Convert')}</button>
        {results.length > 0 && (
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', maxHeight: '200px', overflowY: 'auto' }}>
            {results.map(r => (
              <div key={r.zone} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-xs) 0', fontSize: '0.875rem', borderBottom: '1px solid var(--color-border)', backgroundColor: r.zone === toZone ? 'rgba(59,130,246,0.1)' : 'transparent', borderRadius: 'var(--radius-sm)', paddingLeft: 'var(--spacing-xs)', paddingRight: 'var(--spacing-xs)' }}>
                <span style={{ color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>{r.zone}</span>
                <span style={{ fontWeight: 600, color: r.zone === toZone ? 'var(--color-primary)' : 'var(--color-text)', fontFamily: 'monospace' }}>{r.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}