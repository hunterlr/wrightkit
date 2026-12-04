'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function GSTBreakdownCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [amount, setAmount] = useState('10000');
  const [gstRate, setGstRate] = useState('18');
  const [inclusive, setInclusive] = useState('true');
  const [result, setResult] = useState<{ base: number; cgst: number; sgst: number; total: number; gstAmount: number } | null>(null);

  function calculate() {
    const amt = parseFloat(amount);
    const r = parseFloat(gstRate) / 100;
    if (!amt) return;
    let base, cgst, sgst, total, gstAmount;
    if (inclusive === 'true') {
      base = amt / (1 + r);
      gstAmount = amt - base;
      cgst = sgst = gstAmount / 2;
      total = amt;
    } else {
      base = amt;
      gstAmount = amt * r;
      cgst = sgst = gstAmount / 2;
      total = amt + gstAmount;
    }
    setResult({ base, cgst, sgst, total, gstAmount });
  }

  function fmt(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }
  const cur = getCurrencySymbol(lang);

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'GST Breakdown Calculator')}</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Amount')} ({cur})</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'GST Rate (%)')}</label>
            <select value={gstRate} onChange={e => setGstRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
              <option value="0">0%</option>
              <option value="5">5%</option>
              <option value="12">12%</option>
              <option value="18">18%</option>
              <option value="28">28%</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Calculation Type')}</label>
            <select value={inclusive} onChange={e => setInclusive(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
              <option value="true">{_(lang, 'GST Inclusive')}</option>
              <option value="false">{_(lang, 'GST Exclusive')}</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
          </div>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(result.base)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Base Amount')}</div></div>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{cur}{fmt(result.cgst)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>CGST</div></div>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>{cur}{fmt(result.sgst)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>SGST</div></div>
              <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(result.total)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Amount')}</div></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}