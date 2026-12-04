'use client';
import { _ } from '@/lib/i18n';
import { useState, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }

// Unicode Mathematical Alphanumeric Symbols mappings
const UNICODE_MAPS: Record<string, Record<string, string>> = {
  bold: {
    // Mathematical Bold (U+1D400-U+1D419 uppercase, U+1D41A-U+1D433 lowercase, U+1D7CE-U+1D7D7 digits)
    ...Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, i) => [c, String.fromCodePoint(0x1D400 + i)])),
    ...Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, String.fromCodePoint(0x1D41A + i)])),
    ...Object.fromEntries('0123456789'.split('').map((c, i) => [c, String.fromCodePoint(0x1D7CE + i)])),
  },
  italic: {
    // Mathematical Italic (U+1D434-U+1D44D uppercase, U+1D44E-U+1D467 lowercase)
    ...Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, i) => [c, String.fromCodePoint(0x1D434 + i)])),
    ...Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, String.fromCodePoint(0x1D44E + i)])),
    'h': String.fromCodePoint(0x210E),
  },
  script: {
    // Mathematical Script (U+1D49C etc.)
    ...Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, i) => [c, String.fromCodePoint(0x1D49C + i)])),
    ...Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, String.fromCodePoint(0x1D4B6 + i)])),
  },
  double: {
    // Mathematical Double-Struck (U+1D538-U+1D551)
    ...Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, i) => [c, String.fromCodePoint(0x1D538 + i)])),
    ...Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, String.fromCodePoint(0x1D552 + i)])),
    // C, H, N, P, Q, R, Z don't have double-struck codepoints, fall back
    'B': String.fromCodePoint(0x2102),
    'H': String.fromCodePoint(0x210D),
    'N': String.fromCodePoint(0x2115),
    'P': String.fromCodePoint(0x2119),
    'Q': String.fromCodePoint(0x211A),
    'R': String.fromCodePoint(0x211D),
    'Z': String.fromCodePoint(0x2124),
  },
  fraktur: {
    // Mathematical Fraktur (U+1D504 etc.)
    ...Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, i) => [c, String.fromCodePoint(0x1D504 + i)])),
    ...Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, String.fromCodePoint(0x1D51E + i)])),
    'C': String.fromCodePoint(0x212D),
    'H': String.fromCodePoint(0x210C),
    'I': String.fromCodePoint(0x2111),
    'R': String.fromCodePoint(0x211C),
    'Z': String.fromCodePoint(0x2128),
  },
  sansserif: {
    // Mathematical Sans-Serif (U+1D5A0 etc.)
    ...Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, i) => [c, String.fromCodePoint(0x1D5A0 + i)])),
    ...Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, String.fromCodePoint(0x1D5BA + i)])),
    ...Object.fromEntries('0123456789'.split('').map((c, i) => [c, String.fromCodePoint(0x1D7E2 + i)])),
  },
  monospace: {
    // Mathematical Monospace (U+1D670 etc.)
    ...Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, i) => [c, String.fromCodePoint(0x1D670 + i)])),
    ...Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, String.fromCodePoint(0x1D68A + i)])),
    ...Object.fromEntries('0123456789'.split('').map((c, i) => [c, String.fromCodePoint(0x1D7F6 + i)])),
  }
};

const STYLE_LABELS: Record<string, { zh: string; en: string }> = {
  bold: { zh: '粗体', en: 'Bold' },
  italic: { zh: '斜体', en: 'Italic' },
  script: { zh: '手写体', en: 'Script' },
  double: { zh: '双线体', en: 'Double-Struck' },
  fraktur: { zh: '哥特体', en: 'Fraktur' },
  sansserif: { zh: '无衬线', en: 'Sans-Serif' },
  monospace: { zh: '等宽体', en: 'Monospace' },
};

function convert(text: string, map: Record<string, string>): string {
  return text.split('').map(c => map[c] || c).join('');
}

export default function ScriptToUnicodeConverter({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const convertAll = useCallback((text: string) => {
    const result: Record<string, string> = {};
    for (const [key, map] of Object.entries(UNICODE_MAPS)) {
      result[key] = convert(text, map);
    }
    return result;
  }, []);

  const results = convertAll(input);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const textareaStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', minHeight: '120px', resize: 'vertical', fontFamily: 'inherit' };
  const labelStyle = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' };

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Text to Unicode Converter')}</h3>

      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={labelStyle}>{_(lang, 'Enter plain text')}</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={_(lang, 'Type text to convert...')} style={textareaStyle} />
      </div>

      {input && (
        <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
          {Object.entries(results).map(([key, val]) => (
            <div key={key} style={{ padding: 'var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                  {(STYLE_LABELS[key] as any)[_(lang, 'en')] || key}
                </span>
                <button
                  onClick={() => copyText(key, val)}
                  style={{ padding: '2px 10px', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}
                >
                  {copiedKey === key ? (_(lang, 'Copied ✓')) : (_(lang, 'Copy'))}
                </button>
              </div>
              <div style={{ fontFamily: 'serif', fontSize: '1.1rem', wordBreak: 'break-all', lineHeight: 1.5 }}>{val}</div>
            </div>
          ))}
        </div>
      )}

      {!input && (
        <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)', padding: 'var(--spacing-lg)', fontSize: '0.9rem' }}>
          {_(lang, '👆 Type text above to generate Unicode styles')}
        </div>
      )}
    </div>
  );
}
