'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function PeriodOvulationCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [lastPeriod, setLastPeriod] = useState('');
  const [cycleLength, setCycleLength] = useState('28');
  const [periodLength, setPeriodLength] = useState('5');
  const [result, setResult] = useState<{ ovulation: string; fertileStart: string; fertileEnd: string; nextPeriod: string; safeStart: string; safeEnd: string } | null>(null);

  function calculate() {
    if (!lastPeriod) return;
    const last = new Date(lastPeriod);
    const cycle = parseInt(cycleLength) || 28;
    const period = parseInt(periodLength) || 5;
    const ovulation = new Date(last);
    ovulation.setDate(last.getDate() + cycle - 14);
    const fertileStart = new Date(ovulation);
    fertileStart.setDate(ovulation.getDate() - 5);
    const fertileEnd = new Date(ovulation);
    fertileEnd.setDate(ovulation.getDate() + 1);
    const nextPeriod = new Date(last);
    nextPeriod.setDate(last.getDate() + cycle);
    const safeStart = new Date(fertileEnd);
    safeStart.setDate(fertileEnd.getDate() + 1);
    const safeEnd = new Date(nextPeriod);
    safeEnd.setDate(nextPeriod.getDate() - period - 1);
    setResult({
      ovulation: ovulation.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US'),
      fertileStart: fertileStart.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US'),
      fertileEnd: fertileEnd.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US'),
      nextPeriod: nextPeriod.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US'),
      safeStart: safeStart.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US'),
      safeEnd: safeEnd.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US'),
    });
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Period & Ovulation Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Last Period Start')}</label><input type="date" value={lastPeriod} onChange={e=>setLastPeriod(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Cycle Length (Days)')}</label><input type="number" value={cycleLength} onChange={e=>setCycleLength(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Period Length (Days)')}</label><input type="number" value={periodLength} onChange={e=>setPeriodLength(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={calculate} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Calculate')}</button></div>
      </div>
      {result && (
        <div style={{ marginTop:'var(--spacing-lg)',padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'var(--spacing-md)' }}>
            <div><div style={{ fontWeight:700,color:'var(--color-primary)' }}>{_(lang, 'Ovulation Day')}</div><div>{result.ovulation}</div></div>
            <div><div style={{ fontWeight:700,color:'var(--color-secondary)' }}>{_(lang, 'Fertile Window')}</div><div>{result.fertileStart} - {result.fertileEnd}</div></div>
            <div><div style={{ fontWeight:700,color:'var(--color-text)' }}>{_(lang, 'Next Period')}</div><div>{result.nextPeriod}</div></div>
            <div><div style={{ fontWeight:700,color:'var(--color-accent)' }}>{_(lang, 'Safe Period')}</div><div>{result.safeStart} - {result.safeEnd}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
