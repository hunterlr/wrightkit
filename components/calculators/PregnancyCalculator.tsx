'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function PregnancyCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [lmp, setLmp] = useState('');
  const [cycle, setCycle] = useState('28');
  const [result, setResult] = useState<{ edd: string; trimester: string; week: number; day: number; remaining: number } | null>(null);

  function calc() {
    if (!lmp) { setResult(null); return; }
    const lmpDate = new Date(lmp);
    if (isNaN(lmpDate.getTime())) { setResult(null); return; }
    const cyc = parseInt(cycle) || 28;
    const adj = cyc - 28;
    const edd = new Date(lmpDate);
    edd.setDate(edd.getDate() + 280 + adj);

    const now = new Date();
    const diff = now.getTime() - lmpDate.getTime();
    const daysPreg = Math.floor(diff / (1000 * 60 * 60 * 24));
    const week = Math.min(40, Math.max(0, Math.floor(daysPreg / 7)));
    const day = daysPreg % 7;
    const remaining = Math.max(0, 280 - daysPreg);

    let trimester = '';
    if (week <= 0) trimester = _(lang, 'Not pregnant');
    else if (week <= 12) trimester = _(lang, 'First Trimester (Weeks 1-12)');
    else if (week <= 26) trimester = _(lang, 'Second Trimester (Weeks 13-26)');
    else trimester = _(lang, 'Third Trimester (Weeks 27-40)');

    const eddStr = edd.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    setResult({ edd: eddStr, trimester, week: Math.min(40, week), day, remaining });
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Pregnancy Due Date Calculator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Last Menstrual Period (LMP)')}</label>
          <input type="date" value={lmp} onChange={e => setLmp(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} /></div>
        <div><label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Cycle Length (Days)')}</label>
          <input type="number" value={cycle} onChange={e => setCycle(e.target.value)} min="21" max="35" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} /></div>
      </div>
      <div style={{ marginTop: 'var(--spacing-md)', textAlign: 'center' }}>
        <button onClick={calc} style={{ padding: 'var(--spacing-sm) var(--spacing-xl)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate Due Date')}</button>
      </div>
      {result && (
        <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-md)' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Estimated Due Date')}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{result.edd}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
            <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>{_(lang, '')}{result.week}{_(lang, '')}{result.day}{_(lang, '')}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Current Week')}</div></div>
            <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{result.trimester.split('（')[0]}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Trimester')}</div></div>
            <div><div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text)' }}>{result.remaining} {_(lang, 'days')}</div><div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Days Left')}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
