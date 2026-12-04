'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const TRANSITIONS = /\b(furthermore|moreover|additionally|consequently|nevertheless|in conclusion|to summarize|in summary|it is (important|worth|noted|essential)|delve|tapestry|landscape|leverage|utilize)\b/gi;
const INFORMAL = /!|\?|\.\.\.|…|\b(don't|can't|won't|it's|I'm|you're|we're|they're|isn't|aren't|gonna|kinda|stuff)\b/gi;

interface Analysis {
  score: number;
  signals: { label: string; detail: string; points: number }[];
  flagged: string[];
}

function analyzeText(text: string, lang: string): Analysis {
  const words = text.toLowerCase().match(/[\p{L}\p{N}']+/gu) || [];
  const sentences = text.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 3);
  const lengths = sentences.map(s => s.split(/\s+/).length);
  const mean = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
  const variance = lengths.length ? lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / lengths.length : 0;
  const cv = mean > 0 ? Math.sqrt(variance) / mean : 0;
  const unique = new Set(words).size;
  const ttr = words.length ? unique / words.length : 0;
  const transitionCount = (text.match(TRANSITIONS) || []).length;
  const informalCount = (text.match(INFORMAL) || []).length;
  const per100 = (n: number) => words.length ? (n / words.length) * 100 : 0;

  const signals: Analysis['signals'] = [];
  let score = 40;

  const tPoints = Math.min(25, Math.round(per100(transitionCount) * 12));
  score += tPoints;
  signals.push({ label: _(lang, 'Transition phrases'), detail: `${transitionCount} (${per100(transitionCount).toFixed(2)} / 100 ${_(lang, 'words')})`, points: tPoints });

  const uPoints = cv < 0.25 ? 18 : cv < 0.4 ? 10 : cv < 0.6 ? 4 : 0;
  score += uPoints;
  signals.push({ label: _(lang, 'Sentence length variation'), detail: `CV ${cv.toFixed(2)} · ${sentences.length} ${_(lang, 'sentences')}`, points: uPoints });

  const dPoints = ttr < 0.35 ? 12 : ttr < 0.45 ? 7 : ttr < 0.55 ? 3 : 0;
  score += dPoints;
  signals.push({ label: _(lang, 'Vocabulary diversity'), detail: `${unique} / ${words.length} ${_(lang, 'words')} (${(ttr * 100).toFixed(0)}%)`, points: dPoints });

  const iPoints = -Math.min(15, Math.round(per100(informalCount) * 8));
  score += iPoints;
  signals.push({ label: _(lang, 'Informal markers'), detail: `${informalCount} (${per100(informalCount).toFixed(2)} / 100 ${_(lang, 'words')})`, points: iPoints });

  const transitionProbe = new RegExp(TRANSITIONS.source, 'i');
  const flagged = sentences.filter(s => transitionProbe.test(s) || (mean > 0 && Math.abs(s.split(/\s+/).length - mean) / mean < 0.15)).slice(0, 8);

  return { score: Math.min(98, Math.max(2, Math.round(score))), signals, flagged };
}

export default function AiContentDetector({ lang, toolSlug: _t }: Props) {
  const [text, setText] = useState('');
  const [result, setResult] = useState<Analysis | null>(null);
  const [tooShort, setTooShort] = useState(false);

  const analyze = () => {
    const words = text.split(/\s+/).filter(Boolean).length;
    if (words < 10) { setResult(null); setTooShort(true); return; }
    setTooShort(false);
    setResult(analyzeText(text, lang));
  };

  const score = result?.score ?? null;

  const getLabel = (s: number) => {
    if (s >= 70) return _(lang, 'Likely AI-Generated');
    if (s >= 40) return _(lang, 'Uncertain');
    return _(lang, 'Likely Human-Written');
  };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'AI Content Detector')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Paste text to analyze')}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder={_(lang, 'Enter at least 10 words...')} style={{ width: '100%', minHeight: '120px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', resize: 'vertical', boxSizing: 'border-box' }} />
        <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: 'var(--spacing-xs)' }}>{`Words: ${text.split(/\s+/).filter(Boolean).length}`}</p>
      </div>
      <button onClick={analyze} disabled={text.split(/\s+/).filter(Boolean).length < 10} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: text.split(/\s+/).filter(Boolean).length < 10 ? 'not-allowed' : 'pointer', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)', opacity: text.split(/\s+/).filter(Boolean).length < 10 ? 0.5 : 1 }}>{_(lang, 'Detect Text')}</button>
      {score !== null && result && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: score >= 70 ? '#e74c3c' : score >= 40 ? '#f39c12' : '#27ae60' }}>{score}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>{_(lang, 'Heuristic score')}</div>
            <div style={{ fontSize: '0.8rem', marginTop: 'var(--spacing-sm)', padding: 'var(--spacing-xs) var(--spacing-sm)', borderRadius: 'var(--radius-sm)', background: score >= 70 ? '#fdecea' : score >= 40 ? '#fff8e1' : '#e8f5e9', display: 'inline-block' }}>{getLabel(score)}</div>
          </div>
          <div style={{ marginTop: 'var(--spacing-md)', display: 'grid', gap: 'var(--spacing-xs)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>{_(lang, 'Signal breakdown')}</div>
            {result.signals.map(s => (
              <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--spacing-sm)', fontSize: '0.75rem', padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
                <span>{s.label} <span style={{ color: 'var(--color-text-muted)' }}>· {s.detail}</span></span>
                <span style={{ fontFamily: 'monospace', color: s.points > 0 ? '#e74c3c' : s.points < 0 ? '#27ae60' : 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{s.points > 0 ? `+${s.points}` : s.points}</span>
              </div>
            ))}
          </div>
          {result.flagged.length > 0 && (
            <div style={{ marginTop: 'var(--spacing-md)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Sentences flagged')}</div>
              <ul style={{ margin: 0, paddingLeft: 'var(--spacing-lg)', fontSize: '0.75rem', lineHeight: 1.6, color: 'var(--color-text)' }}>
                {result.flagged.map((s, i) => <li key={i}><mark style={{ background: '#fef08a', borderRadius: '2px', padding: '0 2px' }}>{s.length > 220 ? `${s.slice(0, 220)}…` : s}</mark></li>)}
              </ul>
            </div>
          )}
          <p style={{ marginTop: 'var(--spacing-md)', marginBottom: 0, fontSize: '0.7rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{_(lang, 'Heuristic estimate based on surface style signals only. It is not a verified AI detection and must not be used to accuse anyone of using AI.')}</p>
        </div>
      )}
      {tooShort && <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>{_(lang, 'Enter more text for accurate results')}</p>}
    </div>
  );
}
