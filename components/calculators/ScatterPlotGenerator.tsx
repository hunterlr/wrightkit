'use client';
import { _ } from '@/lib/i18n';
import { useMemo, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

type Point = { x: number; y: number };

/**
 * Parse a list of x,y pairs.
 *
 * The field accepts the pairs written several ways: one pair per line
 * ("1 2.1" on its own line), comma separated ("1,2.1"), colon separated
 * ("1:2.1") and tab separated. Rather than guessing which separator was used,
 * every token is classified as a number or not, and consecutive numbers are
 * paired up in order. A token that is not a number flushes the pending pair
 * and is reported, so a typo is visible rather than silently shifting every
 * later point by one.
 */
function parsePoints(raw: string): { points: Point[]; bad: string[] } {
  const tokens = raw.trim().split(/[\s,;:]+/).filter(Boolean);
  const points: Point[] = [];
  const bad: string[] = [];
  let pending: number[] = [];

  const flush = () => {
    for (let i = 0; i + 1 < pending.length; i += 2) points.push({ x: pending[i], y: pending[i + 1] });
    // An unpaired trailing number cannot form a point and is reported.
    if (pending.length % 2 === 1) bad.push(String(pending[pending.length - 1]));
    pending = [];
  };

  for (const token of tokens) {
    const n = Number(token);
    if (Number.isFinite(n)) pending.push(n);
    else { flush(); bad.push(token); }
  }
  flush();

  return { points, bad };
}

/** Ordinary least squares for y = slope*x + intercept. */
export function linearFit(points: Point[]): { slope: number; intercept: number; r2: number } | null {
  const n = points.length;
  if (n < 2) return null;
  const sumX = points.reduce((a, p) => a + p.x, 0);
  const sumY = points.reduce((a, p) => a + p.y, 0);
  const sumXY = points.reduce((a, p) => a + p.x * p.y, 0);
  const sumXX = points.reduce((a, p) => a + p.x * p.x, 0);
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return null; // all x identical: no line can be fitted
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const meanY = sumY / n;
  const ssTot = points.reduce((a, p) => a + (p.y - meanY) ** 2, 0);
  const ssRes = points.reduce((a, p) => a + (p.y - (slope * p.x + intercept)) ** 2, 0);
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  return { slope, intercept, r2 };
}

const SAMPLE = '1 2.1\n2 3.9\n3 6.2\n4 7.8\n5 10.1\n6 11.9\n7 14.2\n8 15.8';

export default function ScatterPlotGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [raw, setRaw] = useState(SAMPLE);
  const [showLine, setShowLine] = useState(true);
  const [pointSize, setPointSize] = useState(6);
  const [xLabel, setXLabel] = useState('x');
  const [yLabel, setYLabel] = useState('y');

  const { points, bad } = useMemo(() => parsePoints(raw), [raw]);
  const fit = useMemo(() => (showLine ? linearFit(points) : null), [points, showLine]);

  const bounds = useMemo(() => {
    if (points.length === 0) return null;
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const pad = (a: number[]) => {
      const lo = Math.min(...a);
      const hi = Math.max(...a);
      const margin = (hi - lo) * 0.08 || Math.abs(hi) * 0.1 || 1;
      return { lo: lo - margin, hi: hi + margin };
    };
    return { x: pad(xs), y: pad(ys) };
  }, [points]);

  const W = 520;
  const H = 340;
  const PAD = { l: 46, r: 16, t: 16, b: 40 };

  const sx = (x: number) => PAD.l + ((x - bounds!.x.lo) / (bounds!.x.hi - bounds!.x.lo)) * (W - PAD.l - PAD.r);
  const sy = (y: number) => H - PAD.b - ((y - bounds!.y.lo) / (bounds!.y.hi - bounds!.y.lo)) * (H - PAD.t - PAD.b);

  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };

  const fmt = (n: number, d = 3) => String(Math.round(n * 10 ** d) / 10 ** d);

  // Export the chart as a standalone SVG document.
  function downloadSvg() {
    if (!bounds) return;
    const dots = points.map((p) => `    <circle cx="${sx(p.x).toFixed(2)}" cy="${sy(p.y).toFixed(2)}" r="${pointSize}" fill="var(--color-primary, #2563eb)" />`).join('\n');
    const line = fit
      ? `    <line x1="${sx(Math.max(bounds.x.lo, -fit.intercept / fit.slope)).toFixed(2)}" y1="${sy(fit.slope * Math.max(bounds.x.lo, -fit.intercept / fit.slope) + fit.intercept).toFixed(2)}" x2="${sx(Math.min(bounds.x.hi, (bounds.y.hi - fit.intercept) / fit.slope)).toFixed(2)}" y2="${sy(fit.slope * Math.min(bounds.x.hi, (bounds.y.hi - fit.intercept) / fit.slope) + fit.intercept).toFixed(2)}" stroke="#dc2626" stroke-width="2" />`
      : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#ffffff" />
${line}
${dots}
  <text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-family="sans-serif" font-size="12">${xLabel}</text>
  <text x="12" y="${H / 2}" text-anchor="middle" font-family="sans-serif" font-size="12" transform="rotate(-90 12 ${H / 2})">${yLabel}</text>
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'scatter-plot.svg';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div>
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Scatter Plot Generator')}</h2>

        <label htmlFor="sp-data" style={labelStyle}>{_(lang, 'Data points, one x,y pair per line or separated by spaces')}</label>
        <textarea id="sp-data" value={raw} onChange={(e) => setRaw(e.target.value)} rows={6}
          style={{ ...inputStyle, fontFamily: 'var(--font-mono)', resize: 'vertical', marginBottom: 'var(--spacing-sm)' }} />

        {bad.length > 0 && (
          <p style={{ color: 'var(--color-error, #dc2626)', fontSize: '0.85rem', marginBottom: 'var(--spacing-sm)' }}>
            {_(lang, 'Skipped as unreadable:')} {bad.join(', ')}
          </p>
        )}

        <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexWrap: 'wrap', marginBottom: 'var(--spacing-md)' }}>
          <div style={{ flex: '1 1 140px' }}>
            <label htmlFor="sp-xl" style={labelStyle}>{_(lang, 'X axis label')}</label>
            <input id="sp-xl" value={xLabel} onChange={(e) => setXLabel(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ flex: '1 1 140px' }}>
            <label htmlFor="sp-yl" style={labelStyle}>{_(lang, 'Y axis label')}</label>
            <input id="sp-yl" value={yLabel} onChange={(e) => setYLabel(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ flex: '0 1 130px' }}>
            <label htmlFor="sp-size" style={labelStyle}>{_(lang, 'Point size')}</label>
            <input id="sp-size" type="range" min={2} max={14} value={pointSize} onChange={(e) => setPointSize(Number(e.target.value))} style={{ width: '100%' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', fontSize: '0.875rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={showLine} onChange={(e) => setShowLine(e.target.checked)} />
              {_(lang, 'Trend line')}
            </label>
          </div>
        </div>

        {!bounds ? (
          <p style={{ color: 'var(--color-text-muted)' }}>{_(lang, 'Enter at least two points to draw the chart.')}</p>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <svg width={W} height={H} role="img" aria-label={_(lang, 'Scatter plot')} style={{ maxWidth: '100%', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: '#fff' }}>
                <line x1={PAD.l} y1={H - PAD.b} x2={W - PAD.r} y2={H - PAD.b} stroke="#94a3b8" strokeWidth={1} />
                <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={H - PAD.b} stroke="#94a3b8" strokeWidth={1} />

                {bounds.x.lo.toFixed(1).length && [0, 0.25, 0.5, 0.75, 1].map((f) => {
                  const xv = bounds.x.lo + (bounds.x.hi - bounds.x.lo) * f;
                  const yv = bounds.y.lo + (bounds.y.hi - bounds.y.lo) * f;
                  return (
                    <g key={f}>
                      <text x={sx(xv)} y={H - PAD.b + 16} textAnchor="middle" fontSize={10} fill="#64748b">{fmt(xv, 1)}</text>
                      <text x={PAD.l - 8} y={sy(yv) + 3} textAnchor="end" fontSize={10} fill="#64748b">{fmt(yv, 1)}</text>
                    </g>
                  );
                })}

                {fit && (
                  <line
                    x1={sx(Math.max(bounds.x.lo, -fit.intercept / fit.slope))}
                    y1={sy(fit.slope * Math.max(bounds.x.lo, -fit.intercept / fit.slope) + fit.intercept)}
                    x2={sx(Math.min(bounds.x.hi, (bounds.y.hi - fit.intercept) / fit.slope))}
                    y2={sy(fit.slope * Math.min(bounds.x.hi, (bounds.y.hi - fit.intercept) / fit.slope) + fit.intercept)}
                    stroke="#dc2626" strokeWidth={2}
                  />
                )}

                {points.map((p, i) => (
                  <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={pointSize} fill="#2563eb" fillOpacity={0.75}>
                    <title>{`(${fmt(p.x, 2)}, ${fmt(p.y, 2)})`}</title>
                  </circle>
                ))}

                <text x={W / 2} y={H - 8} textAnchor="middle" fontSize={12} fill="#334155">{xLabel}</text>
                <text x={14} y={H / 2} textAnchor="middle" fontSize={12} fill="#334155" transform={`rotate(-90 14 ${H / 2})`}>{yLabel}</text>
              </svg>
            </div>

            <table style={{ width: '100%', marginTop: 'var(--spacing-lg)', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <tbody>
                {[
                  [_(lang, 'Points plotted'), String(points.length)],
                  ...(fit ? [
                    [_(lang, 'Slope'), fmt(fit.slope)],
                    [_(lang, 'Intercept'), fmt(fit.intercept)],
                    [_(lang, 'R² (coefficient of determination)'), fmt(fit.r2, 4)],
                  ] : []),
                ].map(([k, v]) => (
                  <tr key={k} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: 'var(--spacing-xs) 0', color: 'var(--color-text-secondary)' }}>{k}</td>
                    <td style={{ padding: 'var(--spacing-xs) 0', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button type="button" onClick={downloadSvg} style={{
              marginTop: 'var(--spacing-md)', padding: '0.45rem 1.1rem', cursor: 'pointer',
              border: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--color-primary)', color: '#fff', fontWeight: 600,
            }}>{_(lang, 'Download SVG')}</button>
          </>
        )}

        <p style={{ marginTop: 'var(--spacing-lg)', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
          {_(lang, 'The trend line is an ordinary least squares fit, and R² is the proportion of the variance in y that the line explains. R² near 1 means the points sit almost on the line; R² near 0 means the line explains little and a different relationship is probably at work. A high R² still does not establish causation.')}
        </p>
      </div>
    </div>
  );
}