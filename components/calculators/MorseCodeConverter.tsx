'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const morseCodeMap: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', ' ': '/'
};

const reverseMorseMap: Record<string, string> = {};
for (const [k, v] of Object.entries(morseCodeMap)) {
  reverseMorseMap[v] = k;
}

export default function MorseCodeConverter({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('Hello');
  const [mode, setMode] = useState<'to-morse' | 'from-morse'>('to-morse');
  const [output, setOutput] = useState('');

  function convert() {
    if (mode === 'to-morse') {
      const morse = text.toUpperCase().split('').map(c => morseCodeMap[c] ?? c).join(' ');
      setOutput(morse);
    } else {
      const decoded = text.split(' ').map(code => reverseMorseMap[code] ?? code).join('');
      setOutput(decoded);
    }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Morse Code Translator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Mode')}</label>
          <select value={mode} onChange={e => setMode(e.target.value as 'to-morse' | 'from-morse')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            <option value="to-morse">{_(lang, 'Text ➔ Morse')}</option>
            <option value="from-morse">{_(lang, 'Morse ➔ Text')}</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button onClick={convert} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Convert')}</button>
        </div>
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{mode === 'to-morse' ? (_(lang, 'Input Text')) : (_(lang, 'Input Morse (space separated)'))}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={3} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem', fontFamily: 'monospace', resize: 'vertical' }} />
      </div>
      {output && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Result')}</div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-primary)', fontFamily: 'monospace', wordBreak: 'break-all' }}>{output}</div>
        </div>
      )}
    </div>
  );
}
