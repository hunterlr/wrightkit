'use client';

import { _ } from '@/lib/i18n';
import { useState, useEffect, useRef, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }

type Mode = 'work' | 'shortBreak' | 'longBreak';

const DEFAULT_DURATIONS: Record<Mode, number> = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};



export default function PomodoroTimer({ lang, toolSlug: _t }: Props) {
  const [mode, setMode] = useState<Mode>('work');
  const [durations, setDurations] = useState<Record<Mode, number>>({ ...DEFAULT_DURATIONS });
  const [remaining, setRemaining] = useState(durations.work);
  const [running, setRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const remainingRef = useRef(remaining);

  useEffect(() => { remainingRef.current = remaining; }, [remaining]);

  function playAlarm() {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.3;
      osc.start();
      setTimeout(() => {
        osc.frequency.value = 660;
      }, 300);
      setTimeout(() => {
        osc.frequency.value = 880;
      }, 600);
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, 900);
    } catch { /* ignore */ }
  }

  function switchMode(newMode: Mode) {
    setMode(newMode);
    setRemaining(durations[newMode]);
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }

  function tick() {
    remainingRef.current -= 1;
    setRemaining(remainingRef.current);
    if (remainingRef.current <= 0) {
      setRunning(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
      playAlarm();
      if (mode === 'work') {
        const newCount = completedPomodoros + 1;
        setCompletedPomodoros(newCount);
        if (newCount % 4 === 0) {
          switchMode('longBreak');
        } else {
          switchMode('shortBreak');
        }
      } else {
        switchMode('work');
      }
    }
  }

  function start() {
    if (running) return;
    setRunning(true);
    intervalRef.current = setInterval(tick, 1000);
  }

  function pauseTimer() {
    setRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  function reset() {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRemaining(durations[mode]);
    remainingRef.current = durations[mode];
  }

  const totalTime = durations[mode];
  const progress = totalTime > 0 ? (totalTime - remaining) / totalTime : 0;
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference * (1 - progress);

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  const modeLabel = (m: Mode) => ({
    work: _(lang, 'Working'),
    shortBreak: _(lang, 'Short Break'),
    longBreak: _(lang, 'Long Break'),
  })[m];

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Pomodoro Timer')}</h3>

      {/* Mode Tabs */}
      <div style={{ display: 'flex', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        {(['work', 'shortBreak', 'longBreak'] as Mode[]).map(m => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            disabled={running}
            style={{
              flex: 1,
              padding: 'var(--spacing-xs) var(--spacing-sm)',
              background: mode === m ? 'var(--color-primary)' : 'var(--color-bg)',
              color: mode === m ? '#fff' : 'var(--color-text-secondary)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8rem',
              cursor: running ? 'not-allowed' : 'pointer',
              fontWeight: mode === m ? 600 : 400,
              opacity: running && mode !== m ? 0.5 : 1,
            }}
          >
            {modeLabel(m)}
          </button>
        ))}
      </div>

      {/* Circular Timer */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--spacing-md)' }}>
        <svg width="260" height="260" viewBox="0 0 260 260">
          <circle cx="130" cy="130" r="120" fill="none" stroke="var(--color-border)" strokeWidth="8" />
          <circle
            cx="130" cy="130" r="120"
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 130 130)"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
          <text x="130" y="120" textAnchor="middle" fontSize="2.5rem" fontWeight="700" fill="var(--color-text)">
            {formatTime(remaining)}
          </text>
          <text x="130" y="155" textAnchor="middle" fontSize="0.875rem" fill="var(--color-text-secondary)">
            {modeLabel(mode)}
          </text>
        </svg>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        {!running ? (
          <button onClick={start} style={{ flex: 1, width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
            {_(lang, 'Start')}
          </button>
        ) : (
          <button onClick={pauseTimer} style={{ flex: 1, width: "100%", padding: "var(--spacing-sm)", background: "var(--color-warning)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
            {_(lang, 'Pause')}
          </button>
        )}
        <button onClick={reset} style={{ width: "30%", padding: "var(--spacing-sm)", background: "var(--color-secondary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
          {_(lang, 'Reset')}
        </button>
      </div>

      {/* Counter */}
      <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-md)' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          {_(lang, 'Completed: ')}
        </span>
        <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>
          {completedPomodoros}
        </span>
        <span style={{ marginLeft: 'var(--spacing-sm)' }}>
          {Array.from({ length: Math.min(completedPomodoros % 4 || (completedPomodoros > 0 ? 4 : 0), 4) }).map((_, i) => (
            <span key={i} style={{ color: 'var(--color-danger)', fontSize: '1rem' }}>🍅</span>
          ))}
        </span>
      </div>

      {/* Settings Toggle */}
      <button onClick={() => setSettingsOpen(!settingsOpen)} style={{ width: '100%', marginBottom: settingsOpen ? 'var(--spacing-md)' : 0, padding: 'var(--spacing-xs)', background: 'transparent', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: '0.875rem' }}>
        {settingsOpen ? (_(lang, '▲ Hide Settings')) : (_(lang, '▼ Adjust Durations'))}
      </button>

      {/* Settings */}
      {settingsOpen && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
            <div>
              <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
                {_(lang, 'Work Duration (min)')}
              </label>
              <input type="number" min={1} max={120} value={Math.floor(durations.work / 60)} onChange={e => { const v = Math.max(1, parseInt(e.target.value) || 1); setDurations({ ...durations, work: v * 60 }); if (mode === 'work' && !running) { setRemaining(v * 60); remainingRef.current = v * 60; } }} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
                {_(lang, 'Short Break (min)')}
              </label>
              <input type="number" min={1} max={60} value={Math.floor(durations.shortBreak / 60)} onChange={e => { const v = Math.max(1, parseInt(e.target.value) || 1); setDurations({ ...durations, shortBreak: v * 60 }); if (mode === 'shortBreak' && !running) { setRemaining(v * 60); remainingRef.current = v * 60; } }} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
                {_(lang, 'Long Break (min)')}
              </label>
              <input type="number" min={1} max={60} value={Math.floor(durations.longBreak / 60)} onChange={e => { const v = Math.max(1, parseInt(e.target.value) || 1); setDurations({ ...durations, longBreak: v * 60 }); if (mode === 'longBreak' && !running) { setRemaining(v * 60); remainingRef.current = v * 60; } }} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}