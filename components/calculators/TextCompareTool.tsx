'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function TextCompareTool({ lang, toolSlug: _toolSlug }: Props) {
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const [mode, setMode] = useState<'line'|'word'|'char'>('line');
  const diff = useMemo(() => {
    if (!text1.trim() && !text2.trim()) return null;
    const lines1 = text1.split('\n');
    const lines2 = text2.split('\n');
    const max = Math.max(lines1.length, lines2.length);
    const result: { status: 'same'|'added'|'removed'; text: string }[] = [];

    for (let i = 0; i < max; i++) {
      const l1 = lines1[i] || '';
      const l2 = lines2[i] || '';
      if (l1 === l2 && l1 !== '') result.push({ status: 'same', text: l1 });
      else if (l1 && !l2) result.push({ status: 'removed', text: l1 });
      else if (!l1 && l2) result.push({ status: 'added', text: l2 });
      else { result.push({ status: 'removed', text: l1 }); result.push({ status: 'added', text: l2 }); }
    }
    return result;
  }, [text1, text2]);

  const stats = useMemo(() => {
    if (!diff) return { same: 0, added: 0, removed: 0 };
    return {
      same: diff.filter(d => d.status === 'same').length,
      added: diff.filter(d => d.status === 'added').length,
      removed: diff.filter(d => d.status === 'removed').length,
    };
  }, [diff]);

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Text Compare Tool') }</h3>
        <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'var(--spacing-md)',marginBottom:'var(--spacing-md)' }}>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{ _(lang, 'Original Text') }</label>
            <textarea value={text1} onChange={e=>setText1(e.target.value)} rows={8} placeholder={ _(lang, 'Paste first text...') } style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.875rem',resize:'vertical' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{ _(lang, 'Modified Text') }</label>
            <textarea value={text2} onChange={e=>setText2(e.target.value)} rows={8} placeholder={ _(lang, 'Paste second text...') } style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.875rem',resize:'vertical' }} />
          </div>
        </div>
        {diff && (
          <div>
            <div style={{ display:'flex',gap:'var(--spacing-md)',marginBottom:'var(--spacing-sm)',fontSize:'0.875rem' }}>
              <span style={{ color:'#22c55e' }}>✓ { _(lang, 'Same') }: {stats.same}</span>
              <span style={{ color:'#3b82f6' }}>+ { _(lang, 'Added') }: {stats.added}</span>
              <span style={{ color:'#ef4444' }}>− { _(lang, 'Removed') }: {stats.removed}</span>
            </div>
            <div style={{ border:'1px solid var(--color-border)',borderRadius:'var(--radius-md)',overflow:'hidden' }}>
              {diff.map((line, i) => (
                <div key={i} style={{
                  padding:'4px 12px',
                  background: line.status === 'added' ? '#22c55e15' : line.status === 'removed' ? '#ef444415' : 'transparent',
                  color: line.status === 'added' ? '#22c55e' : line.status === 'removed' ? '#ef4444' : 'var(--color-text)',
                  fontFamily:'monospace',fontSize:'0.85rem',whiteSpace:'pre-wrap',wordBreak:'break-word',
                  borderLeft: line.status === 'added' ? '3px solid #22c55e' : line.status === 'removed' ? '3px solid #ef4444' : '3px solid transparent'
                }}>
                  <span style={{ marginRight:8,fontWeight:700 }}>{line.status === 'added' ? '+' : line.status === 'removed' ? '−' : ' '}</span>
                  {line.text}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
