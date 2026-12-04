'use client';
import { _ } from '@/lib/i18n';
import { useState, useEffect, useRef } from 'react';
import { ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function CssAnimationGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [animation, setAnimation] = useState('bounce');
  const [duration, setDuration] = useState('1');
  const [easing, setEasing] = useState('ease-in-out');
  const [playing, setPlaying] = useState(true);
  const [key, setKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (playing) {
      timerRef.current = setTimeout(() => setKey(k => k + 1), (parseFloat(duration) * 1000) + 100);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [playing, duration, key]);

  const getCssCode = () => {
    const cssCode = `@keyframes ${animations[animation]} {
      ${animation === 'bounce' ? '0%,100%{transform:translateY(0)} 50%{transform:translateY(-30px)}' : animation === 'fadeIn' ? '0%{opacity:0} 100%{opacity:1}' : animation === 'slideIn' ? '0%{transform:translateX(-50px);opacity:0} 100%{transform:translateX(0);opacity:1}' : animation === 'rotate' ? '0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)}' : '0%,100%{transform:scale(1)} 50%{transform:scale(1.2)}'}
    }`;
    return `.animation-element {
      animation: ${animations[animation]} ${duration}s ${easing} infinite;
    }
    ${cssCode}`;
  };

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(getCssCode());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const downloadCss = () => {
    const blob = new Blob([getCssCode()], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${animation}-animation.css`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const animations: Record<string, string> = {
    bounce: 'bounce',
    fadeIn: 'fadeIn',
    slideIn: 'slideIn',
    rotate: 'rotate',
    pulse: 'pulse',
  };

  const getAnimStyle = (): React.CSSProperties => ({
    width: '60px',
    height: '60px',
    background: 'var(--color-primary)',
    borderRadius: 'var(--radius-sm)',
    animation: playing ? `${animations[animation]} ${duration}s ${easing} infinite` : 'none',
  });

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CSS Animation Generator')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Animation')}</label>
          <select value={animation} onChange={e => { setAnimation(e.target.value); setKey(k => k + 1); }} style={{ width: '100%', padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            {Object.keys(animations).map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Duration')}</label>
          <input type="number" value={duration} onChange={e => setDuration(e.target.value)} min="0.1" max="10" step="0.1" style={{ width: '100%', padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }} />
          <input type="range" min="0.1" max="3" step="0.1" value={Math.min(3, Math.max(0.1, parseFloat(duration) || 1))} onChange={e => setDuration(e.target.value)} aria-label={_(lang, 'Duration')} style={{ width: '100%', marginTop: 'var(--spacing-xs)', accentColor: 'var(--color-primary)' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Easing')}</label>
          <select value={easing} onChange={e => setEasing(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            <option value="ease">ease</option>
            <option value="ease-in">ease-in</option>
            <option value="ease-out">ease-out</option>
            <option value="ease-in-out">ease-in-out</option>
            <option value="linear">linear</option>
          </select>
        </div>
      </div>
      <div style={{ padding: 'var(--spacing-xl)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '120px', marginBottom: 'var(--spacing-md)' }}>
        <div key={key} style={getAnimStyle()} />
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
        <button onClick={() => setPlaying(!playing)} style={{ flex: 1, padding: 'var(--spacing-sm)', background: playing ? '#ef4444' : 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', cursor: 'pointer' }}>
          {playing ? (_(lang, '⏸ Pause')) : (_(lang, '▶ Play'))}
        </button>
        <button onClick={() => setKey(k => k + 1)} style={{ flex: 1, padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', cursor: 'pointer', color: 'var(--color-text)' }}>
          {_(lang, '🔄 Replay')}
        </button>
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-md)' }}>
        <button onClick={copyCss} style={{ flex: 1, padding: 'var(--spacing-sm)', background: copied ? '#22c55e' : 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
          {copied ? (_(lang, '✓ Copied')) : (_(lang, '📋 Copy CSS'))}
        </button>
        <button onClick={downloadCss} style={{ flex: 1, padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--color-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
          {_(lang, '💾 Download CSS')}
        </button>
      </div>
      <style>{`
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-30px)} }
        @keyframes fadeIn { 0%{opacity:0} 100%{opacity:1} }
        @keyframes slideIn { 0%{transform:translateX(-50px);opacity:0} 100%{transform:translateX(0);opacity:1} }
        @keyframes rotate { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.2)} }
      `}</style>
    </div>
  );
}