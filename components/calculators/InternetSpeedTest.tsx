'use client';
import { _ } from '@/lib/i18n';
import { useState, useCallback } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; dateLabel?: string; }

const ENDPOINT = 'https://speed.cloudflare.com';

function mbps(bytes: number, ms: number): number {
  return ms > 0 ? (bytes * 8) / (ms / 1000) / 1e6 : 0;
}

export default function InternetSpeedTest({ lang, toolSlug: _toolSlug, dateLabel }: Props) {
  const [status, setStatus] = useState<'idle' | 'testing' | 'done'>('idle');
  const [download, setDownload] = useState(0);
  const [upload, setUpload] = useState(0);
  const [ping, setPing] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');

  const startTest = useCallback(async () => {
    setStatus('testing');
    setDownload(0); setUpload(0); setPing(0); setJitter(0); setError('');
    const controller = new AbortController();
    const signal = controller.signal;
    const guard = setTimeout(() => controller.abort(), 90000);

    async function timed(url: string, init?: RequestInit): Promise<{ ms: number; bytes: number }> {
      const t0 = performance.now();
      const res = await fetch(url, { cache: 'no-store', signal, ...init });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      return { ms: performance.now() - t0, bytes: buf.byteLength };
    }

    try {
      setStage(_(lang, 'Measuring latency'));
      const latencies: number[] = [];
      for (let i = 0; i < 6; i++) {
        const { ms } = await timed(`${ENDPOINT}/__down?bytes=1`);
        latencies.push(ms);
      }
      setPing(Math.round(Math.min(...latencies)));
      const diffs = latencies.slice(1).map((v, i) => Math.abs(v - latencies[i]));
      setJitter(Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length));

      setStage(_(lang, 'Measuring download'));
      const downRates: number[] = [];
      for (const bytes of [1000000, 5000000, 20000000]) {
        try {
          const r = await timed(`${ENDPOINT}/__down?bytes=${bytes}`);
          downRates.push(mbps(r.bytes, r.ms));
          setDownload(downRates.reduce((a, b) => a + b, 0) / downRates.length);
        } catch (e) {
          if (signal.aborted) throw e;
          if (downRates.length === 0) throw e;
          break;
        }
      }

      setStage(_(lang, 'Measuring upload'));
      const upRates: number[] = [];
      for (const bytes of [1000000, 5000000]) {
        try {
          const r = await timed(`${ENDPOINT}/__up`, { method: 'POST', body: new Uint8Array(bytes) });
          upRates.push(mbps(bytes, r.ms));
          setUpload(upRates.reduce((a, b) => a + b, 0) / upRates.length);
        } catch (e) {
          if (signal.aborted) throw e;
          if (upRates.length === 0) throw e;
          break;
        }
      }
      setStage('');
      setStatus('done');
    } catch (e) {
      setStage('');
      setStatus('idle');
      setError(signal.aborted && !(e instanceof Error && e.name === 'AbortError')
        ? _(lang, 'Test failed')
        : `${_(lang, 'Test failed')} — ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      clearTimeout(guard);
    }
  }, [lang]);

  const rating = download >= 100 ? _(lang, 'Excellent for multiple users')
    : download >= 25 ? _(lang, 'Good for 4K streaming')
    : download >= 5 ? _(lang, 'Good for HD streaming')
    : download > 0 ? _(lang, 'Basic browsing only') : '';

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Internet Speed Test')}</h3>
      {dateLabel && <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-sm)' }}>{dateLabel}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Download')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{download.toFixed(1)}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Mbps</div>
        </div>
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Upload')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{upload.toFixed(1)}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Mbps</div>
        </div>
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Ping')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{ping}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>ms</div>
        </div>
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Jitter')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{jitter}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>ms</div>
        </div>
      </div>
      {stage && <div style={{ marginBottom: 'var(--spacing-sm)', fontSize: '0.8rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>{stage}</div>}
      {error && <div style={{ marginBottom: 'var(--spacing-sm)', fontSize: '0.8rem', color: 'var(--color-danger, #e74c3c)', textAlign: 'center', wordBreak: 'break-word' }}>{error}</div>}
      <button onClick={startTest} disabled={status === 'testing'} style={{ width: '100%', padding: 'var(--spacing-md)', background: status === 'testing' ? 'var(--color-border)' : 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '1rem', fontWeight: 600, cursor: status === 'testing' ? 'not-allowed' : 'pointer', opacity: status === 'testing' ? 0.6 : 1 }}>
        {status === 'testing' ? (_(lang, 'Testing...')) : status === 'done' ? (_(lang, 'Test Again')) : (_(lang, 'Start Test'))}
      </button>
      {status === 'done' && (
        <div style={{ marginTop: 'var(--spacing-sm)', fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
          {rating && <div style={{ marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>{rating}</div>}
          {_(lang, 'Measured against the Cloudflare speed test network')}
        </div>
      )}
    </div>
  );
}