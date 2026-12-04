'use client';

import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

type Base = 'bin' | 'oct' | 'dec' | 'hex';

function convertFromBase(value: string, fromBase: Base): { bin: string; oct: string; dec: string; hex: string } | null {
  if (!value.trim()) return null;
  const clean = value.trim().toUpperCase();
  const intVal = parseInt(clean, fromBase === 'bin' ? 2 : fromBase === 'oct' ? 8 : fromBase === 'hex' ? 16 : 10);
  if (isNaN(intVal)) return null;
  return {
    bin: intVal.toString(2),
    oct: intVal.toString(8),
    dec: intVal.toString(10),
    hex: intVal.toString(16).toUpperCase(),
  };
}

export default function BinaryHexOctalConverter({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('');
  const [fromBase, setFromBase] = useState<Base>('dec');
  const labels: Record<Base, string> = {
    bin:_(lang, 'Binary (2)'),
    oct:_(lang, 'Octal (8)'),
    dec:_(lang, 'Decimal (10)'),
    hex:_(lang, 'Hexadecimal (16)'),
  };
  const [copied, setCopied] = useState('');

  const result = convertFromBase(input, fromBase);

  const copyVal = (val: string, label: string) => {
    navigator.clipboard.writeText(val).then(() => { setCopied(label); setTimeout(() => setCopied(''), 1500); });
  };

  const bases: Base[] = ['bin', 'oct', 'dec', 'hex'];
  const outputBases = bases.filter(b => b !== fromBase);

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginTop: 0, marginBottom: 'var(--spacing-md)', fontSize: '1.25rem', fontWeight: 700 }}>
        {_(lang, 'Number Base Converter')}
      </h3>
      <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
        {_(lang, 'Input Base')}
      </label>
      <select
        value={fromBase}
        onChange={(e) => setFromBase(e.target.value as Base)}
        style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", marginBottom: 'var(--spacing-md)', boxSizing: 'border-box' }}
      >
        {bases.map(b => <option key={b} value={b}>{labels[b]}</option>)}
      </select>
      <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
        {_(lang, 'Value')}
      </label>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={_(lang, 'Enter value...')}
        style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", marginBottom: 'var(--spacing-md)', boxSizing: 'border-box', fontFamily: 'monospace' }}
      />
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          {outputBases.map(b => (
            <div key={b} style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <strong style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{labels[b]}</strong>
                <button onClick={() => copyVal(result[b], b)} style={{ padding: '2px 10px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem', cursor: 'pointer' }}>
                  {copied === b ? (_(lang, '\u2713 Copied')) : (_(lang, 'Copy'))}
                </button>
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '1rem', wordBreak: 'break-all' }}>
                {result[b]}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
