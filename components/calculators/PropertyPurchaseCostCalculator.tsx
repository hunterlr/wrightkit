'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function PropertyPurchaseCostCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [housePrice, setHousePrice] = useState('1000000');
  const [deedTaxRate, setDeedTaxRate] = useState('1.5');
  const [agentRate, setAgentRate] = useState('2');
  const [maintenancePerSqm, setMaintenancePerSqm] = useState('120');
  const [area, setArea] = useState('90');
  const [otherFees, setOtherFees] = useState('5000');
  const [result, setResult] = useState<{
    deedTax: number;
    agentFee: number;
    maintenanceFee: number;
    other: number;
    totalAdditional: number;
    totalCost: number;
  } | null>(null);

  const currency = getCurrencySymbol(lang);

  function calculate() {
    const price = parseFloat(housePrice);
    const deedRate = parseFloat(deedTaxRate);
    const agRate = parseFloat(agentRate);
    const maintPerSqm = parseFloat(maintenancePerSqm);
    const a = parseFloat(area);
    const other = parseFloat(otherFees);

    if (!price || price <= 0) return;

    const deedTax = price * (deedRate / 100);
    const agentFee = price * (agRate / 100);
    const maintenanceFee = (maintPerSqm || 0) * (a || 0);
    const otherFeesVal = other || 0;
    const totalAdditional = deedTax + agentFee + maintenanceFee + otherFeesVal;
    const totalCost = price + totalAdditional;

    setResult({ deedTax, agentFee, maintenanceFee, other: otherFeesVal, totalAdditional, totalCost });
  }
  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Property Purchase Cost Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'House Price')} ({currency})</label>
          <input type="number" value={housePrice} onChange={e => setHousePrice(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Deed Tax Rate')} (%)</label>
          <input type="number" value={deedTaxRate} onChange={e => setDeedTaxRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Agent Fee Rate')} (%)</label>
          <input type="number" value={agentRate} onChange={e => setAgentRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Maintenance Fund')} ({currency}/㎡)</label>
          <input type="number" value={maintenancePerSqm} onChange={e => setMaintenancePerSqm(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Area')} (㎡)</label>
          <input type="number" value={area} onChange={e => setArea(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Other Fees')} ({currency})</label>
          <input type="number" value={otherFees} onChange={e => setOtherFees(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
      </div>
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Fee Breakdown')}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'House Price')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{parseFloat(housePrice).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Deed Tax')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.deedTax.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Agent Fee')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.agentFee.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Maintenance Fund')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.maintenanceFee.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Other Fees')}</span>
              <span style={{ fontWeight: 600 }}>{currency}{result.other.toFixed(2)}</span>
            </div>
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-sm)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{_(lang, 'Total Additional Fees')}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-warning)' }}>{currency}{result.totalAdditional.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{_(lang, 'Total Purchase Cost')}</span>
              <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--color-primary)' }}>{currency}{result.totalCost.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}