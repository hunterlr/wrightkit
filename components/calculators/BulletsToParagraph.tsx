'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';
import { CopyButton, ResultActions } from '@/components/calculators/ResultActions';

interface Props { lang: string; toolSlug: string; }

// Strip leading list markers ("- ", "* ", "• ", "1. ", "2) ", "a) ") and collapse spaces.
// Kept deliberately simple: the copy on this page promises exactly this and no rewriting.
function stripMarker(line: string): string {
  let s = line.trim();
  for (let i = 0; i < 3; i++) {
    const next = s
      .replace(/^[\s\u2022\u00B7\u25AA\u25AB\u25E6\u2043\u2013\u2014*+\-]+/, '')
      .replace(/^\d{1,3}[.)]\s*/, '')
      .replace(/^[a-zA-Z][.)]\s+/, '')
      .trim();
    if (next === s) break;
    s = next;
  }
  return s.replace(/\s+/g, ' ');
}

function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export default function BulletsToParagraph({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');
  const [separator, setSeparator] = useState('space');

  const items = useMemo(
    () => text.split('\n').map(stripMarker).filter(Boolean),
    [text],
  );

  const paragraph = useMemo(() => {
    if (items.length === 0) return '';
    // Chinese joins without spaces and uses full-width punctuation.
    const zh = lang === 'zh';
    if (separator === 'period') {
      const parts = items.map(i => capitalize(i.replace(/[.。!?！？]+$/, '')));
      return parts.join(zh ? '。' : '. ') + (zh ? '。' : '.');
    }
    const sep = separator === 'comma' ? (zh ? '，' : ', ')
      : separator === 'semicolon' ? (zh ? '；' : '; ')
      : (zh ? '' : ' ');
    return capitalize(items.join(sep));
  }, [items, separator, lang]);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Bullets to Paragraph')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter list items (one per line)')}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={5} placeholder={_(lang, '• First item\n• Second item\n• Third item')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Separator')}</label>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
          {[
            { value: 'space', label: _(lang, 'Space') },
            { value: 'comma', label: _(lang, 'Comma') },
            { value: 'semicolon', label: _(lang, 'Semicolon') },
            { value: 'period', label: _(lang, 'Sentence') },
          ].map(s => (
            <button key={s.value} onClick={() => setSeparator(s.value)} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', border: separator === s.value ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: separator === s.value ? 'var(--color-primary-light)' : 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', cursor: 'pointer' }}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      {paragraph && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Paragraph Result')}:</div>
          <p style={{ lineHeight: 1.7, color: 'var(--color-text)', margin: 0 }}>{paragraph}</p>
          <ResultActions>
            <CopyButton lang={lang} text={paragraph} />
          </ResultActions>
        </div>
      )}
    </div>
  );
}
