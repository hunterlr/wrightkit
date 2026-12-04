'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function LumpsumCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [amount, setAmount] = useState('100000');
  const [rate, setRate] = useState('12');
  const [years, setYears] = useState('10');
  const [result, setResult] = useState<{ maturity: number; earned: number } | null>(null);

  function calculate() {
    const P = parseFloat(amount);
    const r = parseFloat(rate) / 100;
    const n = parseFloat(years);
    if (!P || !r || !n) return;
    const maturity = P * Math.pow(1 + r, n);
    setResult({ maturity, earned: maturity - P });
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Lumpsum Investment Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Investment Amount')} ({getCurrencySymbol(lang)})</label><input type="number" value={amount} onChange={e=>setAmount(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Expected Return')} (%)</label><input type="number" value={rate} onChange={e=>setRate(e.target.value)} step="0.5" style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Investment Period (Years)')}</label><input type="number" value={years} onChange={e=>setYears(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={calculate} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Calculate')}</button></div>
      </div>
      {result && (
        <div style={{ marginTop:'var(--spacing-lg)',padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'var(--spacing-md)',textAlign:'center' }}>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-primary)' }}>{getCurrencySymbol(lang)}{format(result.maturity)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Maturity Amount')}</div></div>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{format(result.earned)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Total Earnings')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
