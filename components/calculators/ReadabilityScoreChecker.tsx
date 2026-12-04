'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function ReadabilityScoreChecker({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');
  
  const getWordCount = (s: string) => s.trim() ? s.trim().split(/\s+/).length : 0;
  const getSentenceCount = (s: string) => s.trim() ? s.split(/[.!?]+/).filter(Boolean).length || 1 : 0;
  const getSyllableCount = (s: string) => {
    const words = s.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return words.reduce((total, word) => {
      return total + Math.max(1, word.replace(/[^a-z]/g, '').replace(/[^aeiouy]+/g, ' ').trim().split(/\s+/).filter(Boolean).length);
    }, 0);
  };
  
  const wordCount = getWordCount(text);
  const sentenceCount = getSentenceCount(text);
  const syllableCount = getSyllableCount(text);
  const fleschKincaid = wordCount > 0 && sentenceCount > 0
    ? Math.max(0, Math.min(18, Number((206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllableCount / wordCount)).toFixed(1))))
    : 0;
  const gradeLevel = fleschKincaid >= 90 ? (_(lang, 'Very Easy')) : fleschKincaid >= 70 ? (_(lang, 'Easy')) : fleschKincaid >= 50 ? (_(lang, 'Medium')) : fleschKincaid >= 30 ? (_(lang, 'Difficult')) : (_(lang, 'Very Difficult'));
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));
  
  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Readability Score Checker')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter Text')}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={6} placeholder={_(lang, 'Paste your text to check readability...')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      {text.trim() && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{wordCount}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{_(lang, 'Words')}</div>
          </div>
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{sentenceCount}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{_(lang, 'Sentences')}</div>
          </div>
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{syllableCount}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{_(lang, 'Syllables')}</div>
          </div>
        </div>
      )}
      {text.trim() && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-sm)' }}>
            <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{_(lang, 'Flesch Reading Ease')}</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>{fleschKincaid}</span>
          </div>
          <div style={{ height: '6px', background: 'var(--color-border)', borderRadius: '3px', marginBottom: 'var(--spacing-sm)' }}>
            <div style={{ height: '100%', width: `${Math.min(100, (Number(fleschKincaid) / 100) * 100)}%`, background: 'var(--color-primary)', borderRadius: '3px', transition: 'width 0.3s' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
            <span>{`Level: ${gradeLevel}`}</span>
            <span>{`Reading time: ${readingTime} min`}</span>
          </div>
        </div>
      )}
    </div>
  );
}
