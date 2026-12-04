'use client';

import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

function toScientific(num: number, sigDigits: number): string {
  if (num === 0) return '0';
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(num);
  const exp = Math.floor(Math.log10(abs));
  const mantissa = abs / Math.pow(10, exp);
  const rounded = mantissa.toFixed(Math.max(0, sigDigits - 1));
  return `${sign}${rounded} \u00D7 10^${exp}`;
}

function toEngineering(num: number, sigDigits: number): string {
  if (num === 0) return '0';
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(num);
  let exp = Math.floor(Math.log10(abs));
  exp = exp - ((exp % 3) + 3) % 3 + (exp >= 0 ? 0 : 0);
  const remainder = exp % 3;
  if (remainder !== 0) exp -= remainder < 0 ? remainder + 3 : remainder;
  const mantissa = abs / Math.pow(10, exp);
  const rounded = mantissa.toFixed(Math.max(0, sigDigits - 1));
  return `${sign}${rounded} \u00D7 10^${exp}`;
}

function toENotation(num: number, sigDigits: number): string {
  if (num === 0) return '0';
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(num);
  const exp = Math.floor(Math.log10(abs));
  const mantissa = abs / Math.pow(10, exp);
  const rounded = mantissa.toFixed(Math.max(0, sigDigits - 1));
  return `${sign}${rounded}E${exp >= 0 ? '+' : ''}${exp}`;
}

function parseScientific(input: string): number | null {
  const cleaned = input.trim().replace(/\s/g, '').replace(/\u00D7/g, '*').replace(/[xX]/g, '*').replace(/\*10\^?/gi, 'e').replace(/E/gi, 'e');
  const num = Number(cleaned);
  return isNaN(num) ? null : num;
}

export default function ScientificNotationConverter({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('');
  const [sigDigits, setSigDigits] = useState(4);
  const [mode, setMode] = useState<'toSci' | 'fromSci'>('toSci');

  const result = parseScientific(input);

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginTop: 0, marginBottom: 'var(--spacing-md)', fontSize: '1.25rem', fontWeight: 700 }}>
        {_(lang, 'Scientific Notation Converter')}
      </h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={() => setMode('toSci')} style={{ padding: 'var(--spacing-sm)', background: mode === 'toSci' ? 'var(--color-primary)' : 'var(--color-bg)', color: mode === 'toSci' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', cursor: 'pointer', flex: 1 }}>
          {_(lang, 'Normal \u2192 Sci')}
        </button>
        <button onClick={() => setMode('fromSci')} style={{ padding: 'var(--spacing-sm)', background: mode === 'fromSci' ? 'var(--color-primary)' : 'var(--color-bg)', color: mode === 'fromSci' ? '#fff' : 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', cursor: 'pointer', flex: 1 }}>
          {_(lang, 'Sci \u2192 Normal')}
        </button>
      </div>
      <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
        {mode === 'toSci' ? (_(lang, 'Enter Number')) : (_(lang, 'Enter Scientific Notation'))}
      </label>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={mode === 'toSci' ? '12345.678' : '1.2346e+4'}
        style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", marginBottom: 'var(--spacing-md)', boxSizing: 'border-box', fontFamily: 'monospace' }}
      />
      <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
        {`Significant Digits: ${sigDigits}`}
      </label>
      <input type="range" min={1} max={10} value={sigDigits} onChange={(e) => setSigDigits(Number(e.target.value))} style={{ width: '100%', marginBottom: 'var(--spacing-md)' }} />
      {result !== null && !isNaN(result) && isFinite(result) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
          {mode === 'toSci' ? (
            <>
              <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)' }}>
                <strong style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Scientific Notation')}</strong>
                <div style={{ fontFamily: 'monospace', fontSize: '1rem', marginTop: '4px' }}>{toScientific(result, sigDigits)}</div>
              </div>
              <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)' }}>
                <strong style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'E Notation')}</strong>
                <div style={{ fontFamily: 'monospace', fontSize: '1rem', marginTop: '4px' }}>{toENotation(result, sigDigits)}</div>
              </div>
              <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)' }}>
                <strong style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Engineering Notation')}</strong>
                <div style={{ fontFamily: 'monospace', fontSize: '1rem', marginTop: '4px' }}>{toEngineering(result, sigDigits)}</div>
              </div>
            </>
          ) : (
            <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)' }}>
              <strong style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Decimal Number')}</strong>
              <div style={{ fontFamily: 'monospace', fontSize: '1rem', marginTop: '4px' }}>{result}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
