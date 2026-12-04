'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function MarkupMarginCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [cost, setCost] = useState('100');
  const [price, setPrice] = useState('150');
  const [result, setResult] = useState<{ markup: number; margin: number; profit: number } | null>(null);

  function calculate() {
    const c = parseFloat(cost);
    const p = parseFloat(price);
    if (!c || !p || p <= 0) return;
    const profit = p - c;
    const markup = (profit / c) * 100;
    const margin = (profit / p) * 100;
    setResult({ markup, margin, profit });
  }

  function fmt(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Markup & Profit Margin Calculator')}</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Cost Price')} ({getCurrencySymbol(lang)})</label>
            <input type="number" value={cost} onChange={e => setCost(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Selling Price')} ({getCurrencySymbol(lang)})</label>
            <input type="number" value={price} onChange={e => setPrice(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
          </div>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{getCurrencySymbol(lang)}{fmt(result.profit)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Profit')}</div></div>
              <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{fmt(result.markup)}%</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Markup %')}</div></div>
              <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{fmt(result.margin)}%</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Margin %')}</div></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
