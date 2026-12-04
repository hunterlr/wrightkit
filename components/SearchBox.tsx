'use client';
import { _ } from '@/lib/i18n';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { categoryToolMap, allCategorySlugs } from '@/lib/categoryTools';

interface SearchBoxProps {
  lang: string;
  prefix: string;
  toolTitles: Record<string, string>;
  categoryTitles: Record<string, string>;
}

function prettify(slug: string): string {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
}

export default function SearchBox({ lang, prefix, toolTitles, categoryTitles }: SearchBoxProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ cat: string; slug: string; title: string }[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const allTools = Object.entries(categoryToolMap).flatMap(([cat, slugs]) =>
    slugs.map(slug => ({
      cat,
      slug,
      title: toolTitles[slug] || prettify(slug)
    }))
  );

  const getCategoryTitle = (cat: string): string => categoryTitles[cat] || prettify(cat);

  const debouncedSearch = useCallback((value: string) => {
    const q = value.toLowerCase().trim();
    if (q.length < 1) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    const filtered = allTools
      .filter(t => t.title.toLowerCase().includes(q) || t.slug.includes(q))
      .slice(0, 8);
    setResults(filtered);
    setShowDropdown(filtered.length > 0);
    setSelectedIdx(-1);
  }, [allTools]);

  useEffect(() => {
    const timer = setTimeout(() => debouncedSearch(query), 200);
    return () => clearTimeout(timer);
  }, [query, debouncedSearch]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) &&
          inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const navigate = (cat: string, slug: string) => {
    setQuery('');
    setShowDropdown(false);
    router.push(prefix + '/' + cat + '/' + slug + '/');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && selectedIdx >= 0 && results[selectedIdx]) {
      navigate(results[selectedIdx].cat, results[selectedIdx].slug);
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => { if (results.length > 0) setShowDropdown(true); }}
        placeholder={_(lang, 'Search tools...')}
        aria-label={_(lang, 'Search tools')}
        style={{
          width: '100%',
          padding: '6px 10px',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--color-bg-tertiary)',
          color: 'var(--color-text)',
          fontSize: '0.875rem',
          outline: 'none',
          boxSizing: 'border-box',
        }}
      />
      {showDropdown && (
        <div
          ref={dropdownRef}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 999,
            background: 'var(--color-card-bg)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            boxShadow: 'var(--shadow-md)',
            maxHeight: '320px',
            overflowY: 'auto',
            marginTop: '2px',
          }}
        >
          {results.map((item, i) => (
            <div
              key={item.slug}
              role="option"
              aria-selected={i === selectedIdx}
              onClick={() => navigate(item.cat, item.slug)}
              onMouseEnter={() => setSelectedIdx(i)}
              style={{
                padding: '8px 12px',
                cursor: 'pointer',
                fontSize: '0.875rem',
                color: 'var(--color-text)',
                background: i === selectedIdx ? 'var(--color-bg-tertiary)' : 'transparent',
                borderBottom: i < results.length - 1 ? '1px solid var(--color-border)' : 'none',
              }}
            >
              <span style={{ fontWeight: 500 }}>{item.title}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginLeft: '8px' }}>
                {getCategoryTitle(item.cat)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
