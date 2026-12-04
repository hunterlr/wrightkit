'use client';
import { _ } from '@/lib/i18n';

import { useState, useCallback, useEffect, useMemo } from 'react';

interface Props { lang: string; toolSlug: string; }

interface ConvDef {
  label: string;
  fromUnit: string;
  toUnit: string;
  factor: number;
  precision?: number;
  categoryName: string;
}

/* Factors are written as the exact definition divided out rather than as a
   truncated decimal. With 0.0393701 the reverse of 100 inches came out as
   2539.999 mm instead of 2540, because the stored factor was a rounded copy
   of 1/25.4. Keeping the division exact means a swap round-trips cleanly. */
const CONVERTERS: Record<string, ConvDef> = {
  'kg-to-lbs-converter': { label: 'kg → lbs', fromUnit: 'kg', toUnit: 'lbs', factor: 1 / 0.45359237, precision: 2, categoryName: 'Weight' },
  'cm-to-inches-converter': { label: 'cm → in', fromUnit: 'cm', toUnit: 'in', factor: 1 / 2.54, precision: 2, categoryName: 'Length' },
  'grams-to-cups-converter': { label: 'g → cups', fromUnit: 'g', toUnit: 'cups', factor: 1 / 236.5882365, precision: 2, categoryName: 'Cooking' },
  'liters-to-gallons-converter': { label: 'L → gal', fromUnit: 'L', toUnit: 'gal', factor: 1 / 3.785411784, precision: 2, categoryName: 'Volume' },
  'mm-to-inches-converter': { label: 'mm → in', fromUnit: 'mm', toUnit: 'in', factor: 1 / 25.4, precision: 3, categoryName: 'Length' },
  'square-feet-to-square-meters-converter': { label: 'ft² → m²', fromUnit: 'ft²', toUnit: 'm²', factor: 0.3048 * 0.3048, precision: 2, categoryName: 'Area' },
  'ml-to-oz-converter': { label: 'mL → fl oz', fromUnit: 'mL', toUnit: 'fl oz', factor: 1 / 29.5735295625, precision: 1, categoryName: 'Volume' },
  'bytes-to-mb-converter': { label: 'B → MB', fromUnit: 'Bytes', toUnit: 'MB', factor: 1 / (1024 * 1024), precision: 2, categoryName: 'Data' },
  'mph-to-kph-converter': { label: 'mph → km/h', fromUnit: 'mph', toUnit: 'km/h', factor: 1.609344, precision: 1, categoryName: 'Speed' },
  'celsius-to-fahrenheit-converter': { label: '°C → °F', fromUnit: '°C', toUnit: '°F', factor: 1, precision: 1, categoryName: 'Temperature' },
};
const CATEGORIES: Record<string, { units: string[]; base: number[] }> = {
  length: {
    units: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi'],
    base: [0.001, 0.01, 1, 1000, 0.0254, 0.3048, 0.9144, 1609.344],
  },
  weight: {
    units: ['mg', 'g', 'kg', 'ton', 'oz', 'lb', 'st'],
    base: [0.000001, 0.001, 1, 1000, 0.0283495, 0.453592, 6.35029],
  },
  volume: {
    units: ['mL', 'L', 'tsp', 'tbsp', 'fl oz', 'cup', 'pt', 'qt', 'gal'],
    base: [0.001, 1, 0.00492892, 0.0147868, 0.0295735, 0.236588, 0.473176, 0.946353, 3.78541],
  },
  temperature: {
    units: ['°C', '°F', 'K'],
    base: [1, 1, 1],
  },
  speed: {
    units: ['m/s', 'km/h', 'mph', 'ft/s', 'knot'],
    base: [1, 0.277778, 0.44704, 0.3048, 0.514444],
  },
  area: {
    units: ['mm²', 'cm²', 'm²', 'km²', 'in²', 'ft²', 'yd²', 'ac'],
    base: [0.000001, 0.0001, 1, 1000000, 0.00064516, 0.092903, 0.836127, 4046.86],
  },
  data: {
    units: ['bit', 'B', 'KB', 'MB', 'GB', 'TB'],
    base: [0.125, 1, 1024, 1048576, 1073741824, 1099511627776],
  },
};

/* ─── Generic Unit Converter ─── */
function GenericConverter({ lang }: { lang: string }) {
  const [cat, setCat] = useState('length');
  const [fromIdx, setFromIdx] = useState(0);
  const [toIdx, setToIdx] = useState(1);
  const [val, setVal] = useState('1');
  const [result, setResult] = useState<string | null>(null);

  const convert = useCallback(() => {
    const v = parseFloat(val);
    if (isNaN(v)) { setResult(null); return; }

    if (cat === 'temperature') {
      let celsius: number;
      if (fromIdx === 0) celsius = v;
      else if (fromIdx === 1) celsius = (v - 32) * 5 / 9;
      else celsius = v - 273.15;

      let res: number;
      if (toIdx === 0) res = celsius;
      else if (toIdx === 1) res = celsius * 9 / 5 + 32;
      else res = celsius + 273.15;
      setResult(res.toFixed(2));
      return;
    }

    const catData = CATEGORIES[cat];
    const baseVal = v * catData.base[fromIdx];
    const res = baseVal / catData.base[toIdx];
    setResult(res.toFixed(6));
  }, [val, cat, fromIdx, toIdx]);

  useEffect(() => { convert(); }, [convert]);

  const catData = CATEGORIES[cat];

  return (
    <div style={{
      background: 'var(--color-card-bg)', border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)',
    }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)', marginTop: 0 }}>
        {_(lang, 'Universal Unit Converter')}
      </h3>

      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem' }}>
            {_(lang, 'Category')}
          </label>
          <select value={cat} onChange={e => { setCat(e.target.value); setFromIdx(0); setToIdx(1); }} style={{
            width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)', fontSize: '0.875rem',
          }}>
            <option value="length">{_(lang, 'Length')}</option>
            <option value="weight">{_(lang, 'Weight')}</option>
            <option value="volume">{_(lang, 'Volume')}</option>
            <option value="temperature">{_(lang, 'Temperature')}</option>
            <option value="speed">{_(lang, 'Speed')}</option>
            <option value="area">{_(lang, 'Area')}</option>
            <option value="data">{_(lang, 'Digital Storage')}</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 'var(--spacing-md)', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem' }}>
              {_(lang, 'Input Value')}
            </label>
            <input type="number" value={val} onChange={e => { setVal(e.target.value); setResult(null); }} style={{
              width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)', fontSize: '1rem',
            }} />
            <select value={fromIdx} onChange={e => { setFromIdx(+e.target.value); setResult(null); }} style={{
              width: '100%', marginTop: 'var(--spacing-xs)', padding: 'var(--spacing-sm)',
              border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem',
            }}>
              {catData.units.map((u, i) => <option key={i} value={i}>{u}</option>)}
            </select>
          </div>

          <div style={{ textAlign: 'center', fontSize: '1.5rem', paddingBottom: 'var(--spacing-sm)' }}>=</div>

          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem' }}>
              {_(lang, 'Result')}
            </label>
            <input type="text" readOnly value={result !== null ? result : ''} placeholder="—" style={{
              width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)', fontSize: '1rem', background: 'var(--color-bg-secondary)',
            }} />
            <select value={toIdx} onChange={e => { setToIdx(+e.target.value); setResult(null); }} style={{
              width: '100%', marginTop: 'var(--spacing-xs)', padding: 'var(--spacing-sm)',
              border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem',
            }}>
              {catData.units.map((u, i) => <option key={i} value={i}>{u}</option>)}
            </select>
          </div>
        </div>

        <button onClick={convert} style={{
          padding: 'var(--spacing-sm) var(--spacing-xl)', background: 'var(--color-primary)',
          color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)',
          fontSize: '1rem', cursor: 'pointer', fontWeight: 600,
        }}>
          {_(lang, 'Convert')}
        </button>

        {result !== null && (
          <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>
              {val} {catData.units[fromIdx]} = {result} {catData.units[toIdx]}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Specific Converter (for kg-to-lbs, cm-to-in, etc.) ─── */

/**
 * The configured precision is right for values around 1 to 100, but a fixed
 * number of decimals turns small results into 0.00: one gram is 0.0042 cups,
 * one millilitre is 0.034 fl oz and one byte is 0.00000095 MB. Anything below
 * 1 is therefore shown with three significant digits instead.
 */
function formatResult(res: number, precision: number): string {
  const abs = Math.abs(res);
  if (abs !== 0 && abs < 1) return String(Number(res.toPrecision(3)));
  return String(Number(res.toFixed(precision)));
}

function SpecificConverter({ lang, conv }: { lang: string; conv: ConvDef }) {
  const [val, setVal] = useState('1');
  const [reversed, setReversed] = useState(false);
  const [copied, setCopied] = useState(false);

  /* Reversed means the pair reads the other way round: inches into
     millimetres rather than millimetres into inches. */
  const fromUnit = reversed ? conv.toUnit : conv.fromUnit;
  const toUnit = reversed ? conv.fromUnit : conv.toUnit;

  const toNumber = useCallback((v: number) => {
    if (conv.categoryName === 'Temperature') {
      return reversed ? (v - 32) * 5 / 9 : v * 9 / 5 + 32;
    }
    return reversed ? v / conv.factor : v * conv.factor;
  }, [conv, reversed]);

  /* Live conversion: the copy says the result updates as you type, so it does,
     and the Convert button simply recomputes from the current input. */
  const parsed = parseFloat(val);
  const valid = val.trim() !== '' && Number.isFinite(parsed);
  const result = valid ? formatResult(toNumber(parsed), conv.precision ?? 2) : null;

  async function copyResult() {
    if (result === null) return;
    try {
      await navigator.clipboard.writeText(`${result} ${toUnit}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div style={{
      background: 'var(--color-card-bg)', border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)',
    }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)', marginTop: 0 }}>{fromUnit} → {toUnit}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem' }}>
            {_(lang, 'Input')} ({fromUnit})
          </label>
          <input type="number" step="any" value={val} onChange={e => { setVal(e.target.value); setCopied(false); }} style={{
            width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)', fontSize: '1rem',
          }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem' }}>
            {_(lang, 'Result')} ({toUnit})
          </label>
          <input type="text" readOnly value={result !== null ? result : ''} placeholder="—" style={{
            width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)', fontSize: '1rem', background: 'var(--color-bg-secondary)',
          }} />
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'var(--spacing-xs)', marginTop: 'var(--spacing-md)' }}>
        <button onClick={() => { setReversed(r => !r); setCopied(false); }} style={{
          padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg-secondary)',
          color: 'var(--color-text)', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', cursor: 'pointer',
        }}>
          ⇄ {_(lang, 'Swap')}
        </button>
        <button onClick={copyResult} disabled={result === null} style={{
          padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg-secondary)',
          color: 'var(--color-text)', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', cursor: result === null ? 'default' : 'pointer',
          opacity: result === null ? 0.5 : 1,
        }}>
          {copied ? _(lang, 'Copied') : _(lang, 'Copy')}
        </button>
        <button onClick={() => { setVal('1'); setReversed(false); setCopied(false); }} style={{
          padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg-secondary)',
          color: 'var(--color-text)', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', cursor: 'pointer',
        }}>
          {_(lang, 'Reset')}
        </button>
      </div>
      {result !== null && (
        <div style={{ marginTop: 'var(--spacing-lg)', textAlign: 'center' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{val} {fromUnit} = {result} {toUnit}</div>
        </div>
      )}
    </div>
  );
}

/* ─── Main Export ─── */
export default function UnitConverter({ lang, toolSlug }: Props) {
  const specificConv = CONVERTERS[toolSlug];

  if (!specificConv) {
    return <GenericConverter lang={lang} />;
  }

  return <SpecificConverter lang={lang} conv={specificConv} />;
}
