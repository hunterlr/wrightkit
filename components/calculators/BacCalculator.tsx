'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

// Grams of pure alcohol per stated serving.
const DRINKS = [
  { id: 'beer5',   label: 'Beer 5% · 355 ml',      grams: 14 },
  { id: 'beer4',   label: 'Beer 4% · 355 ml',      grams: 11 },
  { id: 'wine12',  label: 'Wine 12% · 148 ml',     grams: 14 },
  { id: 'wine14',  label: 'Wine 14% · 175 ml',     grams: 20 },
  { id: 'spirit',  label: 'Spirits 40% · 42 ml',   grams: 14 },
  { id: 'cocktail',label: 'Cocktail (mixed drink)',grams: 21 },
];

// Body-water distribution factor used by the Widmark estimate.
const FACTOR = { male: 0.68, female: 0.55 };

export default function BacCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');
  const [weight, setWeight] = useState('75');
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [drinkId, setDrinkId] = useState(DRINKS[0].id);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [hours, setHours] = useState('1');

  const kg = parseFloat(weight) * (unit === 'lb' ? 0.45359237 : 1);
  const r = FACTOR[sex];
  const totalGrams = DRINKS.reduce((sum, d) => sum + (counts[d.id] || 0) * d.grams, 0);
  const totalDrinks = Object.values(counts).reduce((a, b) => a + b, 0);
  const elapsed = parseFloat(hours);

  // BAC (% w/v) = grams / (r * kg) / 10   -- Widmark
  const bacPerGram = kg > 0 && r > 0 ? 1 / (r * kg * 10) : 0;
  const HOURS_TO_CLEAR = 0.015;   // percentage points per hour (7-10 g/h)
  const bacNow = Math.max(0, totalGrams * bacPerGram - (isNaN(elapsed) ? 0 : elapsed) * HOURS_TO_CLEAR);
  // BAC is already a percentage, so divide by the hourly drop directly.
  // Dividing by bacPerGram here as well would double-apply the unit
  // conversion and inflate the result by 1/bacPerGram (hundreds of times).
  const hoursToZero = bacNow / HOURS_TO_CLEAR;

  const peak = totalGrams * bacPerGram;

  function add() {
    setCounts(prev => ({ ...prev, [drinkId]: (prev[drinkId] || 0) + 1 }));
  }
  function removeOne(id: string) {
    setCounts(prev => {
      const next = { ...prev };
      if (!next[id]) return prev;
      next[id] = next[id] - 1;
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }
  function clearAll() { setCounts({}); }

  const activeDrinks = DRINKS.filter(d => (counts[d.id] || 0) > 0);

  const inputStyle = {
    width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)',
    border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
    background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem',
  };
  const labelStyle = {
    display: 'block', marginBottom: 'var(--spacing-xs)',
    color: 'var(--color-text-secondary)', fontSize: '0.875rem',
  };
  const btn = {
    padding: 'var(--spacing-xs) var(--spacing-md)', border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text)', cursor: 'pointer', fontSize: '0.875rem',
  };

  // Projected curve: BAC now, then each hour after.
  const curve = Array.from({ length: 9 }, (_, h) => Math.max(0, bacNow - h * HOURS_TO_CLEAR));

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'Blood Alcohol Content Calculator')}</h3>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8125rem', marginBottom: 'var(--spacing-md)' }}>
        {_(lang, 'Estimate only. A calibrated device or lab test is the only accurate reading.')}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={labelStyle} htmlFor="bac-weight">{_(lang, 'Body weight')}</label>
          <input id="bac-weight" value={weight} onChange={e => setWeight(e.target.value)} inputMode="decimal" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="bac-unit">{_(lang, 'Unit')}</label>
          <select id="bac-unit" value={unit} onChange={e => setUnit(e.target.value as 'kg' | 'lb')} style={inputStyle}>
            <option value="kg">{_(lang, 'Kilograms')}</option>
            <option value="lb">{_(lang, 'Pounds')}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="bac-sex">{_(lang, 'Sex')}</label>
          <select id="bac-sex" value={sex} onChange={e => setSex(e.target.value as 'male' | 'female')} style={inputStyle}>
            <option value="male">{_(lang, 'Male')}</option>
            <option value="female">{_(lang, 'Female')}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="bac-hours">{_(lang, 'Hours since last drink')}</label>
          <input id="bac-hours" value={hours} onChange={e => setHours(e.target.value)} inputMode="decimal" style={inputStyle} />
        </div>
      </div>

      <label style={labelStyle} htmlFor="bac-drink">{_(lang, 'Drinks consumed')}</label>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
        <select id="bac-drink" value={drinkId} onChange={e => setDrinkId(e.target.value)} style={{ ...inputStyle, flex: '1 1 200px' }}>
          {DRINKS.map(d => <option key={d.id} value={d.id}>{d.label} ({d.grams} g)</option>)}
        </select>
        <button onClick={add} style={{ ...btn, background: 'var(--color-primary)', color: '#fff', border: 'none', fontWeight: 600 }}>{_(lang, 'Add')}</button>
        <button onClick={clearAll} style={btn}>{_(lang, 'Clear')}</button>
      </div>

      {activeDrinks.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem', marginBottom: 'var(--spacing-md)' }}>
          <tbody>
            {activeDrinks.map(d => (
              <tr key={d.id}>
                <td style={{ padding: '3px 0' }}>{d.label}</td>
                <td style={{ padding: '3px 0', textAlign: 'right', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  ×{counts[d.id]}  ({counts[d.id] * d.grams} g)
                </td>
                <td style={{ padding: '3px 0', textAlign: 'right', width: '32px' }}>
                  <button onClick={() => removeOne(d.id)} style={{ ...btn, padding: '2px 8px' }} aria-label={`remove ${d.label}`}>×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-sm)', textAlign: 'center', marginBottom: 'var(--spacing-sm)' }}>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>
              {bacNow > 0 ? bacNow.toFixed(3) : '0.000'}%
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Estimated BAC now')}</div>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
              {peak > 0 ? peak.toFixed(3) : '0.000'}%
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Peak if you stopped')}</div>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
          <tbody>
            <tr>
              <td style={{ padding: '3px 0', color: 'var(--color-text-secondary)' }}>{_(lang, 'Standard drinks')}</td>
              <td style={{ padding: '3px 0', textAlign: 'right', fontWeight: 600 }}>{totalDrinks}</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', color: 'var(--color-text-secondary)' }}>{_(lang, 'Pure alcohol')}</td>
              <td style={{ padding: '3px 0', textAlign: 'right', fontWeight: 600 }}>{totalGrams} g</td>
            </tr>
            <tr>
              <td style={{ padding: '3px 0', color: 'var(--color-text-secondary)' }}>{_(lang, 'Estimated time to 0.00%')}</td>
              <td style={{ padding: '3px 0', textAlign: 'right', fontWeight: 600 }}>
                {bacNow > 0 ? `~${hoursToZero.toFixed(1)} h` : '—'}
              </td>
            </tr>
          </tbody>
        </table>

        {bacNow > 0 && (
          <div style={{ marginTop: 'var(--spacing-sm)', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-sm)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
              {_(lang, 'Projected decline (about 0.015% per hour)')}
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '56px' }}>
              {curve.map((v, h) => {
                const max = Math.max(peak, 0.001);
                return (
                  <div key={h} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', height: '100%' }}
                       title={`+${h}h: ${v.toFixed(3)}%`}>
                    <div style={{ width: '100%', height: `${Math.max(2, (v / max) * 100)}%`, background: 'var(--color-primary)', borderRadius: '2px 2px 0 0' }} />
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
              {curve.map((v, h) => (
                <div key={h} style={{ flex: 1, textAlign: 'center', fontSize: '0.5625rem', color: 'var(--color-text-muted)' }}>{h}h</div>
              ))}
            </div>
          </div>
        )}
      </div>

      <p style={{ marginTop: 'var(--spacing-md)', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
        {_(lang, 'This is a rough mathematical estimate, not a measurement. Never use it to decide whether to drive.')}
      </p>
    </div>
  );
}