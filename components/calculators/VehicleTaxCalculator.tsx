'use client';
import { useState } from 'react';
import { getCurrencySymbol } from '@/lib/i18n';
import { _ } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

type VehicleType = 'fuel' | 'newEnergy' | 'hybrid';

export default function VehicleTaxCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const currency = getCurrencySymbol(lang);
  const [price, setPrice] = useState('200000');
  const [vehicleType, setVehicleType] = useState<VehicleType>('fuel');
  const [results, setResults] = useState<{
    vehicleTypeLabel: string;
    taxRate: number;
    taxAmount: number;
    totalCost: number;
  } | null>(null);

  function calculate() {
    const p = parseFloat(price) || 0;

    let taxRate: number;
    let typeLabel: string;

    switch (vehicleType) {
      case 'fuel':
        taxRate = 0.10;
        typeLabel = _(lang, 'Fuel Vehicle');
        break;
      case 'newEnergy':
        taxRate = 0.0;
        typeLabel = _(lang, 'New Energy Vehicle');
        break;
      case 'hybrid':
        taxRate = 0.05;
        typeLabel = _(lang, 'Hybrid Vehicle');
        break;
      default:
        taxRate = 0.10;
        typeLabel = _(lang, 'Fuel Vehicle');
    }

    const taxAmount = p * taxRate;
    const totalCost = p + taxAmount;

    setResults({
      vehicleTypeLabel: typeLabel,
      taxRate: taxRate * 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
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
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Vehicle Tax Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={labelStyle}>{_(lang, 'Vehicle Price (excl. tax)')} ({currency})</label>
          <input type="number" value={price} onChange={e => setPrice(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Vehicle Type')}</label>
          <select value={vehicleType} onChange={e => setVehicleType(e.target.value as VehicleType)} style={inputStyle}>
            <option value="fuel">{_(lang, 'Fuel Vehicle')}</option>
            <option value="newEnergy">{_(lang, 'New Energy Vehicle')}</option>
            <option value="hybrid">{_(lang, 'Hybrid Vehicle')}</option>
          </select>
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate Tax')}</button>
      {results && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)', gridTemplateColumns: '1fr 1fr' }}>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Vehicle Type')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>{results.vehicleTypeLabel}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Tax Rate')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-warning)' }}>{results.taxRate.toFixed(0)}%</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Purchase Tax')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-error)' }}>{currency}{results.taxAmount.toFixed(2)}</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Cost')}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-success)' }}>{currency}{results.totalCost.toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
