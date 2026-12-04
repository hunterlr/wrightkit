'use client';
import { _ } from '@/lib/i18n';
import { useState, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
}

function cosineSimilarity(a: string, b: string): { score: number; commonWords: Set<string> } {
  const tokensA = tokenize(a);
  const tokensB = tokenize(b);
  if (tokensA.length === 0 || tokensB.length === 0) return { score: 0, commonWords: new Set() };

  const freqA: Record<string, number> = {};
  const freqB: Record<string, number> = {};
  tokensA.forEach(t => { freqA[t] = (freqA[t] || 0) + 1; });
  tokensB.forEach(t => { freqB[t] = (freqB[t] || 0) + 1; });

  const allKeys = new Set([...Object.keys(freqA), ...Object.keys(freqB)]);
  let dot = 0, magA = 0, magB = 0;
  const commonWords = new Set<string>();

  allKeys.forEach(k => {
    const va = freqA[k] || 0;
    const vb = freqB[k] || 0;
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
    if (freqA[k] && freqB[k]) commonWords.add(k);
  });

  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  const score = denom === 0 ? 0 : dot / denom;
  return { score: Math.round(score * 100), commonWords };
}

export default function PlagiarismChecker({ lang, toolSlug: _t }: Props) {
  const [sourceText, setSourceText] = useState('');
  const [checkText, setCheckText] = useState('');
  const [result, setResult] = useState<{ score: number; commonWords: Set<string> } | null>(null);

  const runCheck = useCallback(() => {
    setResult(cosineSimilarity(sourceText, checkText));
  }, [sourceText, checkText]);

  const highlightText = (text: string, common: Set<string>) => {
    if (common.size === 0) return text;
    const words = text.split(/(\s+)/);
    return words.map((w, i) => {
      if (common.has(w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''))) {
        return <mark key={i} style={{ background: '#fef08a', borderRadius: '2px', padding: '0 2px' }}>{w}</mark>;
      }
      return w;
    });
  };

  const textareaStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', minHeight: '150px', resize: 'vertical', fontFamily: 'inherit' };
  const btnStyle = { width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 };
  const labelStyle = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' };

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Plagiarism Checker / Text Similarity')}</h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={labelStyle}>{_(lang, 'Original Text')}</label>
          <textarea value={sourceText} onChange={e => setSourceText(e.target.value)} placeholder={_(lang, 'Paste original text...')} style={textareaStyle} />
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Text to Check')}</label>
          <textarea value={checkText} onChange={e => setCheckText(e.target.value)} placeholder={_(lang, 'Paste text to check...')} style={textareaStyle} />
        </div>
      </div>

      <button onClick={runCheck} style={btnStyle}>{_(lang, 'Check Similarity')}</button>

      {result !== null && (
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <div style={{ padding: 'var(--spacing-md)', borderRadius: 'var(--radius-sm)', background: result.score > 70 ? '#fef2f2' : result.score > 40 ? '#fffbeb' : '#f0fdf4', border: '1px solid var(--color-border)', marginBottom: 'var(--spacing-md)' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: result.score > 70 ? '#dc2626' : result.score > 40 ? '#d97706' : '#16a34a' }}>
              {result.score}%
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              {result.score > 70
                ? (_(lang, 'High similarity — the two texts share much of their vocabulary'))
                : result.score > 40
                  ? (_(lang, 'Medium similarity — some shared content'))
                  : (_(lang, 'Low similarity — content is largely independent'))}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>
              {_(lang, 'Common words')}: {result.commonWords.size} {_(lang, '')}
            </div>
          </div>

          {result.commonWords.size > 0 && (
            <div style={{ padding: 'var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-sm)' }}>
                {_(lang, '📝 Highlighted common words in checked text')}:
              </div>
              <div style={{ lineHeight: '1.8', fontSize: '0.95rem' }}>
                {highlightText(checkText, result.commonWords)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
