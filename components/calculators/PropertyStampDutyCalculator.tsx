'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function PropertyStampDutyCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [propertyValue, setPropertyValue] = useState('1000000');
  const [propertyType, setPropertyType] = useState<'residential' | 'commercial'>('residential');
  const [suiteNumber, setSuiteNumber] = useState<'first' | 'second' | 'third'>('first');
  const [area, setArea] = useState('90');
  const [result, setResult] = useState<{ rate: number; tax: number; totalCost: number } | null>(null);

  const currency = getCurrencySymbol(lang);

  function calculate() {
    const value = parseFloat(propertyValue);
    const areaNum = parseFloat(area);
    if (!value || value <= 0) return;

    let rate: number;

    if (propertyType === 'commercial') {
      rate = 0.03;
    } else {
      if (suiteNumber === 'first') {
        rate = areaNum <= 90 ? 0.01 : 0.015;
      } else if (suiteNumber === 'second') {
        rate = areaNum <= 90 ? 0.01 : 0.02;
      } else {
        rate = 0.03;
      }
    }

    const tax = value * rate;
    const totalCost = value + tax;
    setResult({ rate, tax, totalCost });
  }
  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Property Stamp Duty Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Property Value')} ({currency})</label>
          <input type="number" value={propertyValue} onChange={e => setPropertyValue(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Property Type')}</label>
          <select value={propertyType} onChange={e => setPropertyType(e.target.value as 'residential' | 'commercial')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="residential">{_(lang, 'Residential')}</option>
            <option value="commercial">{_(lang, 'Commercial')}</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Suite Number')}</label>
          <select value={suiteNumber} onChange={e => setSuiteNumber(e.target.value as 'first' | 'second' | 'third')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="first">{_(lang, 'First')}</option>
            <option value="second">{_(lang, 'Second')}</option>
            <option value="third">{_(lang, 'Third+')}</option>
          </select>
        </div>
        {propertyType === 'residential' && (
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Area')} (㎡)</label>
            <input type="number" value={area} onChange={e => setArea(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
        )}
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Applicable Rate')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{(result.rate * 100).toFixed(2)}%</div>
          <div style={{ marginTop: 'var(--spacing-sm)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Stamp Duty Payable')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{currency}{result.tax.toFixed(2)}</div>
          <div style={{ marginTop: 'var(--spacing-sm)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Purchase Cost')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{currency}{result.totalCost.toFixed(2)}</div>
        </div>
      )}
    </div>
  );
}