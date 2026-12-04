'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; dateLabel?: string; }

export default function CryptocurrencyCalculator({ lang, toolSlug: _toolSlug, dateLabel }: Props) {
  const [cryptoAmount, setCryptoAmount] = useState('1');
  const [pricePerUnit, setPricePerUnit] = useState('45000');
  const [result, setResult] = useState<{ totalValue: number; fees: number; netValue: number } | null>(null);

  function calculate() {
    const amt = parseFloat(cryptoAmount);
    const price = parseFloat(pricePerUnit);
    if (!amt || !price) return;
    const totalValue = amt * price;
    const fees = totalValue * 0.015;
    setResult({ totalValue, fees, netValue: totalValue - fees });
  }

  function fmt(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }
  const cur = getCurrencySymbol(lang);

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Cryptocurrency Calculator')}</h3>
        {dateLabel && (
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-md)', textAlign: 'center' }}>
            {_(lang, 'Data updated: ')}{dateLabel}
          </div>
        )}
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Crypto Amount')}</label>
            <input type="number" value={cryptoAmount} onChange={e => setCryptoAmount(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Price per Unit')} ({cur})</label>
            <input type="number" value={pricePerUnit} onChange={e => setPricePerUnit(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
          </div>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(result.totalValue)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Value')}</div></div>
              <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{cur}{fmt(result.fees)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Fees (1.5%)')}</div></div>
              <div><div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{cur}{fmt(result.netValue)}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Net Value')}</div></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}