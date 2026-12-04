'use client';
import { _ } from '@/lib/i18n';
import { useState, useRef, useCallback } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

interface LapItem { index: number; time: string; }

function formatMs(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const centis = Math.floor((ms % 1000) / 10);
  return String(hours).padStart(2, '0') + ':' + String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0') + '.' + String(centis).padStart(2, '0');
}

export default function Stopwatch({ lang, toolSlug: _t }: Props) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<LapItem[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef(0);
  const accumRef = useRef(0);

  const start = useCallback(() => {
    if (running) return;
    setRunning(true);
    startRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(accumRef.current + (Date.now() - startRef.current));
    }, 10);
  }, [running]);

  const stop = useCallback(() => {
    if (!running) return;
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    accumRef.current = elapsed;
  }, [running, elapsed]);

  const reset = useCallback(() => {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setElapsed(0);
    accumRef.current = 0;
    setLaps([]);
  }, []);

  const lap = useCallback(() => {
    if (!running) return;
    setLaps(prev => [...prev, { index: prev.length + 1, time: formatMs(elapsed) }]);
  }, [running, elapsed]);

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>
          {_(lang, 'Online Stopwatch')}
        </h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-lg)', fontSize: '0.875rem' }}>
          {_(lang, 'Precise online stopwatch with millisecond accuracy and lap tracking.')}
        </p>

        <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-lg)' }}>
          <div style={{ fontSize: '3rem', fontWeight: 700, fontFamily: 'monospace', color: 'var(--color-primary)' }}>
            {formatMs(elapsed)}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', justifyContent: 'center', marginBottom: 'var(--spacing-lg)', flexWrap: 'wrap' }}>
          {!running ? (
            <button onClick={start} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontWeight: 600, cursor: 'pointer' }}>
              {_(lang, 'Start')}
            </button>
          ) : (
            <button onClick={stop} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-danger, #e74c3c)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontWeight: 600, cursor: 'pointer' }}>
              {_(lang, 'Stop')}
            </button>
          )}
          <button onClick={lap} disabled={!running} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: running ? 'var(--color-secondary, #6c757d)' : 'var(--color-border)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontWeight: 600, cursor: running ? 'pointer' : 'not-allowed' }}>
            {_(lang, 'Lap')}
          </button>
          <button onClick={reset} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-secondary, #6c757d)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontWeight: 600, cursor: 'pointer' }}>
            {_(lang, 'Reset')}
          </button>
        </div>

        {laps.length > 0 && (
          <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', maxHeight: '200px', overflowY: 'auto' }}>
            <h4 style={{ marginBottom: 'var(--spacing-sm)', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
              {_(lang, 'Lap Records')}
            </h4>
            {laps.map(l => (
              <div key={l.index} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-xs) 0', borderBottom: '1px solid var(--color-border)', fontSize: '0.875rem' }}>
                <span>#{l.index}</span>
                <span style={{ fontFamily: 'monospace' }}>{l.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <AdContainer slot="bottom" lang={lang} />
    </div>
  );
}
