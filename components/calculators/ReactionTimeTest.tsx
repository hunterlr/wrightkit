'use client';
import { _ } from '@/lib/i18n';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

/**
 * wait   – idle, waiting for the player to start a round
 * armed  – the randomised delay is running, the signal is NOT shown yet
 * ready  – the signal is showing and the clock is running
 * early  – the player clicked during the delay, the round is forfeited
 */
type Phase = 'wait' | 'armed' | 'ready' | 'early';

const ROUNDS_OPTIONS = [3, 5, 7, 10];

export default function ReactionTimeTest({ lang, toolSlug: _toolSlug }: Props) {
  const [phase, setPhase] = useState<Phase>('wait');
  const [rounds, setRounds] = useState(5);
  const [results, setResults] = useState<number[]>([]);
  const [current, setCurrent] = useState(0);
  const startedAt = useRef(0);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (timeout.current) { clearTimeout(timeout.current); timeout.current = null; }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  function start() {
    clearTimers();
    setResults([]);
    setCurrent(0);
    setPhase('wait');
  }

  function beginRound() {
    // The delay runs while the signal is still hidden. Showing the go state
    // immediately would let the player react to the click rather than to the
    // signal, and would make every result close to zero.
    setPhase('armed');
    // A randomised delay prevents the player anticipating a fixed rhythm, which
    // is the single biggest source of artificially fast results.
    const delay = 1200 + Math.random() * 3800;
    timeout.current = setTimeout(() => {
      startedAt.current = performance.now();
      setPhase('ready');
    }, delay);
  }

  function onClick() {
    if (phase === 'wait') { beginRound(); return; }

    if (phase === 'armed') {
      // Clicking before the signal appears forfeits the round, and the
      // results collected so far are kept.
      clearTimers();
      setResults((prev) => [...prev, 0]);
      setCurrent((c) => c + 1);
      setPhase('early');
      setTimeout(() => setPhase('wait'), 700);
      return;
    }

    if (phase === 'ready') {
      clearTimers();
      const ms = Math.round(performance.now() - startedAt.current);
      setPhase('wait');
      const next = [...results, ms];
      setResults(next);
      setCurrent((c) => c + 1);
    }
  }

  const valid = useMemo(() => results.filter((r) => r > 0), [results]);
  const done = results.length >= rounds;
  const forfeited = results.filter((r) => r === 0).length;

  const stats = useMemo(() => {
    if (valid.length === 0) return null;
    const sorted = [...valid].sort((a, b) => a - b);
    const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
    const variance = valid.reduce((a, b) => a + (b - mean) ** 2, 0) / valid.length;
    return {
      best: sorted[0],
      worst: sorted[sorted.length - 1],
      mean: Math.round(mean),
      median: Math.round(sorted[Math.floor(sorted.length / 2)]),
      sd: Math.round(Math.sqrt(variance)),
    };
  }, [valid]);

  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };

  const bg =
    phase === 'ready' ? 'var(--color-success, #16a34a)'
      : phase === 'early' ? 'var(--color-error, #dc2626)'
        : phase === 'armed' ? 'var(--color-text-muted)'
          : 'var(--color-primary)';

  const prompt =
    phase === 'armed' ? _(lang, 'Wait…')
      : phase === 'ready' ? _(lang, 'Now!')
        : phase === 'early' ? _(lang, 'Too early')
          : (results.length === 0 ? _(lang, 'Click to begin') : _(lang, 'Click for the next round'));

  return (
    <div>
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Reaction Time Test')}</h2>

        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label htmlFor="rt-rounds" style={labelStyle}>{_(lang, 'Number of rounds')}</label>
          <select id="rt-rounds" value={rounds} onChange={(e) => setRounds(Number(e.target.value))} disabled={results.length > 0} style={{
            padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)',
          }}>
            {ROUNDS_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        <div style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
          {_(lang, 'Round')} {Math.min(current + 1, rounds)} / {rounds}
        </div>

        <button
          type="button"
          onClick={onClick}
          style={{
            width: '100%', minHeight: 180, borderRadius: 'var(--radius-lg)', border: 'none',
            background: bg, color: '#fff', fontSize: '1.6rem', fontWeight: 800, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
            transition: 'background 80ms linear',
          }}
        >
          {prompt}
        </button>

        <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-md)', flexWrap: 'wrap' }}>
          <button type="button" onClick={start} style={{
            padding: '0.45rem 1.1rem', cursor: 'pointer', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)', background: 'transparent', color: 'var(--color-text)', fontWeight: 600,
          }}>{_(lang, 'Restart')}</button>
          <button type="button" onClick={() => { beginRound(); }} style={{
            padding: '0.45rem 1.1rem', cursor: 'pointer', border: 'none',
            borderRadius: 'var(--radius-sm)', background: 'var(--color-primary)', color: '#fff', fontWeight: 600,
          }}>{_(lang, 'Next round')}</button>
        </div>

        {results.length > 0 && (
          <>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 'var(--spacing-lg) 0 var(--spacing-sm)' }}>{_(lang, 'Results')}</h3>
            <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 'var(--spacing-xs)' }}>
              {results.map((r, i) => (
                <li key={i} style={{
                  display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-sm) var(--spacing-md)',
                  background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem',
                }}>
                  <span>{_(lang, 'Round')} {i + 1}</span>
                  <span>{r === 0 ? _(lang, 'clicked too early') : `${r} ms`}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {done && stats && (
          <>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 'var(--spacing-lg) 0 var(--spacing-sm)' }}>{_(lang, 'Round summary')}</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <tbody>
                {[
                  [_(lang, 'Best'), `${stats.best} ms`],
                  [_(lang, 'Worst'), `${stats.worst} ms`],
                  [_(lang, 'Mean (arithmetic)'), `${stats.mean} ms`],
                  [_(lang, 'Median'), `${stats.median} ms`],
                  [_(lang, 'Standard deviation'), `${stats.sd} ms`],
                  [_(lang, 'Rounds forfeited'), String(forfeited)],
                ].map(([k, v]) => (
                  <tr key={k} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: 'var(--spacing-xs) 0', color: 'var(--color-text-secondary)' }}>{k}</td>
                    <td style={{ padding: 'var(--spacing-xs) 0', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        <p style={{ marginTop: 'var(--spacing-lg)', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
          {_(lang, 'Timing uses performance.now, which is monotonic and unaffected by a system clock change. The delay before each round is randomised between 1.2 and 5 seconds because a predictable rhythm lets you anticipate the signal instead of reacting to it. A typical adult result sits between 200 and 300 milliseconds.')}
        </p>
      </div>
    </div>
  );
}