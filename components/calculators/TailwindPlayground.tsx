'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function TailwindPlayground({ lang, toolSlug: _toolSlug }: Props) {
  const [classes, setClasses] = useState('bg-blue-500 text-white p-4 rounded-lg font-bold text-center');

  const commonClasses = [
    'bg-blue-500', 'bg-red-500', 'bg-green-500', 'bg-purple-500',
    'text-white', 'text-black', 'font-bold', 'font-light',
    'p-2', 'p-4', 'p-8', 'rounded', 'rounded-lg', 'rounded-full',
    'text-center', 'text-left', 'shadow-lg', 'border',
  ];

  const toggleClass = (cls: string) => {
    const current = classes.split(' ').filter(Boolean);
    if (current.includes(cls)) {
      setClasses(current.filter(c => c !== cls).join(' '));
    } else {
      setClasses([...current, cls].join(' '));
    }
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Tailwind Playground')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'CSS Classes')}</label>
        <input type="text" value={classes} onChange={e => setClasses(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.85rem', fontFamily: '"Courier New", monospace' }} />
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Quick Add:')}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)' }}>
          {commonClasses.map(cls => (
            <button key={cls} onClick={() => toggleClass(cls)} style={{ padding: '2px 8px', fontSize: '0.7rem', border: classes.split(' ').includes(cls) ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: classes.split(' ').includes(cls) ? 'var(--color-primary-light)' : 'var(--color-bg)', color: 'var(--color-text)', cursor: 'pointer', fontFamily: '"Courier New", monospace' }}>
              {cls}
            </button>
          ))}
        </div>
      </div>
      <div style={{ padding: 'var(--spacing-lg)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'Preview:')}</div>
        <div className={classes} style={{ transition: 'all 0.3s' }}>
          {_(lang, 'Hello Tailwind!')}
        </div>
      </div>
    </div>
  );
}