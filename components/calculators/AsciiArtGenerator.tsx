'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const asciiFonts: Record<string, Record<string, string[]>> = {
  block: {
    A: ['███', '█ █', '███', '█ █', '█ █'], B: ['██ ', '█ █', '██ ', '█ █', '██ '], C: [' ██', '█  ', '█  ', '█  ', ' ██'],
    D: ['██ ', '█ █', '█ █', '█ █', '██ '], E: ['███', '█  ', '██ ', '█  ', '███'], F: ['███', '█  ', '██ ', '█  ', '█  '],
    G: [' ██', '█  ', '█ █', '█ █', ' ██'], H: ['█ █', '█ █', '███', '█ █', '█ █'], I: ['███', ' █ ', ' █ ', ' █ ', '███'],
    J: ['  █', '  █', '  █', '█ █', ' ██'], K: ['█ █', '█  ', '██ ', '█ █', '█ █'], L: ['█  ', '█  ', '█  ', '█  ', '███'],
    M: ['█ █', '███', '█ █', '█ █', '█ █'], N: ['█ █', '███', '███', '█ █', '█ █'], O: [' ██', '█ █', '█ █', '█ █', ' ██'],
    P: ['██ ', '█ █', '██ ', '█  ', '█  '], Q: [' ██', '█ █', '█ █', '███', ' ██'], R: ['██ ', '█ █', '██ ', '█ █', '█ █'],
    S: [' ██', '█  ', ' ██', '  █', '██ '], T: ['███', ' █ ', ' █ ', ' █ ', ' █ '], U: ['█ █', '█ █', '█ █', '█ █', ' ██'],
    V: ['█ █', '█ █', '█ █', '█ █', ' █ '], W: ['█ █', '█ █', '█ █', '███', '█ █'], X: ['█ █', '█ █', ' █ ', '█ █', '█ █'],
    Y: ['█ █', '█ █', ' █ ', ' █ ', ' █ '], Z: ['███', '  █', ' █ ', '█  ', '███'],
    ' ': ['   ', '   ', '   ', '   ', '   '],
  },
  simple: {
    A: [' /\\', '/--\\', '/  \\'], B: ['|__', '|__', '|__'], C: [' __', '|  ', ' \\_\\'], D: [' __', '|  \\', '|_/'],
    E: [' ___', '|__', ' ___'], F: [' ___', '|__', '|   '], G: [' __', '| _', '|_|'],
    H: ['|  |', '|__|', '|  |'], I: ['_', '|', '|'], K: ['| /', '| \\', '|  \\'],
    L: ['|  ', '|  ', '|__'], M: ['|\\/|', '|  |', '|  |'], N: ['|\\ |', '| \\|', '|  |'],
    O: [' __', '/  \\', '\\__/'], P: [' __', '|__', '|  '], Q: [' __', '/  \\', '\\_\\X'],
    R: [' __', '|__', '| \\'], S: [' __', '\\__', '__/'], T: ['___', ' | ', ' | '],
    U: ['|  |', '|  |', '\\__/'], V: ['\\  /', ' \\/ ', '  \\ '], W: ['|  |', '|  |', '\\/\\/'],
    X: ['\\ /', ' X ', '/ \\'], Y: ['\\ /', ' | ', ' | '], Z: ['__', ' /', '/__'],
    ' ': ['   ', '   ', '   '],
  },
};

export default function AsciiArtGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('HELLO');
  const [font, setFont] = useState<'block' | 'simple'>('block');

  const generateAscii = (input: string): string => {
    const fontData = asciiFonts[font];
    const chars = input.toUpperCase().split('');
    const lines: string[] = [];
    const height = font === 'block' ? 5 : 3;
    for (let i = 0; i < height; i++) {
      lines.push(chars.map(c => fontData[c]?.[i] || '   ').join('  '));
    }
    return lines.join('\n');
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'ASCII Art Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter Text')}</label>
        <input type="text" value={text} onChange={e => setText(e.target.value)} maxLength={12} placeholder={_(lang, 'Enter text (max 12 chars)')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', fontFamily: 'inherit' }} />
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Font Style')}</label>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          {(['block', 'simple'] as const).map(f => (
            <button key={f} onClick={() => setFont(f)} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', border: font === f ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: font === f ? 'var(--color-primary-light)' : 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', cursor: 'pointer' }}>
              {f === 'block' ? (_(lang, 'Block')) : (_(lang, 'Simple'))}
            </button>
          ))}
        </div>
      </div>
      {text && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <pre style={{ fontFamily: '"Courier New", monospace', fontSize: '0.7rem', lineHeight: 1.2, color: 'var(--color-text)', textAlign: 'center', overflow: 'auto', margin: 0 }}>{generateAscii(text)}</pre>
        </div>
      )}
    </div>
  );
}