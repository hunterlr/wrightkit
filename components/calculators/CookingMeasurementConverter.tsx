'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const COOKING_UNITS: Record<string, number> = {
  ml: 1, liter: 1000, cup: 240, tbsp: 14.7868, tsp: 4.92892,
  floz: 29.5735, pint: 473.176, quart: 946.353, gallon: 3785.41,
  gram: 1, kg: 1000, ounce: 28.3495, pound: 453.592,
};

const COOKING_CATEGORIES: Record<string, string[]> = {
  volume: ['ml', 'liter', 'cup', 'tbsp', 'tsp', 'floz', 'pint', 'quart', 'gallon'],
  weight: ['gram', 'kg', 'ounce', 'pound'],
};

export default function CookingMeasurementConverter({ lang, toolSlug: _toolSlug }: Props) {
  const [value, setValue] = useState('1');
  const [fromUnit, setFromUnit] = useState('cup');
  const [toUnit, setToUnit] = useState('ml');

  const unitLabels: Record<string, string> = {
    ml: 'mL', liter: 'Liter', cup:_(lang, 'Cup'),
    tbsp:_(lang, 'Tablespoon'), tsp:_(lang, 'Teaspoon'),
    floz: 'fl oz', pint: 'Pint', quart: 'Quart', gallon:_(lang, 'Gallon'),
    gram: 'Gram', kg: 'Kilogram', ounce: 'Ounce', pound: 'Pound',
  };

  const result = useMemo(() => {
    const num = parseFloat(value) || 0;
    const fromCat = Object.entries(COOKING_CATEGORIES).find(([, units]) => units.includes(fromUnit));
    const toCat = Object.entries(COOKING_CATEGORIES).find(([, units]) => units.includes(toUnit));
    if (fromCat?.[0] !== toCat?.[0]) return '---';
    const base = num * COOKING_UNITS[fromUnit];
    return (base / COOKING_UNITS[toUnit]).toFixed(3);
  }, [value, fromUnit, toUnit]);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Cooking Measurement Converter')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Value')}</label>
        <input type="number" value={value} onChange={e => setValue(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 'var(--spacing-sm)', alignItems: 'end', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'From')}</label>
          <select value={fromUnit} onChange={e => setFromUnit(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            {Object.keys(COOKING_UNITS).map(u => <option key={u} value={u}>{unitLabels[u]}</option>)}
          </select>
        </div>
        <div style={{ paddingBottom: 'var(--spacing-sm)', fontSize: '1.2rem', color: 'var(--color-text-muted)' }}>→</div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'To')}</label>
          <select value={toUnit} onChange={e => setToUnit(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            {Object.keys(COOKING_UNITS).map(u => <option key={u} value={u}>{unitLabels[u]}</option>)}
          </select>
        </div>
      </div>
      <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result} <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{unitLabels[toUnit]}</span></div>
        {result === '---' && <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: 'var(--spacing-xs)' }}>{_(lang, 'Cannot convert between volume and weight')}</div>}
      </div>
    </div>
  );
}