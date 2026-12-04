'use client';
import { _ } from '@/lib/i18n';
import { useMemo, useState } from 'react';
import { CopyButton, ResultActions } from '@/components/calculators/ResultActions';

interface Props { lang: string; toolSlug: string; }

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

// Mathematical alphanumerics are NOT fully contiguous: 13 upper-case letters live in
// Letterlike Symbols (U+2100 block) because their blocks have reserved holes. A naive
// "base + index" mapping renders tofu for those letters, so they are patched explicitly.
function buildMap(upperBase: number, lowerBase: number, overrides: Record<string, string>): Record<string, string> {
  const map: Record<string, string> = {};
  for (let i = 0; i < 26; i++) {
    const lower = LETTERS[i];
    map[lower.toUpperCase()] = String.fromCodePoint(upperBase + i);
    map[lower] = String.fromCodePoint(lowerBase + i);
  }
  return { ...map, ...overrides };
}

const STYLE_MAPS: Record<string, Record<string, string>> = {
  bold: buildMap(0x1d400, 0x1d41a, {}),
  italic: buildMap(0x1d434, 0x1d44e, { h: '\u210E' }),
  boldItalic: buildMap(0x1d468, 0x1d482, {}),
  script: buildMap(0x1d49c, 0x1d4b6, {
    B: '\u212C', E: '\u2130', F: '\u2131', H: '\u210B', I: '\u2110',
    L: '\u2112', M: '\u2133', R: '\u211B',
    e: '\u212F', g: '\u210A', o: '\u2134',
  }),
  boldScript: buildMap(0x1d4d0, 0x1d4ea, {}),
  fraktur: buildMap(0x1d504, 0x1d51e, {
    C: '\u212D', H: '\u210C', I: '\u2111', R: '\u211C', Z: '\u2128',
  }),
  boldFraktur: buildMap(0x1d56c, 0x1d586, {}),
  doubleStruck: buildMap(0x1d538, 0x1d552, {
    C: '\u2102', H: '\u210D', N: '\u2115', P: '\u2119', Q: '\u211A', R: '\u211D', Z: '\u2124',
  }),
  sansSerif: buildMap(0x1d5a0, 0x1d5ba, {}),
  sansSerifBold: buildMap(0x1d5d4, 0x1d5ee, {}),
  monospace: buildMap(0x1d670, 0x1d68a, {}),
  circled: buildMap(0x24b6, 0x24d0, {}),
};

// Reverse lookup: any styled letter from any style maps back to its plain ASCII letter.
const REVERSE: Record<string, string> = (() => {
  const rev: Record<string, string> = {};
  for (const map of Object.values(STYLE_MAPS)) {
    for (const [plain, styled] of Object.entries(map)) {
      if (!(styled in rev)) rev[styled] = plain;
    }
  }
  return rev;
})();

const STYLES: { key: string; label: string }[] = [
  { key: 'bold', label: 'Bold' },
  { key: 'italic', label: 'Italic' },
  { key: 'boldItalic', label: 'Bold Italic' },
  { key: 'script', label: 'Script' },
  { key: 'boldScript', label: 'Bold Script' },
  { key: 'fraktur', label: 'Fraktur' },
  { key: 'boldFraktur', label: 'Bold Fraktur' },
  { key: 'doubleStruck', label: 'Double-Struck' },
  { key: 'sansSerif', label: 'Sans-Serif' },
  { key: 'sansSerifBold', label: 'Sans-Serif Bold' },
  { key: 'monospace', label: 'Monospace' },
  { key: 'circled', label: 'Circled' },
];

export default function FontToUnicodeConverter({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('Hello World');
  const [style, setStyle] = useState('bold');
  const [reverse, setReverse] = useState(false);

  const output = useMemo(() => {
    if (!input) return '';
    // Array.from, not split(''): every styled letter above U+FFFF is a surrogate pair,
    // and splitting on code units would leave two lone surrogates that never match a key.
    if (reverse) return Array.from(input).map(ch => REVERSE[ch] || ch).join('');
    const map = STYLE_MAPS[style] || STYLE_MAPS.bold;
    return Array.from(input).map(ch => map[ch] || ch).join('');
  }, [input, style, reverse]);

  const btn = (active: boolean): React.CSSProperties => ({
    padding: 'var(--spacing-xs) var(--spacing-sm)',
    border: '1px solid ' + (active ? 'var(--color-primary)' : 'var(--color-border)'),
    borderRadius: 'var(--radius-sm)',
    background: active ? 'var(--color-primary)' : 'var(--color-bg)',
    color: active ? '#fff' : 'var(--color-text)',
    cursor: 'pointer',
    fontSize: '0.8rem',
  });

  return (
    <div>
      <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={_(lang, 'Enter text...')} style={{ width: '100%', minHeight: 100, padding: 'var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontFamily: 'inherit', fontSize: '0.95rem', resize: 'vertical' }} />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)', margin: 'var(--spacing-md) 0 0' }}>
        <button type="button" onClick={() => setReverse(false)} style={btn(!reverse)}>{_(lang, 'Plain to styled')}</button>
        <button type="button" onClick={() => setReverse(true)} style={btn(reverse)}>{_(lang, 'Styled to plain')}</button>
      </div>

      {!reverse && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)', margin: 'var(--spacing-sm) 0' }}>
          {STYLES.map(s => (
            <button key={s.key} type="button" onClick={() => setStyle(s.key)} style={btn(style === s.key)}>
              {_(lang, s.label)}
            </button>
          ))}
        </div>
      )}

      <div style={{ background: 'var(--color-primary-light)', padding: 'var(--spacing-md)', borderRadius: 'var(--radius-md)', minHeight: 60, marginTop: reverse ? 'var(--spacing-md)' : 0 }}>
        <div style={{ fontFamily: 'inherit', fontSize: '1.1rem', wordBreak: 'break-all', lineHeight: 1.6 }}>{output || _(lang, 'Waiting for input...')}</div>
        <ResultActions>
          <CopyButton lang={lang} text={output} />
        </ResultActions>
      </div>
    </div>
  );
}
