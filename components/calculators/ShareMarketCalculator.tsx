'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function ShareMarketCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [buyPrice, setBuyPrice] = useState('100');
  const [shares, setShares] = useState('100');
  const [currentPrice, setCurrentPrice] = useState('120');
  const [dividendRate, setDividendRate] = useState('3');
  const [result, setResult] = useState<{
    totalCost: number;
    currentValue: number;
    profitLoss: number;
    profitLossRate: number;
    annualDividend: number;
  } | null>(null);

  function calculate() {
    const bp = parseFloat(buyPrice);
    const s = parseFloat(shares);
    const cp = parseFloat(currentPrice);
    const dr = parseFloat(dividendRate);
    if (!bp || !s || !cp) return;
    const totalCost = bp * s;
    const currentValue = cp * s;
    const profitLoss = currentValue - totalCost;
    const profitLossRate = (profitLoss / totalCost) * 100;
    const annualDividend = currentValue * (dr / 100);
    setResult({ totalCost, currentValue, profitLoss, profitLossRate, annualDividend });
  }

  function format(n: number) {
    return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  }

  const currency = getCurrencySymbol(lang);
  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Stock Profit Calculator') }</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Buy Price') } ({currency})</label>
          <input type="number" value={buyPrice} onChange={e => setBuyPrice(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Shares') }</label>
          <input type="number" value={shares} onChange={e => setShares(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Current Price') } ({currency})</label>
          <input type="number" value={currentPrice} onChange={e => setCurrentPrice(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Dividend Rate') } (%)</label>
          <input type="number" value={dividendRate} onChange={e => setDividendRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Calculate') }</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Total Cost') }</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>{currency}{format(result.totalCost)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Current Value') }</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>{currency}{format(result.currentValue)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Profit/Loss') }</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: result.profitLoss >= 0 ? 'var(--color-success)' : 'var(--color-error)' }}>{result.profitLoss >= 0 ? '+' : ''}{currency}{format(result.profitLoss)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Profit/Loss Rate') }</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: result.profitLossRate >= 0 ? 'var(--color-success)' : 'var(--color-error)' }}>{result.profitLossRate >= 0 ? '+' : ''}{format(result.profitLossRate)}%</div>
            </div>
            <div style={{ gridColumn: '1 / -1', padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Annual Dividend') }</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-info)' }}>{currency}{format(result.annualDividend)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
