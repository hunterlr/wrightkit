'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { ResultActions, downloadBlob } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function TextToHandwriting({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');
  const [fontStyle, setFontStyle] = useState('cursive');

  const fontStyles = [
    { value: 'cursive', label:_(lang, 'Cursive'), family: 'cursive' },
    { value: 'serif', label:_(lang, 'Serif'), family: 'Georgia, serif' },
    { value: 'print', label:_(lang, 'Print'), family: '"Courier New", monospace' },
  ];

  const selectedFont = fontStyles.find(f => f.value === fontStyle) || fontStyles[0];

  function downloadPng() {
    const lines = text.split('\n');
    const fontSize = 32;
    const lineHeight = fontSize * 2;
    const padding = 40;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.font = `${fontSize}px ${selectedFont.family}`;
    const width = Math.ceil(Math.max(...lines.map(l => ctx.measureText(l).width), 200) + padding * 2);
    canvas.width = width;
    canvas.height = lines.length * lineHeight + padding * 2;
    const c2 = canvas.getContext('2d');
    if (!c2) return;
    c2.fillStyle = '#fffdf7';
    c2.fillRect(0, 0, canvas.width, canvas.height);
    c2.fillStyle = '#1a2a4a';
    c2.font = `${fontSize}px ${selectedFont.family}`;
    c2.textBaseline = 'top';
    lines.forEach((l, i) => c2.fillText(l, padding, padding + i * lineHeight));
    canvas.toBlob(b => { if (b) downloadBlob(b, 'handwriting.png'); }, 'image/png');
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Text to Handwriting')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Enter Text')}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={4} placeholder={_(lang, 'Enter text to convert...')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', resize: 'vertical', fontFamily: 'inherit' }} />
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Font Style')}</label>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          {fontStyles.map(fs => (
            <button key={fs.value} onClick={() => setFontStyle(fs.value)} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', border: fontStyle === fs.value ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: fontStyle === fs.value ? 'var(--color-primary-light)' : 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', cursor: 'pointer' }}>
              {fs.label}
            </button>
          ))}
        </div>
      </div>
      {text && (
        <div style={{ padding: 'var(--spacing-lg)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Preview')}:</div>
          <div style={{ fontFamily: selectedFont.family, fontSize: '1.25rem', lineHeight: 2, color: 'var(--color-text)', whiteSpace: 'pre-wrap' }}>{text}</div>
          <ResultActions>
            <button type="button" onClick={downloadPng} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' }}>{_(lang, 'Download PNG')}</button>
          </ResultActions>
        </div>
      )}
    </div>
  );
}