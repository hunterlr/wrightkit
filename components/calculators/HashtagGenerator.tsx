'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function HashtagGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');

  const hashtags = useMemo(() => {
    if (!text.trim()) return [];
    const keywords = text.trim().split(/[\s,]+/).filter(w => w.length > 2);
    const tagSet = new Set(keywords.map(w => '#' + w.replace(/[^a-zA-Z0-9\u4e00-\u9fff]/g, '')));
    const extras = ['#trending', '#viral', '#love', '#instagood', '#photooftheday', '#fashion', '#beautiful', '#happy', '#cute', '#travel'];
    extras.slice(0, 5).forEach(t => tagSet.add(t));
    return Array.from(tagSet).slice(0, 15);
  }, [text]);

  const copyAll = () => {
    navigator.clipboard?.writeText(hashtags.join(' '));
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Hashtag Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter Keywords or Description')}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={3} placeholder={_(lang, 'e.g. beach vacation summer')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      {hashtags.length > 0 && (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-sm)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{hashtags.length} {_(lang, 'hashtags')}</span>
            <button onClick={copyAll} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', cursor: 'pointer', color: 'var(--color-text)' }}>
              {_(lang, '📋 Copy All')}
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)' }}>
            {hashtags.map(tag => (
              <span key={tag} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-primary-light)', color: 'var(--color-primary)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer' }}>{tag}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}