'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function TextDiff({ lang, toolSlug: _t }: Props) {
  const [textA, setTextA] = useState('Hello World\nThis is line 2\nLine 3 here');
  const [textB, setTextB] = useState('Hello World\nThis is the second line\nLine 3 here\nNew line 4');

  function computeDiff(a: string, b: string) {
    const linesA = a.split('\n');
    const linesB = b.split('\n');
    const maxLen = Math.max(linesA.length, linesB.length);
    const result: { type: 'same' | 'removed' | 'added'; text: string }[] = [];
    for (let i = 0; i < maxLen; i++) {
      const la = linesA[i] ?? '';
      const lb = linesB[i] ?? '';
      if (la === lb) {
        result.push({ type: 'same', text: la });
      } else {
        if (la) result.push({ type: 'removed', text: la });
        if (lb) result.push({ type: 'added', text: lb });
      }
    }
    return result;
  }

  const diff = computeDiff(textA, textB);

  const lineStyle = (type: string) => ({
    background: type === 'added' ? 'rgba(34,197,94,0.15)' : type === 'removed' ? 'rgba(239,68,68,0.15)' : 'transparent',
    padding: '2px 8px',
    fontFamily: 'monospace',
    fontSize: '0.85rem',
    whiteSpace: 'pre-wrap' as const,
    borderLeft: '3px solid ' + (type === 'added' ? 'var(--color-success)' : type === 'removed' ? 'var(--color-error)' : 'transparent'),
  });

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Text Diff Checker')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Original (A)')}</label>
          <textarea value={textA} onChange={e => setTextA(e.target.value)} rows={6} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "0.9rem", fontFamily: "monospace", resize: "vertical" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Modified (B)')}</label>
          <textarea value={textB} onChange={e => setTextB(e.target.value)} rows={6} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "0.9rem", fontFamily: "monospace", resize: "vertical" }} />
        </div>
      </div>
      <div style={{ marginTop: "var(--spacing-md)" }}>
        <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginBottom: "var(--spacing-xs)" }}>
          <span style={{ color: "var(--color-error)", marginRight: "var(--spacing-md)" }}>— {_(lang, 'Removed')}</span>
          <span style={{ color: "var(--color-success)" }}>+ {_(lang, 'Added')}</span>
        </div>
        <div style={{ border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
          {diff.map((line, i) => (
            <div key={i} style={lineStyle(line.type)}>
              <span style={{ display: "inline-block", width: "20px", color: "var(--color-text-muted)", userSelect: "none", marginRight: "8px" }}>
                {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
              </span>
              {line.text || ' '}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}