'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function BreakEvenCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [fixedCost, setFixedCost] = useState('50000');
  const [price, setPrice] = useState('100');
  const [varCost, setVarCost] = useState('40');
  const [result, setResult] = useState<{ bepUnits: number; bepRevenue: number; margin: number } | null>(null);

  function calculate() {
    const fc = parseFloat(fixedCost);
    const p = parseFloat(price);
    const vc = parseFloat(varCost);
    if (!fc || !p || p <= vc) return;
    const margin = p - vc;
    const bepUnits = fc / margin;
    setResult({ bepUnits, bepRevenue: bepUnits * p, margin });
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Break-Even Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Fixed Costs')} ({getCurrencySymbol(lang)})</label><input type="number" value={fixedCost} onChange={e=>setFixedCost(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Price per Unit')} ({getCurrencySymbol(lang)})</label><input type="number" value={price} onChange={e=>setPrice(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Variable Cost/Unit')} ({getCurrencySymbol(lang)})</label><input type="number" value={varCost} onChange={e=>setVarCost(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={calculate} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Calculate')}</button></div>
      </div>
      {result && (
        <div style={{ marginTop:'var(--spacing-lg)',padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--spacing-md)',textAlign:'center' }}>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-primary)' }}>{format(result.bepUnits)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Break-Even (Units)')}</div></div>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{format(result.bepRevenue)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Break-Even Revenue')}</div></div>
            <div><div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.margin)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Unit Margin')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
