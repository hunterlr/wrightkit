'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function GSTCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [amount, setAmount] = useState('1000');
  const [rate, setRate] = useState('18');
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [result, setResult] = useState<{ base: number; gst: number; total: number } | null>(null);

  function calculate() {
    const amt = parseFloat(amount);
    const r = parseFloat(rate);
    if (!amt || !r) return;
    let base: number, gst: number, total: number;
    if (mode === 'add') {
      base = amt;
      gst = amt * r / 100;
      total = amt + gst;
    } else {
      total = amt;
      gst = amt * r / (100 + r);
      base = amt - gst;
    }
    setResult({ base, gst, total });
  }

  const f = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'VAT/Sales Tax Calculator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setMode('add')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', marginRight: 'var(--spacing-sm)', border: mode === 'add' ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: mode === 'add' ? 'var(--color-primary-light)' : 'var(--color-card-bg)', color: 'var(--color-text)', cursor: 'pointer' }}>{_(lang, 'Add VAT')}</button>
        <button onClick={() => setMode('remove')} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', border: mode === 'remove' ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: mode === 'remove' ? 'var(--color-primary-light)' : 'var(--color-card-bg)', color: 'var(--color-text)', cursor: 'pointer' }}>{_(lang, 'Remove VAT')}</button>
      </div>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{mode === 'add' ? (_(lang, 'Original Amount')) : (_(lang, 'Total (incl. VAT)'))}</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>VAT {_(lang, 'Rate')} (%)</label>
          <select value={rate} onChange={e => setRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="5">5%</option><option value="7">7%</option><option value="12">12%</option><option value="18">18%</option><option value="19">19%</option><option value="28">28%</option>
          </select>
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
            <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{getCurrencySymbol(lang)}{f(result.base)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Base Amount')}</div></div>
            <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{f(result.gst)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>VAT {_(lang, '(Total)')}</div></div>
            <div><div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{getCurrencySymbol(lang)}{f(result.total)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total')}</div></div>
          </div>
          <div style={{ marginTop: 'var(--spacing-sm)', textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Tax Rate')}: {rate}% | {_(lang, 'Tax')}: {getCurrencySymbol(lang)}{f(result.gst)}</div>
        </div>
      )}
    </div>
  );
}
