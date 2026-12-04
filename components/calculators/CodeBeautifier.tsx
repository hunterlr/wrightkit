'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

function beautifyCode(code: string, lang: string): string {
  if (!code.trim()) return '';
  let result = code;
  if (lang === 'js' || lang === 'css') {
    result = result.replace(/\s*{\s*/g, ' {\n  ').replace(/;\s*/g, ';\n  ').replace(/}\s*/g, '\n}\n').replace(/\n\s*\n/g, '\n');
    const lines = result.split('\n');
    let indent = 0;
    const formatted = lines.map(line => {
      const trimmed = line.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('}')) indent = Math.max(0, indent - 1);
      const padded = '  '.repeat(indent) + trimmed;
      if (trimmed.endsWith('{')) indent++;
      return padded;
    });
    result = formatted.join('\n');
  } else if (lang === 'html') {
    result = result.replace(/></g, '>\n<').replace(/\n\s*\n/g, '\n');
    const lines = result.split('\n');
    let indent = 0;
    const formatted = lines.map(line => {
      const trimmed = line.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('</')) indent = Math.max(0, indent - 1);
      const padded = '  '.repeat(indent) + trimmed;
      if (trimmed.startsWith('<') && !trimmed.startsWith('</') && !trimmed.endsWith('/>') && !trimmed.startsWith('<!')) indent++;
      return padded;
    });
    result = formatted.join('\n');
  } else if (lang === 'json') {
    try { result = JSON.stringify(JSON.parse(code), null, 2); } catch { return code; }
  }
  return result;
}

export default function CodeBeautifier({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('function hello() {\n  console.log("hi");\n}');
  const [codeLang, setCodeLang] = useState('js');
  const [copied, setCopied] = useState(false);
  const output = beautifyCode(input, codeLang);
  const handleCopy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Code Beautifier & Formatter')}</h3>
      <div style={{ marginBottom: 'var(--spacing-sm)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Code Language')}</label>
        <select value={codeLang} onChange={e => setCodeLang(e.target.value)} style={{ padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem' }}>
          <option value="js">JavaScript</option>
          <option value="css">CSS</option>
          <option value="html">HTML</option>
          <option value="json">JSON</option>
        </select>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Input Code')}</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} style={{ width: '100%', minHeight: '180px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem', fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Formatted Output')}</label>
          <pre style={{ width: '100%', minHeight: '180px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', overflow: 'auto', margin: 0, boxSizing: 'border-box' }}>{output}</pre>
        </div>
      </div>
      <button onClick={handleCopy} style={{ marginTop: 'var(--spacing-sm)', padding: 'var(--spacing-sm) var(--spacing-md)', border: 'none', borderRadius: 'var(--radius-sm)', background: 'var(--color-primary)', color: '#fff', cursor: 'pointer', fontSize: '0.875rem' }}>
        {copied ? (_(lang, 'Copied!')) : (_(lang, 'Copy Result'))}
      </button>
    </div>
  );
}