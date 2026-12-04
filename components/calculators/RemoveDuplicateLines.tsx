'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

type SortOrder = 'order' | 'alpha' | 'length';

export default function RemoveDuplicateLines({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimSpaces, setTrimSpaces] = useState(true);
  const [sortBy, setSortBy] = useState<SortOrder>('order');
  const result = useMemo(() => {
    if (!input.trim()) return '';
    let lines = input.split('\n');
    if (trimSpaces) lines = lines.map(l => l.trim());
    if (!caseSensitive) {
      const seen = new Set<string>();
      lines = lines.filter(l => {
        const key = l.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    } else {
      lines = [...new Set(lines)];
    }
    if (sortBy === 'alpha') lines.sort((a, b) => a.localeCompare(b));
    if (sortBy === 'length') lines.sort((a, b) => a.length - b.length);
    return lines.join('\n');
  }, [input, caseSensitive, trimSpaces, sortBy]);

  const dupCount = useMemo(() => {
    const original = input.split('\n').length;
    const deduped = result ? result.split('\n').filter(Boolean).length : 0;
    return original - deduped;
  }, [input, result]);

  const uniqueCount = result ? result.split('\n').filter(Boolean).length : 0;

  function handleSortChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setSortBy(e.target.value as SortOrder);
  }

  function handleCopy() {
    navigator.clipboard?.writeText(result);
  }

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Remove Duplicate Lines') }</h3>
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{ _(lang, 'Input Text (one item per line)') }</label>
          <textarea value={input} onChange={e=>setInput(e.target.value)} rows={6} placeholder={ _(lang, 'Enter multiple lines of text...') } style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem',resize:'vertical' }} />
        </div>
        <div style={{ display:'flex',flexWrap:'wrap',gap:'var(--spacing-md)',marginBottom:'var(--spacing-md)' }}>
          <label style={{ display:'flex',alignItems:'center',gap:'var(--spacing-xs)',cursor:'pointer',fontSize:'0.875rem' }}>
            <input type="checkbox" checked={caseSensitive} onChange={e=>setCaseSensitive(e.target.checked)} />
            { _(lang, 'Case Sensitive') }
          </label>
          <label style={{ display:'flex',alignItems:'center',gap:'var(--spacing-xs)',cursor:'pointer',fontSize:'0.875rem' }}>
            <input type="checkbox" checked={trimSpaces} onChange={e=>setTrimSpaces(e.target.checked)} />
            { _(lang, 'Trim Whitespace') }
          </label>
          <select value={sortBy} onChange={handleSortChange} style={{ padding:'var(--spacing-xs) var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.875rem' }}>
            <option value="order">{ _(lang, 'Original Order') }</option>
            <option value="alpha">{ _(lang, 'Alphabetical') }</option>
            <option value="length">{ _(lang, 'By Length') }</option>
          </select>
        </div>
        {result.trim() && (
          <div>
            <div style={{ display:'flex',gap:'var(--spacing-md)',marginBottom:'var(--spacing-sm)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>
              <span>{ _(lang, 'Unique') }: <strong style={{ color:'var(--color-primary)' }}>{uniqueCount}</strong></span>
              <span>{ _(lang, 'Removed') }: <strong style={{ color:'#ef4444' }}>{dupCount}</strong></span>
            </div>
            <textarea value={result} readOnly rows={6} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-primary-light)',color:'var(--color-text)',fontSize:'0.875rem',resize:'vertical' }} />
            <button onClick={handleCopy} style={{ marginTop:'var(--spacing-sm)',padding:'var(--spacing-xs) var(--spacing-sm)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.875rem',cursor:'pointer' }}>
              { _(lang, 'Copy Result') }
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
