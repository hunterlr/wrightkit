'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function StockBonusCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const currency = getCurrencySymbol(lang);
  const [shares, setShares] = useState('1000');
  const [bonusRatio, setBonusRatio] = useState('0.3');
  const [transferRatio, setTransferRatio] = useState('0.2');
  const [dividendPerShare, setDividendPerShare] = useState('1.5');
  const [stockPrice, setStockPrice] = useState('50');
  const [results, setResults] = useState<{
    bonusShares: number;
    transferShares: number;
    cashDividend: number;
    exRightPrice: number;
    exRightValue: number;
  } | null>(null);

  function calculate() {
    const s = parseFloat(shares) || 0;
    const bR = parseFloat(bonusRatio) || 0;
    const tR = parseFloat(transferRatio) || 0;
    const d = parseFloat(dividendPerShare) || 0;
    const p = parseFloat(stockPrice) || 0;

    const bonusShares = s * bR;
    const transferShares = s * tR;
    const cashDividend = s * d;
    const exRightPrice = (1 + bR + tR) > 0 ? p / (1 + bR + tR) : 0;
    const exRightValue = exRightPrice * (s + bonusShares + transferShares);

    setResults({
      bonusShares: Math.round(bonusShares * 100) / 100,
      transferShares: Math.round(transferShares * 100) / 100,
      cashDividend: Math.round(cashDividend * 100) / 100,
      exRightPrice: Math.round(exRightPrice * 100) / 100,
      exRightValue: Math.round(exRightValue * 100) / 100,
    });
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: 'var(--spacing-sm) var(--spacing-md)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--color-bg)',
    color: 'var(--color-text)',
    fontSize: '1rem',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: 'var(--spacing-xs)',
    color: 'var(--color-text-secondary)',
    fontSize: '0.875rem',
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Stock Bonus Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={labelStyle}>{_(lang, 'Shares Held')}</label>
          <input type="number" value={shares} onChange={e => setShares(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Stock Price')} ({currency})</label>
          <input type="number" value={stockPrice} onChange={e => setStockPrice(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Bonus Share Ratio')} (e.g., 0.3)</label>
          <input type="number" step="0.01" value={bonusRatio} onChange={e => setBonusRatio(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Transfer Ratio')} (e.g., 0.2)</label>
          <input type="number" step="0.01" value={transferRatio} onChange={e => setTransferRatio(e.target.value)} style={inputStyle} />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={labelStyle}>{_(lang, 'Dividend Per Share')} ({currency})</label>
          <input type="number" step="0.01" value={dividendPerShare} onChange={e => setDividendPerShare(e.target.value)} style={inputStyle} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
      {results && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)', gridTemplateColumns: '1fr 1fr' }}>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Bonus Shares')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{results.bonusShares.toFixed(2)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Transfer Shares')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{results.transferShares.toFixed(2)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Cash Dividend')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-success)' }}>{currency}{results.cashDividend.toFixed(2)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Ex-Right Price')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-warning)' }}>{currency}{results.exRightPrice.toFixed(2)}</div>
            </div>
            <div style={{ gridColumn: 'span 2', padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Ex-Right Market Value')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-info)' }}>{currency}{results.exRightValue.toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
