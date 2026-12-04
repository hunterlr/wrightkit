'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function HtmlMinifier({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('<div>\n  <h1>Hello World</h1>\n  <p>This is a paragraph.</p>\n</div>');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  const minify = () => {
    const result = input.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
    setOutput(result);
  };

  const copyOutput = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'HTML Minifier')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Input HTML')}</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} style={{ width: '100%', minHeight: '100px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box' }} />
      </div>
      <button onClick={minify} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Minify HTML')}</button>
      {output && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
            <label style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Minified Output')}</label>
            <button onClick={copyOutput} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--color-text)' }}>{copied ? (_(lang, 'Copied ✓')) : (_(lang, 'Copy'))}</button>
          </div>
          <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.8rem', overflow: 'auto', maxHeight: '150px', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{output}</pre>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 'var(--spacing-xs)' }}>{_(lang, 'Compression')}: {input.length > 0 ? Math.round((1 - output.length / input.length) * 100) : 0}%</p>
        </div>
      )}
    </div>
  );
}
