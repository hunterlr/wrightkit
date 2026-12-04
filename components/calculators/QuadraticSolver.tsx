'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

type Solution = {
  kind: 'quadratic' | 'linear' | 'identity' | 'none';
  discriminant: number | null;
  roots: Array<{ label: string; value: string }>;
  extra: Array<{ label: string; value: string }>;
  steps: string[];
};

export default function QuadraticSolver({ lang, toolSlug: _toolSlug }: Props) {
  const [a, setA] = useState('1');
  const [b, setB] = useState('-5');
  const [c, setC] = useState('6');
  const [result, setResult] = useState<Solution | null>(null);

  function fmt(n: number, digits = 4): string {
    if (!isFinite(n)) return '—';
    const r = Math.round(n * 10 ** digits) / 10 ** digits;
    return String(r);
  }

  function solve() {
    const A = parseFloat(a);
    const B = parseFloat(b);
    const C = parseFloat(c);

    if (isNaN(A) || isNaN(B) || isNaN(C)) {
      setResult({ kind: 'none', discriminant: null, roots: [], extra: [], steps: [_(lang, 'Enter valid numbers for a, b and c')] });
      return;
    }

    // Degenerate cases: a = 0 means the equation is no longer quadratic.
    if (A === 0) {
      if (B === 0) {
        if (C === 0) {
          setResult({
            kind: 'identity', discriminant: null,
            roots: [{ label: 'x', value: 'any real number' }],
            extra: [],
            steps: ['a = 0 and b = 0, so the equation reduces to c = 0.', 'With c = 0 every value of x satisfies it.'],
          });
        } else {
          setResult({
            kind: 'none', discriminant: null, roots: [], extra: [],
            steps: ['a = 0 and b = 0, so the equation reduces to c = 0.', 'With c ≠ 0 the equation has no solution.'],
          });
        }
        return;
      }
      const x = -C / B;
      setResult({
        kind: 'linear', discriminant: null,
        roots: [{ label: 'x', value: fmt(x) }],
        extra: [],
        steps: ['a = 0, so this is a linear equation, not a quadratic one.', `0·x² + ${B}x + ${C} = 0`, 'x = −c / b', `x = −(${C}) / ${B} = ${fmt(x)}`],
      });
      return;
    }

    const discriminant = B * B - 4 * A * C;
    const steps: string[] = [];
    steps.push(`D = b² − 4ac = (${B})² − 4·(${A})·(${C}) = ${fmt(discriminant, 6)}`);

    const roots: Array<{ label: string; value: string }> = [];

    if (discriminant > 0) {
      const sq = Math.sqrt(discriminant);
      const x1 = (-B + sq) / (2 * A);
      const x2 = (-B - sq) / (2 * A);
      steps.push('D > 0, so the parabola crosses the axis twice: two distinct real roots.');
      steps.push(`x = (−b ± √D) / (2a) = (${-B} ± ${fmt(sq, 6)}) / ${fmt(2 * A, 6)}`);
      steps.push(`x₁ = ${fmt(x1)}   and   x₂ = ${fmt(x2)}`);
      roots.push({ label: 'x₁', value: fmt(x1) });
      roots.push({ label: 'x₂', value: fmt(x2) });
    } else if (discriminant === 0) {
      const x = -B / (2 * A);
      steps.push('D = 0, so the parabola touches the axis at its vertex: one repeated real root.');
      steps.push(`x = −b / (2a) = ${-B} / ${fmt(2 * A, 6)} = ${fmt(x)}`);
      roots.push({ label: 'x', value: fmt(x) + '  (repeated root)' });
    } else {
      const sq = Math.sqrt(-discriminant);
      const realPart = -B / (2 * A);
      const imagPart = sq / (2 * A);
      steps.push('D < 0, so there are no real roots. The solutions form a complex conjugate pair.');
      steps.push(`x = (−b ± √D) / (2a) = (${-B} ± ${fmt(sq, 6)}i) / ${fmt(2 * A, 6)}`);
      steps.push('The two roots are conjugates, so their real parts are equal and their imaginary parts are opposite in sign.');
      roots.push({ label: 'x₁', value: `${fmt(realPart)} + ${fmt(Math.abs(imagPart))}i` });
      roots.push({ label: 'x₂', value: `${fmt(realPart)} − ${fmt(Math.abs(imagPart))}i` });
    }

    const axis = -B / (2 * A);
    const vertexY = A * axis * axis + B * axis + C;
    const sumRoots = -B / A;
    const productRoots = C / A;

    const extra = [
      { label: 'Discriminant', value: fmt(discriminant, 6) },
      { label: 'Axis of symmetry', value: 'x = ' + fmt(axis) },
      { label: 'Vertex', value: `(${fmt(axis)}, ${fmt(vertexY)})` },
      { label: 'Sum of roots', value: `${fmt(sumRoots)}  (−b/a)` },
      { label: 'Product of roots', value: `${fmt(productRoots)}  (c/a)` },
    ];

    if (discriminant >= 0) {
      const r1 = roots[0].value.split(' ')[0];
      const r2 = roots[1] ? roots[1].value.split(' ')[0] : r1;
      extra.push({ label: 'Factored form', value: `${fmt(A)}·(x − ${r1})(x − ${r2}) = 0` });
    }

    setResult({ kind: 'quadratic', discriminant, roots, extra, steps });
  }

  const inputStyle = {
    width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)',
    border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
    background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem',
  };
  const labelStyle = {
    display: 'block', marginBottom: 'var(--spacing-xs)',
    color: 'var(--color-text-secondary)', fontSize: '0.875rem',
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Quadratic Equation Solver')}</h3>

      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>
        { _(lang, 'Enter the coefficients for ax² + bx + c = 0')}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={labelStyle} htmlFor="quad-a">{_(lang, 'a (x²)')}</label>
          <input id="quad-a" value={a} onChange={e => setA(e.target.value)} inputMode="decimal" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="quad-b">{_(lang, 'b (x)')}</label>
          <input id="quad-b" value={b} onChange={e => setB(e.target.value)} inputMode="decimal" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="quad-c">{_(lang, 'c')}</label>
          <input id="quad-c" value={c} onChange={e => setC(e.target.value)} inputMode="decimal" style={inputStyle} />
        </div>
      </div>

      <button
        onClick={solve}
        style={{ width: '100%', marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}
      >
        {_(lang, 'Solve')}
      </button>

      {result && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          {result.kind === 'identity' && (
            <p style={{ fontWeight: 600, marginBottom: 'var(--spacing-sm)' }}>
              0 = 0 — {_(lang, 'every value of x is a solution')}
            </p>
          )}
          {result.kind === 'none' && !result.steps.length && (
            <p style={{ fontWeight: 600, marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'No solution')}</p>
          )}
          {result.kind === 'none' && result.steps.length > 0 && !result.roots.length && (
            <p style={{ fontWeight: 600, marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'No solution')}</p>
          )}

          {result.roots.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(result.roots.length, 2)}, 1fr)`, gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)' }}>
              {result.roots.map(r => (
                <div key={r.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{r.value}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{r.label}</div>
                </div>
              ))}
            </div>
          )}

          {result.extra.length > 0 && (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem', marginBottom: 'var(--spacing-sm)' }}>
              <tbody>
                {result.extra.map(row => (
                  <tr key={row.label}>
                    <td style={{ padding: '4px 0', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', paddingRight: 'var(--spacing-sm)' }}>{row.label}</td>
                    <td style={{ padding: '4px 0', fontWeight: 600, textAlign: 'right', wordBreak: 'break-word' }}>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {result.steps.length > 0 && (
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-sm)' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: '4px' }}>{_(lang, 'Working')}</div>
              {result.steps.map((s, i) => (
                <div key={i} style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', fontFamily: 'monospace', wordBreak: 'break-word' }}>{s}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}