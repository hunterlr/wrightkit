'use client';
import { _ } from '@/lib/i18n';
import { useState, useEffect } from 'react';
import type { CSSProperties } from 'react';

interface Props { lang: string; toolSlug: string; }

type Mode = 'timer' | 'date';

const PRESETS = [1, 3, 5, 10, 25, 60];

/* Remaining time rounds up to the next whole second, so a freshly started
   5-minute timer reads 05:00 rather than 04:59. */
function split(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

function pad(n: number) { return String(n).padStart(2, '0'); }

/* Timer mode is capped at 999 minutes, so this never needs a days field. */
function formatDuration(ms: number): string {
  const { hours, minutes, seconds } = split(ms);
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
}

function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const inputStyle: CSSProperties = {
  width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)',
  border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
  background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem',
};

const labelStyle: CSSProperties = {
  display: 'block', marginBottom: 'var(--spacing-xs)',
  color: 'var(--color-text-secondary)', fontSize: '0.875rem',
};

const buttonStyle: CSSProperties = {
  flex: 1, padding: 'var(--spacing-sm) var(--spacing-md)', border: 'none',
  borderRadius: 'var(--radius-sm)', fontSize: '1rem', fontWeight: 600,
};

const mono = 'var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)';

export default function CountdownTimer({ lang, toolSlug: _toolSlug }: Props) {
  const [mode, setMode] = useState<Mode>('timer');

  // timer mode
  const [minutes, setMinutes] = useState('5');
  const [seconds, setSeconds] = useState('0');

  // date mode
  const [targetDate, setTargetDate] = useState('');
  const [targetTime, setTargetTime] = useState('00:00');

  const [deadline, setDeadline] = useState<number | null>(null);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [now, setNow] = useState<number | null>(null);

  // Wall clock. Only rendered after mount, so server output and the first
  // client render agree.
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (deadline == null) return;
    const tick = () => {
      const diff = deadline - Date.now();
      if (diff <= 0) {
        setRemainingMs(0);
        setRunning(false);
        setFinished(true);
        setDeadline(null);
        return;
      }
      setRemainingMs(diff);
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [deadline]);

  const minutesNum = Math.max(0, Math.min(999, parseInt(minutes, 10) || 0));
  const secondsNum = Math.max(0, Math.min(59, parseInt(seconds, 10) || 0));
  const timerTotal = minutesNum * 60000 + secondsNum * 1000;

  function start() {
    if (running) return;
    let ms: number;
    if (mode === 'timer') {
      if (timerTotal <= 0) return;
      ms = remainingMs && remainingMs > 0 ? remainingMs : timerTotal;
    } else {
      if (!targetDate) return;
      const target = new Date(`${targetDate}T${targetTime || '00:00'}`).getTime();
      ms = target - Date.now();
      if (ms <= 0) { setRemainingMs(0); setFinished(true); return; }
    }
    setFinished(false);
    setRemainingMs(ms);
    setDeadline(Date.now() + ms);
    setRunning(true);
  }

  function pause() {
    setDeadline(null);
    setRunning(false);
  }

  function reset() {
    setDeadline(null);
    setRunning(false);
    setRemainingMs(null);
    setFinished(false);
  }

  function pickPreset(min: number) {
    if (running) return;
    setMinutes(String(min));
    setSeconds('0');
    reset();
  }

  function switchMode(next: Mode) {
    if (next === mode) return;
    reset();
    setMode(next);
  }

  const shownMs = mode === 'date' ? (remainingMs ?? 0) : (remainingMs ?? timerTotal);
  const parts = split(shownMs);
  const canStart = mode === 'timer' ? timerTotal > 0 : Boolean(targetDate);

  const tabStyle = (active: boolean): CSSProperties => ({
    flex: 1, padding: 'var(--spacing-xs) var(--spacing-sm)',
    background: active ? 'var(--color-primary)' : 'var(--color-bg)',
    color: active ? '#fff' : 'var(--color-text-secondary)',
    border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
    fontSize: '0.875rem', fontWeight: active ? 600 : 400, cursor: 'pointer',
  });

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
        <h3 style={{ margin: 0 }}>{_(lang, 'Countdown Timer')}</h3>
        <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          {_(lang, 'Current time')}:{' '}
          <span style={{ fontFamily: mono, fontWeight: 600, color: 'var(--color-text)' }}>
            {now == null ? '--:--:--' : formatClock(now)}
          </span>
        </span>
      </div>

      <div style={{ display: 'flex', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        <button style={tabStyle(mode === 'timer')} onClick={() => switchMode('timer')}>{_(lang, 'Timer')}</button>
        <button style={tabStyle(mode === 'date')} onClick={() => switchMode('date')}>{_(lang, 'To a date')}</button>
      </div>

      {mode === 'timer' ? (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', gap: 'var(--spacing-xs)', alignItems: 'center', flexWrap: 'wrap', marginBottom: 'var(--spacing-sm)' }}>
            <span style={{ ...labelStyle, marginBottom: 0 }}>{_(lang, 'Minutes')}:</span>
            {PRESETS.map(min => (
              <button
                key={min}
                onClick={() => pickPreset(min)}
                disabled={running}
                style={{
                  padding: '2px var(--spacing-sm)', borderRadius: '999px',
                  border: '1px solid var(--color-border)',
                  background: minutesNum === min && secondsNum === 0 ? 'var(--color-primary-light)' : 'var(--color-bg)',
                  color: 'var(--color-text)', fontSize: '0.85rem',
                  cursor: running ? 'not-allowed' : 'pointer', opacity: running ? 0.5 : 1,
                }}
              >{min}</button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
            <div>
              <label style={labelStyle}>{_(lang, 'Minutes')}</label>
              <input type="number" min={0} max={999} value={minutes} disabled={running}
                onChange={e => { setMinutes(e.target.value); reset(); }} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>{_(lang, 'Seconds')}</label>
              <input type="number" min={0} max={59} value={seconds} disabled={running}
                onChange={e => { setSeconds(e.target.value); reset(); }}
                onBlur={() => setSeconds(String(secondsNum))} style={inputStyle} />
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
          <div>
            <label style={labelStyle}>{_(lang, 'Target Date')}</label>
            <input type="date" value={targetDate} disabled={running}
              onChange={e => { setTargetDate(e.target.value); reset(); }} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>{_(lang, 'Target Time')}</label>
            <input type="time" value={targetTime} disabled={running}
              onChange={e => { setTargetTime(e.target.value); reset(); }} style={inputStyle} />
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        {running ? (
          <button onClick={pause} style={{ ...buttonStyle, background: 'var(--color-warning)', color: '#fff' }}>{_(lang, 'Pause')}</button>
        ) : (
          <button onClick={start} disabled={!canStart} style={{ ...buttonStyle, background: 'var(--color-primary)', color: '#fff', cursor: canStart ? 'pointer' : 'not-allowed', opacity: canStart ? 1 : 0.5 }}>
            {remainingMs && remainingMs > 0 ? _(lang, 'Resume') : _(lang, 'Start')}
          </button>
        )}
        <button onClick={reset} style={{ ...buttonStyle, background: 'var(--color-secondary)', color: '#fff' }}>{_(lang, 'Reset')}</button>
      </div>

      <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
        {mode === 'timer' ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: mono, fontSize: '2.5rem', fontWeight: 700, lineHeight: 1.2, color: finished ? 'var(--color-text-secondary)' : 'var(--color-primary)' }}>
              {formatDuration(shownMs)}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
              {finished ? _(lang, 'Time is up!') : running ? _(lang, 'Counting down') : _(lang, 'Ready')}
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
            <div><div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>{parts.days}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Days')}</div></div>
            <div><div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{parts.hours}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Hours')}</div></div>
            <div><div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-text)' }}>{parts.minutes}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Minutes')}</div></div>
            <div><div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>{parts.seconds}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Seconds')}</div></div>
          </div>
        )}
      </div>
      {mode === 'date' && !remainingMs && (
        <div style={{ textAlign: 'center', marginTop: 'var(--spacing-sm)', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          {finished ? _(lang, 'Time is up!') : _(lang, 'Pick a date and press Start')}
        </div>
      )}
    </div>
  );
}
