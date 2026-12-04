'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function LinkedInPostFormatter({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');
  const maxLength = 3000;
  const charCount = text.length;
  const remaining = maxLength - charCount;

  const formatPost = () => {
    let formatted = text.trim();
    formatted = formatted.replace(/\n{3,}/g, '\n\n');
    return formatted;
  };

  const addEmoji = (emoji: string) => {
    setText(prev => prev + emoji);
  };

  const emojis = ['💡', '🚀', '📊', '💼', '🎯', '⭐', '✅', '🔥', '👏', '💭'];

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'LinkedIn Post Formatter')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Post Content')}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={6} placeholder={_(lang, 'Write your LinkedIn post here...')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', resize: 'vertical', fontFamily: 'inherit' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--spacing-xs)', fontSize: '0.75rem', color: remaining < 0 ? '#ef4444' : 'var(--color-text-muted)' }}>
          <span>{`Characters: ${charCount}`}</span>
          <span>{remaining < 0 ? (_(lang, 'Over limit!')) : (`Remaining: ${remaining}`)}</span>
        </div>
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Quick Emoji')}</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)' }}>
          {emojis.map(em => (
            <button key={em} onClick={() => addEmoji(em)} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', fontSize: '1.2rem', cursor: 'pointer' }}>{em}</button>
          ))}
        </div>
      </div>
      {text && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>Preview:</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--color-text)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{formatPost()}</div>
        </div>
      )}
    </div>
  );
}
