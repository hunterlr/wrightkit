'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

interface ReadabilityResult {
  charCount: number;
  charCountNoSpaces: number;
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  avgWordLength: number;
  avgSentenceLength: number;
  readingTime: number;
  speakingTime: number;
  fleschKincaid: number;
  fleschEase: number;
  gradeLevel: string;
  readabilityLabel: string;
  readabilityColor: string;
  longestSentence: string;
  shortestSentence: string;
  wordFrequency: { word: string; count: number }[];
}

function analyzeReadability(text: string, isZh: boolean): ReadabilityResult {
  const charCount = text.length;
  const charCountNoSpaces = text.replace(/\s/g, '').length;
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim());
  const paragraphCount = paragraphs.length || 1;

  let wordCount: number, sentenceCount: number, words: string[], sentences: string[];

  if (isZh) {
    words = text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || [];
    wordCount = words.length;
    sentences = text.split(/[。！？；\n]+/).filter(s => s.trim());
    sentenceCount = sentences.length || 1;
  } else {
    words = text.match(/[a-zA-Z]+/g) || [];
    wordCount = words.length;
    sentences = text.split(/[.!?]+/).filter(s => s.trim());
    sentenceCount = sentences.length || 1;
  }

  const avgWordLength = wordCount > 0 ? charCountNoSpaces / wordCount : 0;
  const avgSentenceLength = wordCount > 0 ? wordCount / sentenceCount : 0;
  const readingTime = Math.max(1, Math.round(wordCount / 200));
  const speakingTime = Math.max(1, Math.round(wordCount / 130));

  // Flesch-Kincaid (English only approximation)
  const syllableCount = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const fleschEase = wordCount > 0 && sentenceCount > 0
    ? Math.max(0, Math.min(100, 206.835 - 1.015 * avgSentenceLength - 84.6 * (syllableCount / wordCount)))
    : 0;
  const fleschKincaid = wordCount > 0 && sentenceCount > 0
    ? 0.39 * avgSentenceLength + 11.8 * (syllableCount / wordCount) - 15.59
    : 0;

  let gradeLevel: string, readabilityLabel: string, readabilityColor: string;
  if (isZh) {
    if (avgSentenceLength <= 8) { gradeLevel = 'Easy'; readabilityLabel = 'Easy to read'; readabilityColor = '#22c55e'; }
    else if (avgSentenceLength <= 15) { gradeLevel = 'Medium'; readabilityLabel = 'Moderate'; readabilityColor = '#f59e0b'; }
    else { gradeLevel = 'Hard'; readabilityLabel = 'Difficult'; readabilityColor = '#ef4444'; }
  } else {
    if (fleschEase >= 80) { gradeLevel = '5th Grade'; readabilityLabel = 'Very Easy'; readabilityColor = '#22c55e'; }
    else if (fleschEase >= 60) { gradeLevel = '8th Grade'; readabilityLabel = 'Easy'; readabilityColor = '#22c55e'; }
    else if (fleschEase >= 40) { gradeLevel = '12th Grade'; readabilityLabel = 'Moderate'; readabilityColor = '#f59e0b'; }
    else if (fleschEase >= 20) { gradeLevel = 'College'; readabilityLabel = 'Difficult'; readabilityColor = '#f97316'; }
    else { gradeLevel = 'Graduate'; readabilityLabel = 'Very Difficult'; readabilityColor = '#ef4444'; }
  }

  const sortedSentences = [...sentences].sort((a, b) => b.length - a.length);
  const longestSentence = sortedSentences[0] || '';
  const shortestSentence = sortedSentences[sortedSentences.length - 1] || '';

  // Word frequency
  const freq: Record<string, number> = {};
  const lowerWords = words.map(w => w.toLowerCase());
  lowerWords.forEach(w => { if (w.length > 2) freq[w] = (freq[w] || 0) + 1; });
  const wordFrequency = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({ word, count }));

  return {
    charCount, charCountNoSpaces, wordCount, sentenceCount, paragraphCount,
    avgWordLength, avgSentenceLength, readingTime, speakingTime,
    fleschKincaid, fleschEase, gradeLevel, readabilityLabel, readabilityColor,
    longestSentence, shortestSentence, wordFrequency
  };
}

function countSyllables(word: string): number {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

export default function EssayCounterReadabilityAnalyzer({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');
  const result = useMemo(() => {
    if (!text.trim()) return null;
    return analyzeReadability(text, lang === 'zh');
  }, [text, lang]);

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Essay Counter + Readability Analyzer') }</h3>
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <textarea value={text} onChange={e=>setText(e.target.value)} rows={8} placeholder={ _(lang, 'Paste your essay or text...') } style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem',resize:'vertical' }} />
        </div>
        {result && (
          <div style={{ display:'grid',gap:'var(--spacing-md)' }}>
            {/* Stats Grid */}
            <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(120px, 1fr))',gap:'var(--spacing-sm)' }}>
              {[
                { label: _(lang, 'Characters') , value: result.charCount },
                { label: _(lang, 'No Spaces') , value: result.charCountNoSpaces },
                { label: _(lang, 'Words') , value: result.wordCount },
                { label: _(lang, 'Sentences') , value: result.sentenceCount },
                { label: _(lang, 'Paragraphs') , value: result.paragraphCount },
                { label: _(lang, 'Read Time') , value: result.readingTime + ( _(lang, 'm') ) },
              ].map((stat, i) => (
                <div key={i} style={{ padding:'var(--spacing-sm)',background:'var(--color-bg)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',textAlign:'center' }}>
                  <div style={{ fontSize:'1.25rem',fontWeight:700,color:'var(--color-primary)' }}>{stat.value}</div>
                  <div style={{ fontSize:'0.7rem',color:'var(--color-text-muted)' }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Readability */}
            <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
              <div style={{ display:'flex',alignItems:'center',gap:'var(--spacing-md)',marginBottom:'var(--spacing-sm)' }}>
                <div style={{ width:'56px',height:'56px',borderRadius:'50%',background:result.readabilityColor + '22',border:'3px solid ' + result.readabilityColor,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.1rem',fontWeight:700,color:result.readabilityColor }}>
                  {Math.round(result.fleschEase)}
                </div>
                <div>
                  <div style={{ fontSize:'1.1rem',fontWeight:700,color:result.readabilityColor }}>{result.readabilityLabel}</div>
                  <div style={{ fontSize:'0.75rem',color:'var(--color-text-muted)' }}>{ _(lang, 'Grade Level') }: {result.gradeLevel}</div>
                </div>
              </div>
              {lang !== 'zh' && (
                <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--spacing-sm)',fontSize:'0.8rem' }}>
                  <div>Flesch Reading Ease: <strong>{result.fleschEase.toFixed(1)}</strong></div>
                  <div>Flesch-Kincaid Grade: <strong>{result.fleschKincaid.toFixed(1)}</strong></div>
                  <div>{ _(lang, 'Avg Word Length') }: <strong>{result.avgWordLength.toFixed(1)}</strong></div>
                  <div>{ _(lang, 'Avg Sentence') }: <strong>{result.avgSentenceLength.toFixed(1)}</strong> { _(lang, 'words') }</div>
                </div>
              )}
            </div>

            {/* Word Frequency */}
            {result.wordFrequency.length > 0 && (
              <div>
                <div style={{ fontSize:'0.875rem',fontWeight:600,marginBottom:'var(--spacing-xs)' }}>{ _(lang, 'Top Words') }</div>
                <div style={{ display:'flex',flexWrap:'wrap',gap:'var(--spacing-xs)' }}>
                  {result.wordFrequency.map((wf, i) => (
                    <span key={i} style={{ padding:'2px 8px',background:'var(--color-primary-light)',borderRadius:'var(--radius-sm)',fontSize:'0.8rem',color:'var(--color-text)' }}>
                      {wf.word} <strong style={{ color:'var(--color-primary)' }}>×{wf.count}</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
