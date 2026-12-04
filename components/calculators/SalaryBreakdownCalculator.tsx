'use client';
import { useState } from 'react';
import { _,  getCurrencySymbol } from '@/lib/i18n';
import { CopyButton, ResultActions } from '@/components/calculators/ResultActions';

interface Props { lang: string; toolSlug: string; }

export default function SalaryBreakdownCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const currency = getCurrencySymbol(lang);
  const [totalSalary, setTotalSalary] = useState('20000');
  const [basicRatio, setBasicRatio] = useState('60');
  const [positionRatio, setPositionRatio] = useState('15');
  const [performanceRatio, setPerformanceRatio] = useState('15');
  const [allowanceRatio, setAllowanceRatio] = useState('10');
  const [results, setResults] = useState<{
    basic: number;
    position: number;
    performance: number;
    allowance: number;
    total: number;
  } | null>(null);

  // The four ratios are user input, so they can sum to anything. The warning is the whole
  // point of the "total check" row: nothing here renormalises your percentages.
  const ratioSum =
    (parseFloat(basicRatio) || 0) +
    (parseFloat(positionRatio) || 0) +
    (parseFloat(performanceRatio) || 0) +
    (parseFloat(allowanceRatio) || 0);
  const ratiosOff = Math.abs(ratioSum - 100) > 0.01;

  function calculate() {
    const total = parseFloat(totalSalary) || 0;
    const basicR = parseFloat(basicRatio) || 0;
    const positionR = parseFloat(positionRatio) || 0;
    const performanceR = parseFloat(performanceRatio) || 0;
    const allowanceR = parseFloat(allowanceRatio) || 0;

    const basic = total * (basicR / 100);
    const position = total * (positionR / 100);
    const performance = total * (performanceR / 100);
    const allowance = total * (allowanceR / 100);
    const sum = basic + position + performance + allowance;

    setResults({
      basic: Math.round(basic * 100) / 100,
      position: Math.round(position * 100) / 100,
      performance: Math.round(performance * 100) / 100,
      allowance: Math.round(allowance * 100) / 100,
      total: Math.round(sum * 100) / 100,
    });
  }

  const summary = results
    ? [
        `${_(lang, 'Pre-tax Monthly Salary')}: ${currency}${(parseFloat(totalSalary) || 0).toFixed(2)}`,
        `${_(lang, 'Basic Salary')} (${basicRatio}%): ${currency}${results.basic.toFixed(2)}`,
        `${_(lang, 'Position Salary')} (${positionRatio}%): ${currency}${results.position.toFixed(2)}`,
        `${_(lang, 'Performance Salary')} (${performanceRatio}%): ${currency}${results.performance.toFixed(2)}`,
        `${_(lang, 'Allowance')} (${allowanceRatio}%): ${currency}${results.allowance.toFixed(2)}`,
        `${_(lang, 'Total Check')}: ${currency}${results.total.toFixed(2)}`,
      ].join('\n')
    : '';

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: 'var(--spacing-sm) var(--spacing-md)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--color-bg)',
    color: 'var(--color-text)',
    fontSize: '1rem',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: 'var(--spacing-xs)',
    color: 'var(--color-text-secondary)',
    fontSize: '0.875rem',
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Salary Breakdown Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={labelStyle}>{_(lang, 'Pre-tax Monthly Salary')} ({currency})</label>
          <input type="number" value={totalSalary} onChange={e => setTotalSalary(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Basic Salary Ratio')} (%)</label>
          <input type="number" value={basicRatio} onChange={e => setBasicRatio(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Position Salary Ratio')} (%)</label>
          <input type="number" value={positionRatio} onChange={e => setPositionRatio(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Performance Ratio')} (%)</label>
          <input type="number" value={performanceRatio} onChange={e => setPerformanceRatio(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Allowance Ratio')} (%)</label>
          <input type="number" value={allowanceRatio} onChange={e => setAllowanceRatio(e.target.value)} style={inputStyle} />
        </div>
      </div>
      {ratiosOff && (
        <p style={{ margin: 'var(--spacing-sm) 0 0', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          {_(lang, 'Ratios total {pct}% of the salary, so the four parts do not add up to the full amount.').replace('{pct}', String(Math.round(ratioSum * 100) / 100))}
        </p>
      )}
      <button onClick={calculate} style={{ marginTop: 'var(--spacing-md)', width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate Breakdown')}</button>
      {results && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Basic Salary')}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{currency}{results.basic.toFixed(2)} ({basicRatio}%)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Position Salary')}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{currency}{results.position.toFixed(2)} ({positionRatio}%)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Performance Salary')}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{currency}{results.performance.toFixed(2)} ({performanceRatio}%)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Allowance')}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{currency}{results.allowance.toFixed(2)} ({allowanceRatio}%)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)', borderTop: '2px solid var(--color-border)', marginTop: 'var(--spacing-xs)' }}>
              <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{_(lang, 'Total Check')}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-success)' }}>{currency}{results.total.toFixed(2)}</span>
            </div>
          </div>
          <ResultActions>
            <CopyButton lang={lang} text={summary} />
          </ResultActions>
        </div>
      )}
    </div>
  );
}
