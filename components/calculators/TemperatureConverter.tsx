'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import type { CSSProperties } from 'react';

interface Props { lang: string; toolSlug: string; }

type Unit = 'celsius' | 'fahrenheit' | 'kelvin';

const UNITS: Unit[] = ['celsius', 'fahrenheit', 'kelvin'];

const UNIT_LABEL: Record<Unit, string> = { celsius: '°C', fahrenheit: '°F', kelvin: 'K' };

/* Reference points, all given in Celsius because that is the scale the chips
   write into the input. Values are exact by definition of the scales. */
const PRESETS = [
  { key: 'Freezing point', celsius: 0 },
  { key: 'Room temperature', celsius: 21 },
  { key: 'Body temperature', celsius: 37 },
  { key: 'Boiling point', celsius: 100 },
];

function toCelsius(v: number, from: Unit): number {
  if (from === 'celsius') return v;
  if (from === 'fahrenheit') return (v - 32) * 5 / 9;
  return v - 273.15;
}

function fromCelsius(c: number, to: Unit): number {
  if (to === 'celsius') return c;
  if (to === 'fahrenheit') return c * 9 / 5 + 32;
  return c + 273.15;
}

const field: CSSProperties = {
  width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)',
  border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
  background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem',
};

const label: CSSProperties = {
  display: 'block', marginBottom: 'var(--spacing-xs)',
  fontSize: '0.875rem', color: 'var(--color-text-secondary)',
};

export default function TemperatureConverter({ lang, toolSlug: _t }: Props) {
  const [value, setValue] = useState('100');
  const [fromUnit, setFromUnit] = useState<Unit>('celsius');
  const [toUnit, setToUnit] = useState<Unit>('fahrenheit');
  const [copied, setCopied] = useState(false);

  /* Live conversion: no button to press, the copy says the other scales update
     as you type, so they have to. */
  const parsed = parseFloat(value);
  const valid = value.trim() !== '' && Number.isFinite(parsed);
  const celsius = valid ? toCelsius(parsed, fromUnit) : null;
  const results = celsius === null
    ? null
    : UNITS.map(u => ({ unit: u, value: fromCelsius(celsius, u) }));

  const target = results?.find(r => r.unit === toUnit);
  const others = results?.filter(r => r.unit !== toUnit) ?? [];

  async function copyTarget() {
    if (!target) return;
    try {
      await navigator.clipboard.writeText(`${target.value.toFixed(2)} ${UNIT_LABEL[target.unit]}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        <div>
          <label style={label}>{_(lang, 'Temperature')}</label>
          <input type="number" step="any" value={value} onChange={e => { setValue(e.target.value); setCopied(false); }} style={field} />
        </div>
        <div>
          <label style={label}>{_(lang, 'From')}</label>
          <select value={fromUnit} onChange={e => { setFromUnit(e.target.value as Unit); setCopied(false); }} style={field}>
            <option value="celsius">{_(lang, 'Celsius')} (°C)</option>
            <option value="fahrenheit">{_(lang, 'Fahrenheit')} (°F)</option>
            <option value="kelvin">{_(lang, 'Kelvin')} (K)</option>
          </select>
        </div>
        <div>
          <label style={label}>{_(lang, 'To')}</label>
          <select value={toUnit} onChange={e => { setToUnit(e.target.value as Unit); setCopied(false); }} style={field}>
            <option value="celsius">{_(lang, 'Celsius')} (°C)</option>
            <option value="fahrenheit">{_(lang, 'Fahrenheit')} (°F)</option>
            <option value="kelvin">{_(lang, 'Kelvin')} (K)</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)', marginTop: 'var(--spacing-md)' }}>
        {PRESETS.map(p => (
          <button
            key={p.key}
            onClick={() => { setValue(String(p.celsius)); setFromUnit('celsius'); setCopied(false); }}
            style={{
              padding: '2px var(--spacing-sm)', borderRadius: '999px',
              border: '1px solid var(--color-border)',
              background: value.trim() === String(p.celsius) && fromUnit === 'celsius' ? 'var(--color-primary-light)' : 'var(--color-bg)',
              color: 'var(--color-text)', fontSize: '0.82rem', cursor: 'pointer',
            }}
          >{_(lang, p.key)} · {p.celsius} °C</button>
        ))}
      </div>

      {results && target && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>
              {target.value.toFixed(2)} {UNIT_LABEL[target.unit]}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>
              {others.map((r, i) => (
                <span key={r.unit}>{i > 0 ? ' | ' : ''}{r.value.toFixed(2)} {UNIT_LABEL[r.unit]}</span>
              ))}
            </div>
            <button
              onClick={copyTarget}
              style={{
                marginTop: 'var(--spacing-sm)', padding: '2px var(--spacing-md)',
                background: 'transparent', color: 'var(--color-text-secondary)',
                border: '1px solid var(--color-border)', borderRadius: '999px',
                fontSize: '0.8rem', cursor: 'pointer',
              }}
            >{copied ? _(lang, 'Copied') : _(lang, 'Copy')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
