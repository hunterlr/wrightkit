'use client';
import { useState } from 'react';
import { getCurrencySymbol } from '@/lib/i18n';
import { _ } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }
interface ExpenseItem { labelZh: string; labelEn: string; value: number; }
interface BudgetResult {
  items: ExpenseItem[];
  totalExpense: number;
  remaining: number;
  savingsAmount: number;
}

export default function MonthlyBudgetPlanner({ lang, toolSlug: _t }: Props) {
  const [income, setIncome] = useState('10000');
  const [rent, setRent] = useState('3000');
  const [utilities, setUtilities] = useState('500');
  const [food, setFood] = useState('2000');
  const [transport, setTransport] = useState('500');
  const [entertainment, setEntertainment] = useState('800');
  const [savingsRate, setSavingsRate] = useState('10');
  const [result, setResult] = useState<BudgetResult | null>(null);

  function calculate() {
    const inc = parseFloat(income);
    const sRate = parseFloat(savingsRate);
    if (!inc || sRate < 0) return;
    const savings = inc * (sRate / 100);
    const r = parseFloat(rent) || 0;
    const u = parseFloat(utilities) || 0;
    const f = parseFloat(food) || 0;
    const t = parseFloat(transport) || 0;
    const e = parseFloat(entertainment) || 0;
    const totalExpense = r + u + f + t + e;
    const remaining = inc - totalExpense - savings;
    setResult({
      items: [
        { labelZh: '房租', labelEn: 'Rent', value: r },
        { labelZh: '水电', labelEn: 'Utilities', value: u },
        { labelZh: '餐饮', labelEn: 'Food', value: f },
        { labelZh: '交通', labelEn: 'Transport', value: t },
        { labelZh: '娱乐', labelEn: 'Entertainment', value: e },
        { labelZh: '储蓄', labelEn: 'Savings', value: savings },
      ],
      totalExpense,
      remaining,
      savingsAmount: savings,
    });
  }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const cur = getCurrencySymbol(lang);
  const inStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const btnStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 };
  const lblStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' };

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Monthly Budget Planner')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={lblStyle}>{_(lang, 'Monthly Income')} ({cur})</label>
          <input type="number" value={income} onChange={e => setIncome(e.target.value)} style={inStyle} />
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Rent')} ({cur})</label>
          <input type="number" value={rent} onChange={e => setRent(e.target.value)} style={inStyle} />
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Utilities')} ({cur})</label>
          <input type="number" value={utilities} onChange={e => setUtilities(e.target.value)} style={inStyle} />
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Food')} ({cur})</label>
          <input type="number" value={food} onChange={e => setFood(e.target.value)} style={inStyle} />
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Transport')} ({cur})</label>
          <input type="number" value={transport} onChange={e => setTransport(e.target.value)} style={inStyle} />
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Entertainment')} ({cur})</label>
          <input type="number" value={entertainment} onChange={e => setEntertainment(e.target.value)} style={inStyle} />
        </div>
        <div>
          <label style={lblStyle}>{_(lang, 'Savings Rate')} (%)</label>
          <input type="number" value={savingsRate} onChange={e => setSavingsRate(e.target.value)} step="0.1" style={inStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <button onClick={calculate} style={btnStyle}>{_(lang, 'Calculate')}</button>
        </div>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 'var(--spacing-md)', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: 'var(--color-primary-light)' }}>
                <th style={{ padding: 'var(--spacing-sm)', textAlign: 'left', border: '1px solid var(--color-border)' }}>{_(lang, 'Category')}</th>
                <th style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>{_(lang, 'Amount')} ({cur})</th>
                <th style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>{_(lang, 'Share')}</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((item, i) => (
                <tr key={i}>
                  <td style={{ padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)' }}>
                    <span style={{ display: 'inline-block', width: '0.75rem', height: '0.75rem', borderRadius: '2px', background: colors[i], marginRight: 'var(--spacing-xs)' }} />
                    {_(lang, item.labelEn)}
                  </td>
                  <td style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>{fmt(item.value)}</td>
                  <td style={{ padding: 'var(--spacing-sm)', textAlign: 'right', border: '1px solid var(--color-border)' }}>
                    {income ? ((item.value / parseFloat(income)) * 100).toFixed(1) : '0'}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Bar chart visualization */}
          <div style={{ display: 'flex', height: '2rem', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: 'var(--spacing-md)' }}>
            {result.items.map((item, i) => {
              const pct = income ? (item.value / parseFloat(income)) * 100 : 0;
              return pct > 0 ? (
                <div key={i} style={{ width: pct + '%', background: colors[i], minWidth: pct > 2 ? undefined : '2px' }} title={`${_(lang, item.labelEn)}: ${pct.toFixed(1)}%`} />
              ) : null;
            })}
          </div>
          {/* Summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--spacing-md)', textAlign: 'center' }}>
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{fmt(result.totalExpense)}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Expense')}</div>
            </div>
            <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{fmt(result.savingsAmount)}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Savings Amount')}</div>
            </div>
            <div style={{ padding: 'var(--spacing-md)', background: remainingBg(result.remaining), borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: remainingColor(result.remaining) }}>{fmt(result.remaining)}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{remainingLabel(result.remaining, lang)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function remainingBg(n: number): string {
  if (n >= 0) return '#d1fae5';
  return '#fee2e2';
}
function remainingColor(n: number): string {
  if (n >= 0) return '#065f46';
  return '#991b1b';
}
function remainingLabel(n: number, lang: string): string {
  if (n >= 0) return _(lang, 'Surplus');
  return _(lang, 'Deficit');
}