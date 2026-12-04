'use client';
import { _ } from '@/lib/i18n';

import React, { useState, useCallback } from 'react';

interface ChartMakerProps {
  lang: string;
  toolSlug: string;
}

interface DataPoint {
  label: string;
  value: number;
  color?: string;
}

const COLORS = [
  '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
];

function getColor(index: number): string {
  return COLORS[index % COLORS.length];
}

/* Charts that colour each data point individually can take a per-row colour.
   Kept to the pie for now: the bar and bubble pages describe a fixed palette,
   and their copy would have to be rewritten in every language first. */
const COLOURED_CHARTS = new Set(['pie-chart-maker']);
const colourOf = (d: DataPoint, i: number): string => d.color || getColor(i);

/* ─── Pie Chart with labels (A/B/C/D or custom) + legend ─── */
function PieChart({ data, lang }: { data: DataPoint[]; lang: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const cx = 150, cy = 150, r = 110;
  let cumAngle = -Math.PI / 2;
  if (total === 0) return <p style={{ color: 'var(--color-text-secondary)' }}>{ _(lang, 'Please add data') }</p>;

  const slices = data.map((d, i) => {
    const angle = (d.value / total) * 2 * Math.PI;
    const startAngle = cumAngle;
    const endAngle = cumAngle + angle;
    cumAngle = endAngle;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = angle > Math.PI ? 1 : 0;
    const path = `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${largeArc},1 ${x2},${y2} Z`;
    const pct = ((d.value / total) * 100).toFixed(1);
    const midAngle = startAngle + angle / 2;
    const labelR = r * 0.65;
    const lx = cx + labelR * Math.cos(midAngle);
    const ly = cy + labelR * Math.sin(midAngle);
    return { path, color: colourOf(d, i), pct, label: d.label, lx, ly, value: d.value, midAngle };
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', alignItems: 'center' }}>
      <svg viewBox="0 0 300 300" style={{ maxWidth: '280px', width: '100%' }}>
        {slices.map((s, i) => (
          <g key={i}>
            <path d={s.path} fill={s.color} stroke="#fff" strokeWidth="1.5" />
            {parseFloat(s.pct) > 5 && (
              <text x={s.lx} y={s.ly} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#fff" fontWeight="600">{s.pct}%</text>
            )}
          </g>
        ))}
      </svg>
      <div style={{ display: 'grid', gap: 'var(--spacing-xs)' }}>
        {slices.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', fontSize: '0.85rem' }}>
            <div style={{ width: 14, height: 14, borderRadius: 2, background: s.color, flexShrink: 0 }} />
            <span style={{ fontWeight: 600 }}>{s.label}</span>
            <span style={{ color: 'var(--color-text-secondary)', marginLeft: 'auto' }}>{s.value} ({s.pct}%)</span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--spacing-xs)', fontWeight: 600, display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <span>{ _(lang, 'Total') }</span>
          <span>{total}</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Bar Chart ─── */
function BarChart({ data }: { data: DataPoint[] }) {
  const maxVal = Math.max(...data.map(d => d.value));
  const chartW = 360, chartH = 240;
  const bottom = chartH - 30;
  /* One fixed slot per row: a plain bar-width formula let ten or more rows run
     past the right edge of the plot. Four rows still get 40px bars at the same
     positions as before. */
  const slot = Math.min(50, (chartW - 50) / Math.max(data.length, 1));
  const barW = Math.max(1, Math.min(40, slot - 8));

  return (
    <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ maxWidth: '400px', width: '100%', margin: '0 auto', display: 'block' }}>
      <line x1="30" y1={bottom} x2={chartW - 10} y2={bottom} stroke="#94a3b8" strokeWidth="1" />
      {data.map((d, i) => {
        const h = (d.value / maxVal) * (bottom - 20);
        const x = 40 + i * slot;
        const y = bottom - h;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={h} fill={colourOf(d, i)} rx="2" />
            <text x={x + barW / 2} y={bottom + 12} textAnchor="middle" fontSize="9" fill="#64748b">{d.label}</text>
            <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="9" fill="#374151">{d.value}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ─── Line Chart ─── */
function LineChart({ data }: { data: DataPoint[] }) {
  const maxVal = Math.max(...data.map(d => d.value));
  // An all-zero series would divide by zero and render nothing, so fall back to
  // a scale of 1: the points then sit flat on the axis instead of vanishing.
  const scale = maxVal > 0 ? maxVal : 1;
  const chartW = 360, chartH = 240;
  const stepX = data.length > 1 ? (chartW - 60) / (data.length - 1) : 0;
  const pts = data.map((d, i) => ({
    x: 40 + i * stepX,
    y: chartH - 30 - (d.value / scale) * (chartH - 50)
  }));
  const linePath = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');

  return (
    <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ maxWidth: '400px', width: '100%', margin: '0 auto', display: 'block' }}>
      <line x1="30" y1={chartH - 30} x2={chartW - 10} y2={chartH - 30} stroke="#94a3b8" strokeWidth="1" />
      <line x1="30" y1="20" x2="30" y2={chartH - 30} stroke="#94a3b8" strokeWidth="1" />
      <path d={linePath} fill="none" stroke="#3B82F6" strokeWidth="2" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="#3B82F6" />
          <text x={p.x} y={chartH - 16} textAnchor="middle" fontSize="9" fill="#64748b">{data[i].label}</text>
        </g>
      ))}
    </svg>
  );
}

/* ─── Histogram ─── */
function HistogramChart({ data }: { data: DataPoint[] }) {
  const values = data.map(d => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const binCount = Math.min(8, Math.ceil(Math.sqrt(values.length)));
  const binWidth = (max - min) / binCount || 1;
  const bins = Array.from({ length: binCount }, (_, i) => ({
    range: `${(min + i * binWidth).toFixed(1)}-${(min + (i + 1) * binWidth).toFixed(1)}`,
    count: 0
  }));
  values.forEach(v => {
    const idx = Math.min(Math.floor((v - min) / binWidth), binCount - 1);
    bins[idx].count++;
  });
  const maxCount = Math.max(...bins.map(b => b.count));
  const chartW = 360, chartH = 240;
  const bottom = chartH - 30;
  const barW = (chartW - 60) / binCount - 4;

  return (
    <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ maxWidth: '400px', width: '100%', margin: '0 auto', display: 'block' }}>
      <line x1="30" y1={bottom} x2={chartW - 10} y2={bottom} stroke="#94a3b8" strokeWidth="1" />
      {bins.map((b, i) => {
        const h = maxCount > 0 ? (b.count / maxCount) * (bottom - 20) : 0;
        const x = 40 + i * (barW + 4);
        const y = bottom - h;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={h} fill="#8B5CF6" rx="1" />
            <text x={x + barW / 2} y={bottom + 12} textAnchor="middle" fontSize="7" fill="#64748b">{b.range}</text>
            <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="9" fill="#374151">{b.count}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ─── Bubble Chart ─── */
function BubbleChart({ data }: { data: DataPoint[] }) {
  const maxVal = Math.max(...data.map(d => d.value));
  const chartW = 360, chartH = 260;

  return (
    <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ maxWidth: '400px', width: '100%', margin: '0 auto', display: 'block' }}>
      <line x1="30" y1={chartH - 30} x2={chartW - 10} y2={chartH - 30} stroke="#94a3b8" strokeWidth="1" />
      <line x1="30" y1="20" x2="30" y2={chartH - 30} stroke="#94a3b8" strokeWidth="1" />
      {data.map((d, i) => {
        const r = Math.max(6, (d.value / maxVal) * 25);
        const x = 50 + ((i * 53) % (chartW - 80));
        const y = 40 + ((i * 37) % (chartH - 80));
        const opacity = 0.4 + (d.value / maxVal) * 0.5;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={colourOf(d, i)} opacity={opacity} stroke={colourOf(d, i)} strokeWidth="1" />
            <text x={x} y={y + r + 12} textAnchor="middle" fontSize="9" fill="#64748b">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ─── Area Chart ─── */
function AreaChart({ data }: { data: DataPoint[] }) {
  const maxVal = Math.max(...data.map(d => d.value));
  const chartW = 360, chartH = 240;
  const stepX = data.length > 1 ? (chartW - 60) / (data.length - 1) : 0;
  const pts = data.map((d, i) => ({
    x: 40 + i * stepX,
    y: chartH - 30 - (d.value / maxVal) * (chartH - 50)
  }));
  const areaPath = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ') + ` L${pts[pts.length - 1].x},${chartH - 30} L${pts[0].x},${chartH - 30} Z`;
  const linePath = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');

  return (
    <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ maxWidth: '400px', width: '100%', margin: '0 auto', display: 'block' }}>
      <line x1="30" y1={chartH - 30} x2={chartW - 10} y2={chartH - 30} stroke="#94a3b8" strokeWidth="1" />
      <line x1="30" y1="20" x2="30" y2={chartH - 30} stroke="#94a3b8" strokeWidth="1" />
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#areaGrad)" />
      <path d={linePath} fill="none" stroke="#06B6D4" strokeWidth="2" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3" fill="#06B6D4" />
          <text x={p.x} y={chartH - 16} textAnchor="middle" fontSize="9" fill="#64748b">{data[i].label}</text>
        </g>
      ))}
    </svg>
  );
}

const CHART_COMPONENTS: Record<string, React.FC<{ data: DataPoint[]; lang: string }>> = {
  'pie-chart-maker': PieChart,
  'bar-graph-generator': BarChart,
  'line-chart-creator': LineChart,
  'histogram-generator': HistogramChart,
  'bubble-chart-maker': BubbleChart,
  'area-chart-builder': AreaChart,
};

export default function ChartMaker({ lang, toolSlug }: ChartMakerProps) {
  const [data, setData] = useState<DataPoint[]>([
    { label: 'A', value: 30 },
    { label: 'B', value: 50 },
    { label: 'C', value: 20 },
    { label: 'D', value: 40 },
  ]);
  const [labelInput, setLabelInput] = useState('');
  const [valueInput, setValueInput] = useState('');

  const addPoint = useCallback(() => {
    if (!labelInput.trim() || !valueInput.trim()) return;
    const val = parseFloat(valueInput);
    if (isNaN(val)) return;
    setData(prev => [...prev, { label: labelInput.trim(), value: val }]);
    setLabelInput('');
    setValueInput('');
  }, [labelInput, valueInput]);

  const removePoint = useCallback((idx: number) => {
    setData(prev => prev.filter((_, i) => i !== idx));
  }, []);

  const updatePoint = useCallback((idx: number, field: 'label' | 'value' | 'color', val: string) => {
    setData(prev => prev.map((d, i) => i === idx ? { ...d, [field]: field === 'value' ? (parseFloat(val) || 0) : val } : d));
  }, []);

  const ChartComponent = CHART_COMPONENTS[toolSlug];
  if (!ChartComponent) {
    return <div style={{ padding: 'var(--spacing-md)', color: 'var(--color-error)' }}>Unknown chart type: {toolSlug}</div>;
  }
  const showColour = COLOURED_CHARTS.has(toolSlug);

  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto auto', gap: 'var(--spacing-sm)', alignItems: 'center' }}>
        <input
          type="text"
          placeholder={ _(lang, 'Label (e.g. A, B, C)') }
          value={labelInput}
          onChange={e => setLabelInput(e.target.value)}
          style={{ minWidth: 0, padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}
        />
        <input
          type="number"
          placeholder={ _(lang, 'Value') }
          value={valueInput}
          onChange={e => setValueInput(e.target.value)}
          style={{ minWidth: 0, padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}
        />
        <button onClick={addPoint} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem' }}>
          { _(lang, 'Add') }
        </button>
        <button onClick={() => setData([])} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.875rem' }}>
          { _(lang, 'Clear') }
        </button>
      </div>

      {data.length > 0 && (
        <div style={{ display: 'grid', gap: 'var(--spacing-xs)' }}>
          {data.map((d, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: showColour ? 'auto 1fr 1fr auto' : '1fr 1fr auto', gap: 'var(--spacing-sm)', alignItems: 'center' }}>
              {showColour && (
                <input
                  type="color"
                  aria-label={ _(lang, 'Slice colour') }
                  title={ _(lang, 'Slice colour') }
                  value={d.color || getColor(i)}
                  onChange={e => updatePoint(i, 'color', e.target.value)}
                  style={{ width: '2rem', height: '2rem', padding: 0, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'none', cursor: 'pointer' }}
                />
              )}
              <input
                type="text"
                value={d.label}
                onChange={e => updatePoint(i, 'label', e.target.value)}
                style={{ minWidth: 0, padding: 'var(--spacing-xs) var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}
              />
              <input
                type="number"
                value={d.value}
                onChange={e => updatePoint(i, 'value', e.target.value)}
                style={{ minWidth: 0, padding: 'var(--spacing-xs) var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}
              />
              <button onClick={() => removePoint(i)} style={{ background: 'none', border: 'none', color: 'var(--color-error)', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
            </div>
          ))}
        </div>
      )}

      {data.length > 0 && (
        <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', background: '#fff' }}>
          <ChartComponent data={data} lang={lang} />
        </div>
      )}
    </div>
  );
}
