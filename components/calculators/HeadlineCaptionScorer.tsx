'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

function scoreHeadline(text: string): { score: number; tips: string[]; grade: string } {
  const tips: string[] = [];
  let score = 50;
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  if (wordCount >= 6 && wordCount <= 12) { score += 15; }
  else if (wordCount >= 4 && wordCount <= 15) { score += 8; }
  else if (wordCount < 4) { tips.push('Too short - aim for 6-12 words'); score -= 5; }
  else { tips.push('Too long - keep it under 12 words'); score -= 3; }

  if (text.length >= 40 && text.length <= 70) score += 10;
  else if (text.length < 20) { tips.push('Add more descriptive words'); score -= 5; }

  if (/amazing|proven|ultimate|free|new|best|top|how|why|what|secret|discover|instant|easy|quick|powerful|essential|exclusive|guaranteed/i.test(text)) {
    score += 8;
  } else { tips.push('Consider adding a power word (e.g., Proven, Ultimate)'); }

  if (/\d/.test(text)) score += 7;
  else tips.push('Adding a number can boost click rates');

  if (/love|hate|fear|joy|surprise|shocking|incredible|unbelievable|stunning|mysterious/i.test(text)) score += 8;
  if (/\?/.test(text)) score += 5;

  const titleCaseWords = words.filter(w => /^[A-Z]/.test(w)).length;
  if (titleCaseWords > words.length * 0.5) score += 3;
  if (/[:\u2014\u2013-]/.test(text)) score += 5;

  if (text === text.toUpperCase() && text.length > 5) {
    score -= 10;
    tips.push('AVOID ALL CAPS - it reduces trust');
  }

  score = Math.max(0, Math.min(100, score));

  let grade: string;
  if (score >= 90) grade = 'A+';
  else if (score >= 80) grade = 'A';
  else if (score >= 70) grade = 'B';
  else if (score >= 60) grade = 'C';
  else if (score >= 50) grade = 'D';
  else grade = 'F';

  return { score, tips, grade };
}

export default function HeadlineCaptionScorer({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');
  const analysis = useMemo(() => {
    if (!text.trim()) return null;
    return scoreHeadline(text.trim());
  }, [text]);

  let gradeColor = '#6b7280';
  if (analysis) {
    if (analysis.score >= 80) gradeColor = '#22c55e';
    else if (analysis.score >= 60) gradeColor = '#f59e0b';
    else gradeColor = '#ef4444';
  }

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Headline & Caption Scorer') }</h3>
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{ _(lang, 'Headline / Caption Text') }</label>
          <input type="text" value={text} onChange={e=>setText(e.target.value)} placeholder={ _(lang, 'Enter your headline or caption...') } style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} />
          <div style={{ marginTop:'var(--spacing-xs)',fontSize:'0.75rem',color:'var(--color-text-muted)' }}>
            {_(lang, `Characters: ${text.length} | Words: ${text.trim().split(/\s+/).filter(Boolean).length}`)}
          </div>
        </div>
        {analysis && (
          <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
            <div style={{ display:'flex',alignItems:'center',gap:'var(--spacing-md)',marginBottom:'var(--spacing-sm)' }}>
              <div style={{ width:'64px',height:'64px',borderRadius:'50%',background:`${gradeColor}22`,border:`3px solid ${gradeColor}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.2rem',fontWeight:700,color:gradeColor }}>
                {analysis.grade}
              </div>
              <div>
                <div style={{ fontSize:'2rem',fontWeight:700,color:gradeColor,lineHeight:1 }}>{analysis.score}</div>
                <div style={{ fontSize:'0.75rem',color:'var(--color-text-muted)' }}>{ _(lang, 'out of 100') }</div>
              </div>
            </div>
            {analysis.tips.length > 0 && (
              <div style={{ marginTop:'var(--spacing-sm)' }}>
                <div style={{ fontSize:'0.875rem',fontWeight:600,marginBottom:'var(--spacing-xs)',color:'var(--color-text)' }}>
                  { _(lang, 'Suggestions:') }
                </div>
                <ul style={{ margin:0,paddingLeft:'1.25rem',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>
                  {analysis.tips.map((tip, i) => <li key={i} style={{ marginBottom:'2px' }}>{tip}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
