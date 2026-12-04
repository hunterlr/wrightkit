'use client';
import { useState } from 'react';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }
interface SwpRow { month: number; interest: number; withdrawal: number; balance: number; }
interface SwpResult { rows: SwpRow[]; totalWithdraw: number; totalInterest: number; }

export default function SWPCalculator({ lang, toolSlug: _t }: Props) {
  const [initial, setInitial] = useState('100000');
  const [rate, setRate] = useState('8');
  const [monthlyWithdraw, setMonthlyWithdraw] = useState('2000');
  const [years, setYears] = useState('10');
  const [result, setResult] = useState<SwpResult | null>(null);

  function calculate() {
    const bal0 = parseFloat(initial);
    const r = parseFloat(rate) / 100;
    const w = parseFloat(monthlyWithdraw);
    const m = parseFloat(years) * 12;
    if (!bal0 || r < 0 || !w || !m) return;
    const rows: SwpRow[] = [];
    let balance = bal0;
    let totalInterest = 0;
    let totalWithdraw = 0;
    for (let i = 1; i <= m; i++) {
      const interest = balance * (r / 12);
      const available = balance + interest;
      const actualWithdraw = Math.min(w, available);
      balance = available - actualWithdraw;
      totalInterest += interest;
      totalWithdraw += actualWithdraw;
      rows.push({ month: i, interest, withdrawal: actualWithdraw, balance: Math.max(balance, 0) });
      if (balance <= 0) {
        break;
      }
    }
    setResult({ rows, totalWithdraw, totalInterest });
  }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const cur = getCurrencySymbol(lang);
  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'SWP Calculator (Systematic Withdrawal Plan)') }</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Initial Investment') } ({cur})</label>
          <input type="number" value={initial} onChange={e => setInitial(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Annual Rate') } (%)</label>
          <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Monthly Withdrawal') } ({cur})</label>
          <input type="number" value={monthlyWithdraw} onChange={e => setMonthlyWithdraw(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Investment Years') }</label>
          <input type="number" value={years} onChange={e => setYears(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Calculate') }</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)' }}>
          <div style={{ marginBottom: 'var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', maxHeight: '400px', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead style={{ position: 'sticky', top: 0 }}>
                <tr style={{ background: 'var(--color-primary-light)' }}>
                  <th style={{ padding: 'var(--spacing-sm)', textAlign: 'left', border: '1px solid var(--color-border)' }}>{ _(lang, 'Month') }</th>
                  <th style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>{ _(lang, 'Interest') }</th>
                  <th style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>{ _(lang, 'Withdrawal') }</th>
                  <th style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>{ _(lang, 'Balance') }</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map(row => (
                  <tr key={row.month} style={{ background: row.balance === 0 ? 'var(--color-danger-light, #fee2e2)' : undefined }}>
                    <td style={{ padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)' }}>{row.month}</td>
                    <td style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>{fmt(row.interest)}</td>
                    <td style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>{fmt(row.withdrawal)}</td>
                    <td style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>{fmt(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--spacing-md)', textAlign: 'center' }}>
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{fmt(result.totalWithdraw)}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Total Withdrawal') }</div>
            </div>
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{fmt(result.totalInterest)}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Total Interest') }</div>
            </div>
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(parseFloat(initial))}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Initial Investment') }</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
