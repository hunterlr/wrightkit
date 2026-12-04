'use client';
import { _ } from '@/lib/i18n';
import { useMemo, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

/**
 * Common presets, plus A4.
 *
 * The A-series is defined by the ratio 1 to the square root of 2, which is
 * irrational and cannot be typed into a numeric field exactly. A4 at 210 by
 * 297 millimetres is the sheet that ratio is realised on, so the preset uses
 * those two numbers: the ratio then reads 210:297, and the simplified form is
 * 70:99, which is as close to the irrational ideal as integers allow.
 */
const PRESETS: Array<{ label: string; w: number; h: number }> = [
  { label: '16:9', w: 16, h: 9 },
  { label: '4:3', w: 4, h: 3 },
  { label: '3:2', w: 3, h: 2 },
  { label: '1:1', w: 1, h: 1 },
  { label: '21:9', w: 21, h: 9 },
  { label: '9:16', w: 9, h: 16 },
  { label: '3:4', w: 3, h: 4 },
  { label: '5:4', w: 5, h: 4 },
  { label: '2:1', w: 2, h: 1 },
  { label: 'A4', w: 210, h: 297 },
];

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) { const t = b; b = a % b; a = t; }
  return a || 1;
}

export default function AspectRatioCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [w, setW] = useState('1920');
  const [h, setH] = useState('1080');
  const [targetW, setTargetW] = useState('1280');
  const [unit, setUnit] = useState('px');

  const W = Math.abs(Number(w));
  const H = Math.abs(Number(h));
  const valid = Number.isFinite(W) && Number.isFinite(H) && W > 0 && H > 0;

  const r = useMemo(() => {
    if (!valid) return null;
    const d = gcd(W, H);
    return {
      d,
      ratio: `${W / d}:${H / d}`,
      decimal: W / H,
      percent: (W / H) * 100,
      // Which common name this ratio corresponds to, when one matches.
      name: PRESETS.find((p) => p.w && Math.abs(p.w / p.h - W / H) < 1e-9)?.label ?? '',
      orient: Math.abs(W / H - 16 / 9) < 1e-9 ? '16:9' : Math.abs(W / H - 4 / 3) < 1e-9 ? '4:3' : Math.abs(W / H - 1) < 1e-9 ? '1:1' : Math.abs(W / H - 9 / 16) < 1e-9 ? '9:16' : '',
    };
  }, [W, H, valid]);

  const scale = useMemo(() => {
    const tw = Math.abs(Number(targetW));
    if (!valid || !Number.isFinite(tw) || tw <= 0) return null;
    const factor = tw / W;
    return {
      factor,
      targetH: H * factor,
      targetW: tw,
      percent: factor * 100,
      // Inverse: the width that would produce targetW at the original height.
      cropH: H * factor,
    };
  }, [valid, W, H, targetW]);

  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };

  const fmt = (n: number, d = 4) => String(Math.round(n * 10 ** d) / 10 ** d);

  return (
    <div>
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Aspect Ratio Calculator')}</h2>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--spacing-md)', flexWrap: 'wrap', marginBottom: 'var(--spacing-md)' }}>
          <div style={{ flex: '1 1 130px' }}>
            <label htmlFor="ar-w" style={labelStyle}>{_(lang, 'Width')}</label>
            <input id="ar-w" value={w} onChange={(e) => setW(e.target.value)} inputMode="decimal" style={inputStyle} />
          </div>
          <div style={{ flex: '1 1 130px' }}>
            <label htmlFor="ar-h" style={labelStyle}>{_(lang, 'Ratio height')}</label>
            <input id="ar-h" value={h} onChange={(e) => setH(e.target.value)} inputMode="decimal" style={inputStyle} />
          </div>
          <div style={{ flex: '0 1 110px' }}>
            <label htmlFor="ar-unit" style={labelStyle}>{_(lang, 'Unit')}</label>
            <select id="ar-unit" value={unit} onChange={(e) => setUnit(e.target.value)} style={inputStyle}>
              <option value="px">{_(lang, 'Pixels (px)')}</option>
              <option value="%">{_(lang, 'Percent (%)')}</option>
              <option value="in">{_(lang, 'Inches (in)')}</option>
              <option value="cm">{_(lang, 'Centimetres (cm)')}</option>
              <option value="mm">{_(lang, 'Millimetres (mm)')}</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap', marginBottom: 'var(--spacing-lg)' }}>
          {PRESETS.map((p) => (
            <button key={p.label} type="button" onClick={() => { setW(String(p.w)); setH(String(p.h)); }}
              style={{
                padding: '0.3rem 0.7rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem',
                border: '1px solid var(--color-border)',
                background: r && p.w && p.w / p.h === W / H ? 'var(--color-primary)' : 'transparent',
                color: r && p.w && p.w / p.h === W / H ? '#fff' : 'var(--color-text)',
              }}>{p.label}</button>
          ))}
        </div>

        {!valid ? (
          <p style={{ color: 'var(--color-text-muted)' }}>{_(lang, 'Enter a width and a height greater than zero.')}</p>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)', flexWrap: 'wrap' }}>
              <div aria-label={_(lang, 'Ratio preview')} style={{
                width: 200, height: 200 / (W / H), maxHeight: 190, background: 'var(--color-primary-light)',
                border: '2px solid var(--color-primary)', borderRadius: 'var(--radius-sm)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-secondary)', fontSize: '0.8rem',
              }}>{W} × {H}</div>
              <div>
                <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{r!.ratio}</div>
                {r!.name && <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>{_(lang, 'Known as')} {r!.name}</div>}
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <tbody>
                {[
                  [_(lang, 'Simplified ratio'), r!.ratio],
                  [_(lang, 'Decimal'), fmt(r!.decimal)],
                  [_(lang, 'Ratio as a percentage of width'), `${fmt(r!.percent, 2)}%`],
                  [_(lang, 'Greatest common divisor'), String(r!.d)],
                  [_(lang, 'Width : height'), `${W} : ${H}`],
                ].map(([k, v]) => (
                  <tr key={k} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: 'var(--spacing-xs) 0', color: 'var(--color-text-secondary)' }}>{k}</td>
                    <td style={{ padding: 'var(--spacing-xs) 0', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 'var(--spacing-lg) 0 var(--spacing-sm)' }}>{_(lang, 'Scale to a target width')}</h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 140px' }}>
                <label htmlFor="ar-target" style={labelStyle}>{_(lang, 'Target width')}</label>
                <input id="ar-target" value={targetW} onChange={(e) => setTargetW(e.target.value)} inputMode="decimal" style={inputStyle} />
              </div>
              {scale && (
                <div style={{ flex: '2 1 240px' }}>
                  <label style={labelStyle}>{_(lang, 'Target height at the same ratio')}</label>
                  <output style={{ ...inputStyle, display: 'block', fontFamily: 'var(--font-mono)', background: 'var(--color-bg-secondary)' }}>
                    {fmt(scale.targetH, 2)} {unit}
                  </output>
                </div>
              )}
            </div>
            {scale && (
              <p style={{ marginTop: 'var(--spacing-sm)', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                {_(lang, 'Scale factor')}: {fmt(scale.factor, 5)} ({fmt(scale.percent, 2)}%)
              </p>
            )}
          </>
        )}

        <details style={{ marginTop: 'var(--spacing-lg)' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'About the ISO A-series')}</summary>
          <p style={{ lineHeight: 1.8, color: 'var(--color-text-secondary)' }}>
            {_(lang, 'The A, B and C paper series are all defined by a ratio of 1 to the square root of 2, roughly 1:1.4142, which means cutting a sheet in half along its long edge always yields the next smaller size. A4 is 210 by 297 millimetres because 210 times the square root of 2 is 297, and halving A4 gives A5 at 148 by 210. This is the only reason an A4 sheet and an A5 sheet have the same shape.')}
          </p>
        </details>
      </div>
    </div>
  );
}