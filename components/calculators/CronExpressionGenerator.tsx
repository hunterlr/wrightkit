'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function CronExpressionGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [minute, setMinute] = useState('*');
  const [hour, setHour] = useState('*');
  const [dayOfMonth, setDayOfMonth] = useState('*');
  const [month, setMonth] = useState('*');
  const [dayOfWeek, setDayOfWeek] = useState('*');

  const cronExpr = `${minute} ${hour} ${dayOfMonth} ${month} ${dayOfWeek}`;

  const description = useMemo(() => {
    const parts = [];
    if (minute === '*' && hour === '*' && dayOfMonth === '*' && month === '*' && dayOfWeek === '*') {
      return _(lang, 'Every minute');
    }
    if (minute !== '*') parts.push(`at minute ${minute}`);
    if (hour !== '*') parts.push(`at hour ${hour}`);
    if (dayOfMonth !== '*') parts.push(`on day ${dayOfMonth}`);
    if (month !== '*') parts.push(`in month ${month}`);
    if (dayOfWeek !== '*') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      parts.push(`on ${days[parseInt(dayOfWeek)] || dayOfWeek}`);
    }
    return (_(lang, 'Runs: ')) + parts.join(', ');
  }, [minute, hour, dayOfMonth, month, dayOfWeek, lang]);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Cron Expression Generator')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>{_(lang, 'Min')}</label>
          <select value={minute} onChange={e => setMinute(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            <option value="*">*</option>
            {Array.from({ length: 60 }, (_, i) => i).map(n => <option key={n} value={String(n)}>{n}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>{_(lang, 'Hour')}</label>
          <select value={hour} onChange={e => setHour(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            <option value="*">*</option>
            {Array.from({ length: 24 }, (_, i) => i).map(n => <option key={n} value={String(n)}>{n}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>{_(lang, 'Day')}</label>
          <select value={dayOfMonth} onChange={e => setDayOfMonth(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            <option value="*">*</option>
            {Array.from({ length: 31 }, (_, i) => i + 1).map(n => <option key={n} value={String(n)}>{n}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>{_(lang, 'Month')}</label>
          <select value={month} onChange={e => setMonth(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            <option value="*">*</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={String(n)}>{n}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)', textAlign: 'center' }}>{_(lang, 'Week')}</label>
          <select value={dayOfWeek} onChange={e => setDayOfWeek(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-xs)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }}>
            <option value="*">*</option>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => <option key={d} value={String(i)}>{d}</option>)}
          </select>
        </div>
      </div>
      <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ fontFamily: '"Courier New", monospace', fontSize: '1rem', color: 'var(--color-primary)', fontWeight: 600, marginBottom: 'var(--spacing-xs)' }}>{cronExpr}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{description}</div>
      </div>
    </div>
  );
}