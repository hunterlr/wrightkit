'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function TextSorter({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');
  const [sortMode, setSortMode] = useState('alpha');

  const sorted = useMemo(() => {
    if (!text.trim()) return '';
    const lines = text.split('\n').filter(Boolean);
    switch (sortMode) {
      case 'alpha': return [...lines].sort((a, b) => a.localeCompare(b)).join('\n');
      case 'reverse': return [...lines].sort((a, b) => b.localeCompare(a)).join('\n');
      case 'length': return [...lines].sort((a, b) => a.length - b.length).join('\n');
      default: return text;
    }
  }, [text, sortMode]);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Text Sorter')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter text (one item per line)')}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={5} placeholder={_(lang, 'Enter one item per line...')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Sort Mode')}</label>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          {[{ value: 'alpha', label:_(lang, 'Alphabetical') }, { value: 'reverse', label:_(lang, 'Reverse') }, { value: 'length', label:_(lang, 'By Length') }].map(m => (
            <button key={m.value} onClick={() => setSortMode(m.value)} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', border: sortMode === m.value ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: sortMode === m.value ? 'var(--color-primary-light)' : 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', cursor: 'pointer' }}>
              {m.label}
            </button>
          ))}
        </div>
      </div>
      {sorted && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{_(lang, 'Sorted Result')}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{sorted.split('\n').length} {_(lang, 'items')}</span>
          </div>
          <div style={{ fontFamily: '"Courier New", monospace', fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--color-text)', whiteSpace: 'pre-wrap' }}>{sorted}</div>
        </div>
      )}
    </div>
  );
}