'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function VATCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [amount, setAmount] = useState('1000');
  const [rate, setRate] = useState('20');
  const [mode, setMode] = useState('exclusive');
  const [result, setResult] = useState<{ net: number; vat: number; gross: number } | null>(null);

  function calculate() {
    const a = parseFloat(amount);
    const r = parseFloat(rate) / 100;
    if (!a || !r) return;
    if (mode === 'exclusive') {
      const vat = a * r;
      setResult({ net: a, vat, gross: a + vat });
    } else {
      const net = a / (1 + r);
      setResult({ net, vat: a - net, gross: a });
    }
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'VAT Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{mode==='exclusive'?_(lang, 'Net Amount'):_(lang, 'Gross Amount')} ({getCurrencySymbol(lang)})</label><input type="number" value={amount} onChange={e=>setAmount(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'VAT Rate')} (%)</label><input type="number" value={rate} onChange={e=>setRate(e.target.value)} step="0.5" style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} /></div>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Mode')}</label>
          <select value={mode} onChange={e=>setMode(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }}>
            <option value="exclusive">{_(lang, 'Net + VAT')}</option><option value="inclusive">{_(lang, 'Gross ➔ Split')}</option>
          </select>
        </div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={calculate} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Calculate')}</button></div>
      </div>
      {result && (
        <div style={{ marginTop:'var(--spacing-lg)',padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'var(--spacing-md)',textAlign:'center' }}>
            <div><div style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.net)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Net Price')}</div></div>
            <div><div style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{format(result.vat)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'VAT Amount')}</div></div>
            <div><div style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--color-primary)' }}>{getCurrencySymbol(lang)}{format(result.gross)}</div><div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Gross Price')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}

