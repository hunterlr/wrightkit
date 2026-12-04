'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

interface Feature {
  label: string;
  group: 'js' | 'css' | 'media' | 'api';
  test: () => boolean;
}

function safe(fn: () => boolean): boolean {
  try { return fn(); } catch { return false; }
}

function cssSupports(prop: string, value: string): boolean {
  return safe(() => typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports(prop, value));
}

const FEATURES: Feature[] = [
  // JavaScript language features
  { label: 'Async / await', group: 'js', test: () => safe(() => { const f = Object.getPrototypeOf(async function () { /* noop */ }).constructor; return typeof f === 'function'; }) },
  { label: 'Promise.any()', group: 'js', test: () => typeof Promise.any === 'function' },
  { label: 'BigInt', group: 'js', test: () => typeof BigInt === 'function' },
  { label: 'Array.prototype.at()', group: 'js', test: () => typeof [].at === 'function' },
  { label: 'Object.groupBy()', group: 'js', test: () => typeof (Object as unknown as Record<string, unknown>).groupBy === 'function' },
  { label: 'structuredClone()', group: 'js', test: () => typeof structuredClone === 'function' },
  { label: 'Intl.DisplayNames', group: 'js', test: () => typeof Intl !== 'undefined' && 'DisplayNames' in Intl },
  { label: 'Intl.Segmenter', group: 'js', test: () => typeof Intl !== 'undefined' && 'Segmenter' in Intl },

  // CSS layout
  { label: 'CSS Grid', group: 'css', test: () => cssSupports('display', 'grid') },
  { label: 'Flexbox gap', group: 'css', test: () => cssSupports('gap', '1rem') },
  { label: 'aspect-ratio', group: 'css', test: () => cssSupports('aspect-ratio', '16 / 9') },
  { label: ':has()', group: 'css', test: () => safe(() => CSS.supports('selector(:has(a))')) },
  { label: 'Container queries', group: 'css', test: () => cssSupports('container-type', 'inline-size') },
  { label: 'Subgrid', group: 'css', test: () => cssSupports('grid-template-columns', 'subgrid') },
  { label: 'color-mix()', group: 'css', test: () => cssSupports('color', 'color-mix(in srgb, red, blue)') },
  { label: 'dvh units', group: 'css', test: () => cssSupports('height', '100dvh') },
  { label: 'backdrop-filter', group: 'css', test: () => cssSupports('backdrop-filter', 'blur(2px)') },
  { label: 'clamp()', group: 'css', test: () => cssSupports('width', 'clamp(1px, 2vw, 3px)') },

  // Graphics & media
  { label: 'WebGL 2', group: 'media', test: () => safe(() => Boolean(document.createElement('canvas').getContext('webgl2'))) },
  { label: 'WebGPU', group: 'media', test: () => 'gpu' in navigator },
  { label: 'WebP images', group: 'media', test: () => safe(() => document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp')) },
  { label: 'AVIF images', group: 'media', test: () => safe(() => document.createElement('canvas').toDataURL('image/avif').startsWith('data:image/avif')) },
  { label: 'OffscreenCanvas', group: 'media', test: () => typeof OffscreenCanvas === 'function' },
  { label: 'WebCodecs', group: 'media', test: () => typeof VideoDecoder === 'function' },
  { label: 'MediaRecorder', group: 'media', test: () => typeof MediaRecorder === 'function' },
  { label: 'Screen capture', group: 'media', test: () => safe(() => Boolean(navigator.mediaDevices && 'getDisplayMedia' in navigator.mediaDevices)) },
  { label: 'Camera / microphone', group: 'media', test: () => safe(() => Boolean(navigator.mediaDevices && 'getUserMedia' in navigator.mediaDevices)) },

  // Browser APIs
  { label: 'fetch()', group: 'api', test: () => typeof fetch === 'function' },
  { label: 'Service Worker', group: 'api', test: () => 'serviceWorker' in navigator },
  { label: 'Cache Storage', group: 'api', test: () => typeof caches !== 'undefined' },
  { label: 'IndexedDB', group: 'api', test: () => typeof indexedDB !== 'undefined' },
  { label: 'localStorage', group: 'api', test: () => safe(() => { localStorage.setItem('__wk', '1'); localStorage.removeItem('__wk'); return true; }) },
  { label: 'WebSocket', group: 'api', test: () => typeof WebSocket === 'function' },
  { label: 'WebRTC', group: 'api', test: () => typeof RTCPeerConnection === 'function' },
  { label: 'Clipboard API', group: 'api', test: () => safe(() => Boolean(navigator.clipboard && navigator.clipboard.writeText)) },
  { label: 'Web Share', group: 'api', test: () => typeof navigator.share === 'function' },
  { label: 'Notifications', group: 'api', test: () => 'Notification' in window },
  { label: 'Geolocation', group: 'api', test: () => 'geolocation' in navigator },
  { label: 'Speech synthesis', group: 'api', test: () => 'speechSynthesis' in window },
  { label: 'Speech recognition', group: 'api', test: () => 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window },
  { label: 'WebAuthn', group: 'api', test: () => typeof PublicKeyCredential !== 'undefined' },
  { label: 'Payment Request', group: 'api', test: () => typeof PaymentRequest === 'function' },
  { label: 'Web Bluetooth', group: 'api', test: () => 'bluetooth' in navigator },
  { label: 'Web USB', group: 'api', test: () => 'usb' in navigator },
  { label: 'Web MIDI', group: 'api', test: () => 'requestMIDIAccess' in navigator },
  { label: 'Gamepad', group: 'api', test: () => typeof navigator.getGamepads === 'function' },
  { label: 'Vibration', group: 'api', test: () => typeof navigator.vibrate === 'function' },
  { label: 'Compression Streams', group: 'api', test: () => typeof CompressionStream === 'function' },
  { label: 'File System Access', group: 'api', test: () => 'showOpenFilePicker' in window },
  { label: 'Storage quota API', group: 'api', test: () => safe(() => Boolean(navigator.storage && navigator.storage.estimate)) },
  { label: 'ResizeObserver', group: 'api', test: () => typeof ResizeObserver === 'function' },
  { label: 'IntersectionObserver', group: 'api', test: () => typeof IntersectionObserver === 'function' },
];

const GROUP_LABELS: Record<Feature['group'], string> = {
  js: 'JavaScript',
  css: 'CSS layout',
  media: 'Graphics & media',
  api: 'Browser APIs',
};

interface DeviceFact { label: string; value: string }

function deviceFacts(): DeviceFact[] {
  const facts: DeviceFact[] = [];
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string } };
  if (typeof screen !== 'undefined') facts.push({ label: 'Screen', value: `${screen.width}×${screen.height}` });
  facts.push({ label: 'Viewport', value: `${window.innerWidth}×${window.innerHeight}` });
  facts.push({ label: 'Device pixel ratio', value: String(window.devicePixelRatio || 1) });
  if (typeof screen !== 'undefined') facts.push({ label: 'Colour depth', value: `${screen.colorDepth}-bit` });
  facts.push({ label: 'Touch points', value: String(n.maxTouchPoints || 0) });
  if (n.hardwareConcurrency) facts.push({ label: 'Logical cores', value: String(n.hardwareConcurrency) });
  if (n.deviceMemory) facts.push({ label: 'Device memory', value: `${n.deviceMemory} GB` });
  if (n.language) facts.push({ label: 'Language', value: n.language });
  if (n.connection?.effectiveType) facts.push({ label: 'Connection', value: n.connection.effectiveType });
  facts.push({ label: 'Cookies', value: n.cookieEnabled ? 'enabled' : 'blocked' });
  facts.push({ label: 'Do Not Track', value: n.doNotTrack === '1' ? 'on' : 'off' });
  if (typeof matchMedia === 'function') {
    facts.push({ label: 'Prefers dark', value: matchMedia('(prefers-color-scheme: dark)').matches ? 'yes' : 'no' });
    facts.push({ label: 'Prefers reduced motion', value: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'yes' : 'no' });
  }
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua) ? 'Edge'
    : /OPR\/|Opera/.test(ua) ? 'Opera'
      : /Firefox\//.test(ua) ? 'Firefox'
        : /Chrome\//.test(ua) ? 'Chrome'
          : /Safari\//.test(ua) ? 'Safari'
            : 'unknown';
  facts.push({ label: 'Browser', value: browser });
  return facts;
}

export default function CompatibilityChecker({ lang }: Props) {
  const [results, setResults] = useState<{ feature: Feature; ok: boolean }[] | null>(null);
  const [facts, setFacts] = useState<DeviceFact[] | null>(null);
  const [copied, setCopied] = useState(false);

  function runCheck() {
    setResults(FEATURES.map(feature => ({ feature, ok: safe(feature.test) })));
    setFacts(deviceFacts());
    setCopied(false);
  }

  const supported = results?.filter(r => r.ok).length ?? 0;
  const total = results?.length ?? 0;
  const pct = total ? Math.round((supported / total) * 100) : 0;

  async function copyReport() {
    if (!results) return;
    const lines = [
      `Compatibility report — ${new Date().toISOString()}`,
      ...(facts || []).map(f => `${f.label}: ${f.value}`),
      '',
      ...(results.map(r => `${r.ok ? 'YES' : 'NO '} ${GROUP_LABELS[r.feature.group]} · ${r.feature.label}`)),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
    } catch { /* clipboard blocked, nothing else to do */ }
  }

  const groups: Feature['group'][] = ['js', 'css', 'media', 'api'];

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Browser Compatibility Check')}</h3>
      <p style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', marginTop: 0, marginBottom: 'var(--spacing-md)' }}>
        {_(lang, 'Runs a set of feature tests in the browser you are using right now and lists what works. Nothing is uploaded and no page is fetched.')}
      </p>

      <button
        onClick={runCheck}
        style={{ width: '100%', padding: 'var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '1rem', fontWeight: 600, cursor: 'pointer', marginBottom: 'var(--spacing-md)' }}
      >
        {results ? _(lang, 'Run the check again') : _(lang, 'Run compatibility check')}
      </button>

      {results && (
        <>
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--spacing-sm)' }}>
              <span style={{ fontSize: '2.2rem', fontWeight: 800, lineHeight: 1, color: pct >= 90 ? '#1b5e20' : pct >= 70 ? '#8a6100' : '#b3261e' }}>{pct}%</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>{supported}/{total} {_(lang, 'features supported')}</span>
            </div>
            <div style={{ height: '8px', borderRadius: '999px', background: 'var(--color-border)', overflow: 'hidden', marginTop: 'var(--spacing-sm)' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: pct >= 90 ? '#2e7d32' : pct >= 70 ? '#f59e0b' : '#d93025' }} />
            </div>
          </div>

          {groups.map(g => {
            const rows = results.filter(r => r.feature.group === g);
            const okCount = rows.filter(r => r.ok).length;
            return (
              <div key={g} style={{ marginBottom: 'var(--spacing-md)' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 'var(--spacing-xs)' }}>
                  {_(lang, GROUP_LABELS[g])} <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>· {okCount}/{rows.length}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 'var(--spacing-xs)' }}>
                  {rows.map(r => (
                    <div key={r.feature.label} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: 'var(--spacing-xs) var(--spacing-sm)', borderRadius: 'var(--radius-sm)', background: r.ok ? '#f0fdf4' : '#fef2f2', border: `1px solid ${r.ok ? '#bbf7d0' : '#fecaca'}`, fontSize: '0.75rem' }}>
                      <span style={{ color: r.ok ? '#16a34a' : '#dc2626', fontWeight: 800 }}>{r.ok ? '✓' : '✕'}</span>
                      <span>{r.feature.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {facts && (
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-sm)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Your device')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 'var(--spacing-xs)' }}>
                {facts.map(f => (
                  <div key={f.label} style={{ fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>{f.label}: </span><strong style={{ fontFamily: 'monospace' }}>{f.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
            <button onClick={copyReport} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>
              {copied ? _(lang, 'Copied!') : _(lang, 'Copy report')}
            </button>
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', lineHeight: 1.5, marginTop: 'var(--spacing-sm)', marginBottom: 0 }}>
            {_(lang, 'A feature can be reported as missing because the browser disables it by policy, because the device lacks the hardware, or because you are in a private window. Treat it as a map of what this exact browser can do today, not a ranking of browsers.')}
          </p>
        </>
      )}
    </div>
  );
}
