'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function WordCounter({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');

  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, '').length;
  const tokens = text.trim() ? text.trim().split(/[\s.,!?;:()\[\]{}"'"\/\\\-–—]+/).filter(w => w.length > 0) : [];
  const latinWords = tokens.filter(w => /[a-zA-Z]/.test(w)).length;
  const cjkChars = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af]/g) || []).length;
  const words = latinWords + cjkChars;
  const lines = text ? text.split('\n').length : 0;
  const sentences = text ? text.split(/[.!?]+|[\u3002\uff01\uff1f]+/).filter(s => s.trim()).length : 0;
  const paragraphs = text.trim() ? text.trim().split(/\n\s*\n+/).filter(p => p.trim()).length : 0;
  const avgWordsPerSentence = sentences > 0 ? Math.round((words / sentences) * 10) / 10 : 0;
  const readingTime = Math.ceil(words / 200);
  const speakingTime = Math.ceil(words / 150);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Word Counter')}</h3>
      <textarea value={text} onChange={e => setText(e.target.value)}
        placeholder={_(lang, 'Type or paste your text here...')}
        rows={8}
        style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', resize: 'vertical', fontFamily: 'inherit' }}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-lg)' }}>
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '90px' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{words}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Words')}</div>
        </div>
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '90px' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{chars}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Chars (w/ spaces)')}</div>
        </div>
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '90px' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{charsNoSpace}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Chars (no spaces)')}</div>
        </div>
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '90px' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{sentences}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Sentences')}</div>
        </div>
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '90px' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{paragraphs}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Paragraphs')}</div>
        </div>
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '90px' }}>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text)' }}>{avgWordsPerSentence}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Avg. words/sentence')}</div>
        </div>
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '90px' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{lines}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Lines')}</div>
        </div>
        <div style={{ textAlign: 'center', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '90px' }}>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text)' }}>~{readingTime} {_(lang, 'min')}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Reading Time')}</div>
        </div>
      </div>
    </div>
  );
}
