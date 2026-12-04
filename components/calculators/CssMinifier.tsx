'use client';

import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function CssMinifier({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('.container {\n  display: flex;\n  justify-content: center;\n  padding: 20px;\n}\n/* Comment */\n.text {\n  color: #333;\n  font-size: 16px;\n}');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  const minify = (css: string): string => {
    return css
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}:;,])\s*/g, '$1')
      .replace(/;}/g, '}')
      .trim();
  };

  const handleMinify = () => setOutput(minify(input));

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* noop */ }
  };

  const orig = input.length;
  const mini = output.length;
  const saved = orig > 0 && mini > 0 ? ((1 - mini / orig) * 100).toFixed(1) : '0';

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Input CSS Code')}</label>
      <textarea
        value={input}
        onChange={e => setInput(e.target.value)}
        style={{ width: '100%', minHeight: '150px', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }}
      />

      <button onClick={handleMinify} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600, marginTop: 'var(--spacing-md)' }}>
        {_(lang, 'Minify CSS')}
      </button>

      {output && (
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)', flexWrap: 'wrap', gap: 'var(--spacing-xs)' }}>
            <div style={{ display: 'flex', gap: 'var(--spacing-sm)', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
              <span>{_(lang, 'Original')}: <strong>{orig}</strong></span>
              <span>{_(lang, 'Minified')}: <strong>{mini}</strong></span>
              <span>{_(lang, 'Saved')}: <strong style={{ color: 'green' }}>{saved}%</strong></span>
            </div>
            <button onClick={copyOutput} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', fontSize: '0.75rem', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
              {copied ? (_(lang, '✓ Copied')) : (_(lang, 'Copy'))}
            </button>
          </div>
          <textarea
            readOnly
            value={output}
            style={{ width: '100%', minHeight: '100px', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }}
          />
        </div>
      )}
    </div>
  );
}
