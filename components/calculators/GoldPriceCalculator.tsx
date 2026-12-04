'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

const PURITY_MAP: Record<number, number> = {
  24: 1,
  22: 0.9167,
  18: 0.75,
  14: 0.5833,
  9: 0.375,
};
const DEFAULT_GOLD_PRICE = 600;
const CRAFTING_FEE_RATE = 0.05;

export default function GoldPriceCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [weight, setWeight] = useState('50');
  const [purity, setPurity] = useState('24');
  const [goldPrice, setGoldPrice] = useState(String(DEFAULT_GOLD_PRICE));
  const [result, setResult] = useState<{
    pureGold: number;
    goldValue: number;
    craftingFee: number;
    totalValue: number;
  } | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    const k = parseFloat(purity);
    const gp = parseFloat(goldPrice);
    if (!w || !gp) return;

    const purityRatio = PURITY_MAP[k] || (k / 24);
    const pureGold = w * purityRatio;
    const goldValue = pureGold * gp;
    const craftingFee = goldValue * CRAFTING_FEE_RATE;
    const totalValue = goldValue + craftingFee;

    setResult({ pureGold, goldValue, craftingFee, totalValue });
  }

  function format(n: number) {
    return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  }

  const currency = getCurrencySymbol(lang);
  const purityKeys = [24, 22, 18, 14, 9];

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Gold Price Calculator') }</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Weight') } (g)</label>
          <input type="number" value={weight} onChange={e => setWeight(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Purity') } (K)</label>
          <select value={purity} onChange={e => setPurity(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            {purityKeys.map(k => (
              <option key={k} value={k}>{k}K ({_(lang, `${PURITY_MAP[k] * 100}% pure`)})</option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Gold Price') } ({currency}/g)</label>
          <input type="number" value={goldPrice} onChange={e => setGoldPrice(e.target.value)} step="1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Calculate') }</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Pure Gold') } (g)</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-warning)' }}>{format(result.pureGold)} g</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Gold Value') } ({currency})</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-warning)' }}>{currency}{format(result.goldValue)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Crafting Fee (5%)') } ({currency})</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>{currency}{format(result.craftingFee)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Total Value') } ({currency})</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-warning)' }}>{currency}{format(result.totalValue)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
