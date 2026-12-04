'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function PalindromeChecker({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');

  const result = useMemo(() => {
    if (!text.trim()) return null;
    const clean = text.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
    const reversed = clean.split('').reverse().join('');
    return { clean, reversed, isPalindrome: clean === reversed && clean.length > 0 };
  }, [text]);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Palindrome Checker')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter Text')}</label>
        <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder={_(lang, 'e.g. racecar or A man a plan')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', fontFamily: 'inherit' }} />
      </div>
      {result && result.clean && (
        <div style={{ padding: 'var(--spacing-lg)', background: result.isPalindrome ? '#dcfce7' : '#fef2f2', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-sm)' }}>{result.isPalindrome ? '✅' : '❌'}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: result.isPalindrome ? '#166534' : '#dc2626', marginBottom: 'var(--spacing-sm)' }}>
            {result.isPalindrome ? (_(lang, 'Is a Palindrome!')) : (_(lang, 'Not a Palindrome'))}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            {_(lang, 'Forward: ')}<span style={{ fontFamily: '"Courier New", monospace' }}>{result.clean}</span>
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: 'var(--spacing-xs)' }}>
            {_(lang, 'Reverse: ')}<span style={{ fontFamily: '"Courier New", monospace' }}>{result.reversed}</span>
          </div>
        </div>
      )}
    </div>
  );
}