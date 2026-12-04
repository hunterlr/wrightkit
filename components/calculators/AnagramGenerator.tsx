'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function AnagramGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [word, setWord] = useState('');

  const anagrams = useMemo(() => {
    if (!word.trim() || word.length > 8) return [];
    const letters = word.toLowerCase().trim().split('');
    const results = new Set<string>();
    const permute = (arr: string[], prefix: string) => {
      if (prefix.length > 2 && prefix.length === letters.length) { results.add(prefix); return; }
      for (let i = 0; i < arr.length; i++) {
        if (arr.length === 0) return;
        const remaining = [...arr.slice(0, i), ...arr.slice(i + 1)];
        permute(remaining, prefix + arr[i]);
      }
    };
    permute(letters, '');
    const original = word.toLowerCase().trim();
    return Array.from(results).filter(r => r !== original).slice(0, 20);
  }, [word]);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Anagram Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter Word')}</label>
        <input type="text" value={word} onChange={e => setWord(e.target.value.replace(/[^a-zA-Z]/g, ''))} maxLength={8} placeholder={_(lang, 'Enter a word (max 8 letters)')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', fontFamily: 'inherit' }} />
        <div style={{ marginTop: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
          {_(lang, 'English letters only')}
        </div>
      </div>
      {word.length > 0 && word.length <= 8 && (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--spacing-sm)', color: 'var(--color-text)' }}>
            {`Anagrams (${anagrams.length} results)`}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)' }}>
            {anagrams.length > 0 ? anagrams.map((a, i) => (
              <span key={i} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontFamily: '"Courier New", monospace', textTransform: 'uppercase', letterSpacing: '2px' }}>{a.toUpperCase()}</span>
            )) : (
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{_(lang, 'Generating...')}</span>
            )}
          </div>
        </div>
      )}
      {word.length > 8 && (
        <div style={{ padding: 'var(--spacing-sm)', background: '#fef3c7', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: '#92400e' }}>
          {_(lang, 'Word too long. Max 8 letters for performance.')}
        </div>
      )}
    </div>
  );
}