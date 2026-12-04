'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const LAND_UNITS: Record<string, number> = {
  sqmeter: 1, sqfoot: 10.7639, sqyard: 1.19599, acre: 0.000247105, hectare: 0.0001,
  bigha: 0.000747493, katha: 0.0149499, kanal: 0.000494211, marla: 0.0395368, cent: 0.0247105,
};

export default function LandMeasurementConverter({ lang, toolSlug: _toolSlug }: Props) {
  const [value, setValue] = useState('1');
  const [fromUnit, setFromUnit] = useState('sqmeter');
  const [toUnit, setToUnit] = useState('sqfoot');

  const unitLabels: Record<string, string> = {
    sqmeter:_(lang, 'Sq Meter'), sqfoot:_(lang, 'Sq Foot'),
    sqyard:_(lang, 'Sq Yard'), acre:_(lang, 'Acre'),
    hectare:_(lang, 'Hectare'), bigha:_(lang, 'Bigha'),
    katha:_(lang, 'Katha'), kanal:_(lang, 'Kanal'),
    marla:_(lang, 'Marla'), cent:_(lang, 'Cent'),
  };

  const result = useMemo(() => {
    const num = parseFloat(value) || 0;
    const inSqMeters = num / LAND_UNITS[fromUnit];
    return (inSqMeters * LAND_UNITS[toUnit]).toFixed(4);
  }, [value, fromUnit, toUnit]);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Land Measurement Converter')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Value')}</label>
        <input type="number" value={value} onChange={e => setValue(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 'var(--spacing-sm)', alignItems: 'end', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'From')}</label>
          <select value={fromUnit} onChange={e => setFromUnit(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            {Object.keys(LAND_UNITS).map(u => <option key={u} value={u}>{unitLabels[u]}</option>)}
          </select>
        </div>
        <div style={{ paddingBottom: 'var(--spacing-sm)', fontSize: '1.2rem', color: 'var(--color-text-muted)' }}>→</div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'To')}</label>
          <select value={toUnit} onChange={e => setToUnit(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            {Object.keys(LAND_UNITS).map(u => <option key={u} value={u}>{unitLabels[u]}</option>)}
          </select>
        </div>
      </div>
      <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result} <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{unitLabels[toUnit]}</span></div>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 'var(--spacing-xs)' }}>{value} {unitLabels[fromUnit]} = {result} {unitLabels[toUnit]}</div>
      </div>
    </div>
  );
}