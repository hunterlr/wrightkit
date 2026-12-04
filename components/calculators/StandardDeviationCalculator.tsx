'use client';
import { _ } from '@/lib/i18n';
import { useMemo, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

/** Parse a whitespace or comma separated list of numbers. */
function parseList(raw: string): { values: number[]; bad: string[] } {
  const tokens = raw.trim().split(/[\s,;]+/).filter((t) => t.length > 0);
  const values: number[] = [];
  const bad: string[] = [];
  for (const t of tokens) {
    const n = Number(t);
    if (!Number.isFinite(n)) bad.push(t);
    else values.push(n);
  }
  return { values, bad };
}

/**
 * Descriptive statistics for a sample.
 *
 * Returns both the population and sample forms of variance and standard
 * deviation because they answer different questions: dividing by n describes
 * the whole observed set, dividing by n-1 estimates the spread of the
 * population the set was drawn from. Reporting only one of them is the most
 * common way these numbers get misused.
 */
export function statistics(values: number[]) {
  const n = values.length;
  if (n === 0) {
    return { n: 0, mean: 0, sum: 0, min: 0, max: 0, range: 0, median: 0, q1: 0, q3: 0, iqr: 0, popVariance: 0, popSd: 0, sampleVariance: 0, sampleSd: 0, cv: 0, sem: 0, mode: [] as number[] };
  }

  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / n;

  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[n - 1];

  const popVariance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
  const sampleVariance = n > 1 ? values.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) : 0;

  // Median and quartiles use the midpoint convention for even counts.
  const quantile = (p: number): number => {
    const pos = (sorted.length - 1) * p;
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  };
  const median = quantile(0.5);
  const q1 = quantile(0.25);
  const q3 = quantile(0.75);

  // Modes: values appearing most often. Reported as all ties when tied.
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
  const top = Math.max(...counts.values());
  const mode = top > 1 ? [...counts.entries()].filter(([, c]) => c === top).map(([v]) => v) : [];

  return {
    n,
    sum,
    mean,
    min,
    max,
    range: max - min,
    median,
    q1,
    q3,
    iqr: q3 - q1,
    popVariance,
    popSd: Math.sqrt(popVariance),
    sampleVariance,
    sampleSd: Math.sqrt(sampleVariance),
    cv: mean !== 0 ? (Math.sqrt(popVariance) / Math.abs(mean)) * 100 : 0,
    sem: n > 1 ? Math.sqrt(sampleVariance / n) : 0,
    mode,
  };
}

export default function StandardDeviationCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState('12, 15, 22, 24, 29, 31, 34, 38, 41, 45');
  const [useSample, setUseSample] = useState(true);

  const { values, bad } = useMemo(() => parseList(input), [input]);
  const s = useMemo(() => statistics(values), [values]);

  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };

  const fmt = (n: number, d = 4) => (Number.isFinite(n) ? String(Math.round(n * 10 ** d) / 10 ** d) : '—');

  const mainSd = useSample ? s.sampleSd : s.popSd;
  const mainVar = useSample ? s.sampleVariance : s.popVariance;

  const rows: Array<[string, string]> = s.n === 0 ? [] : [
    [_(lang, 'Count (n)'), String(s.n)],
    [_(lang, 'Sum'), fmt(s.sum)],
    [_(lang, 'Mean (arithmetic)'), fmt(s.mean)],
    [_(lang, 'Median'), fmt(s.median)],
    [_(lang, 'Mode (most frequent value)'), s.mode.length ? s.mode.map((m) => fmt(m)).join(', ') : _(lang, 'No mode')],
    [_(lang, 'Minimum'), fmt(s.min)],
    [_(lang, 'Maximum value'), fmt(s.max)],
    [_(lang, 'Range'), fmt(s.range)],
    [_(lang, 'First quartile (Q1)'), fmt(s.q1)],
    [_(lang, 'Third quartile (Q3)'), fmt(s.q3)],
    [_(lang, 'Interquartile range (IQR)'), fmt(s.iqr)],
    [_(lang, useSample ? 'Sample variance (n−1)' : 'Population variance (n)'), fmt(mainVar)],
    [_(lang, useSample ? 'Sample standard deviation (n−1)' : 'Population standard deviation (n)'), fmt(mainSd)],
    [_(lang, 'Coefficient of variation'), `${fmt(s.cv, 2)}%`],
    [_(lang, 'Standard error of the mean'), fmt(s.sem)],
  ];

  return (
    <div>
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Standard Deviation Calculator')}</h2>

        <label htmlFor="sd-input" style={labelStyle}>{_(lang, 'Enter your numbers, separated by spaces or commas')}</label>
        <textarea id="sd-input" value={input} onChange={(e) => setInput(e.target.value)} rows={3}
          style={{ ...inputStyle, fontFamily: 'var(--font-mono)', resize: 'vertical' }} />

        {bad.length > 0 && (
          <p style={{ color: 'var(--color-error, #dc2626)', fontSize: '0.875rem', marginTop: 'var(--spacing-xs)' }}>
            {_(lang, 'Ignored as not numbers:')} {bad.join(', ')}
          </p>
        )}

        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-md)', cursor: 'pointer' }}>
          <input type="checkbox" checked={useSample} onChange={(e) => setUseSample(e.target.checked)} />
          <span style={{ fontSize: '0.9rem' }}>{_(lang, 'Treat the values as a sample of a larger population (divide by n−1)')}</span>
        </label>

        {s.n === 0 ? (
          <p style={{ marginTop: 'var(--spacing-lg)', color: 'var(--color-text-muted)' }}>{_(lang, 'Enter at least one number to see the results.')}</p>
        ) : (
          <>
            <table style={{ width: '100%', marginTop: 'var(--spacing-lg)', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <tbody>
                {rows.map(([k, v]) => (
                  <tr key={k} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: 'var(--spacing-xs) 0', color: 'var(--color-text-secondary)' }}>{k}</td>
                    <td style={{ padding: 'var(--spacing-xs) 0', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {s.n === 1 && useSample && (
              <p style={{ marginTop: 'var(--spacing-md)', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                {_(lang, 'A single value carries no sample variance, so n−1 is zero and the sample figures are reported as 0. Switch to the population form to describe the one value you entered.')}
              </p>
            )}
          </>
        )}

        <details style={{ marginTop: 'var(--spacing-lg)' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'How these numbers are computed')}</summary>
          <ol style={{ paddingLeft: '1.25rem', lineHeight: 1.8, color: 'var(--color-text-secondary)' }}>
            <li>{_(lang, 'The mean is the sum of the values divided by the count.')}</li>
            <li>{_(lang, 'Each deviation from the mean is squared, so values above and below the mean both contribute positively.')}</li>
            <li>{_(lang, 'The squared deviations are summed and divided by n for the population variance, or by n−1 for the sample variance. Dividing by n−1 corrects the downward bias that appears because the mean was itself derived from the same data.')}</li>
            <li>{_(lang, 'The standard deviation is the square root of the variance, which returns the result to the units of the original data.')}</li>
          </ol>
        </details>
      </div>
    </div>
  );
}