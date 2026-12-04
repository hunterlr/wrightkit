'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function SalaryHikeCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [currentSalary, setCurrentSalary] = useState('600000');
  const [hikePercent, setHikePercent] = useState('15');
  const [result, setResult] = useState<{ newSalary: number; hikeAmount: number; monthlyHike: number; newMonthly: number } | null>(null);

  function calculate() {
    const cur = parseFloat(currentSalary);
    const hike = parseFloat(hikePercent);
    if (!cur || !hike) return;
    const hikeAmount = cur * hike / 100;
    setResult({ newSalary: cur + hikeAmount, hikeAmount, monthlyHike: hikeAmount / 12, newMonthly: (cur + hikeAmount) / 12 });
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Salary Hike Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Current Annual Salary')} ({getCurrencySymbol(lang)})</label><input type="number" value={currentSalary} onChange={e=>setCurrentSalary(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Hike Percentage')} (%)</label><input type="number" value={hikePercent} onChange={e=>setHikePercent(e.target.value)} step="0.5" style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={calculate} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Calculate')}</button></div>
      </div>
      {result && (
        <div style={{ marginTop:'var(--spacing-lg)',padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'var(--spacing-md)',textAlign:'center' }}>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-primary)' }}>{getCurrencySymbol(lang)}{format(result.newSalary)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'New Annual Salary')}</div></div>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{format(result.hikeAmount)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Hike Amount')}</div></div>
            <div><div style={{ fontSize:'1.25rem',fontWeight:600,color:'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.newMonthly)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'New Monthly Salary')}</div></div>
            <div><div style={{ fontSize:'1.25rem',fontWeight:600,color:'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.monthlyHike)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Monthly Hike')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
