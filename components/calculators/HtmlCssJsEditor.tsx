'use client';

import { _ } from '@/lib/i18n';
import { useState, useRef } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function HtmlCssJsEditor({ lang, toolSlug: _t }: Props) {
  const [html, setHtml] = useState('<h1>Hello World</h1>');
  const [css, setCss] = useState('h1 {\n  color: #4F46E5;\n  font-size: 1.5rem;\n}\np {\n  color: #374151;\n}');
  const [js, setJs] = useState('console.log("Hello from JS!");\ndocument.querySelector("h1").addEventListener("click", () => {\n  alert("Heading clicked!");\n});');
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js' | 'all'>('all');
  const [output, setOutput] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const runCode = () => {
    const doc = `<!DOCTYPE html>\n<html>\n<head>\n<style>\n${css}\n</style>\n</head>\n<body>\n${html}\n<script>\ntry {\n${js}\n} catch(e) { document.body.innerHTML += '<pre style="color:red">Error: ' + e.message + '</pre>'; }\n<\/script>\n</body>\n</html>`;
    setOutput(doc);
  };

  const tabStyle = (tab: string) => ({
    padding: 'var(--spacing-xs) var(--spacing-md)',
    background: activeTab === tab ? 'var(--color-primary)' : 'var(--color-bg)',
    color: activeTab === tab ? '#fff' : 'var(--color-text)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: 600,
  });

  const textareaBase: React.CSSProperties = {
    width: '100%',
    minHeight: '200px',
    padding: 'var(--spacing-md)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--color-bg)',
    color: 'var(--color-text)',
    fontSize: '0.875rem',
    fontFamily: 'monospace',
    resize: 'vertical',
    boxSizing: 'border-box',
  };

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <div style={{ display: 'flex', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('all')} style={tabStyle('all')}>{_(lang, 'All Panels')}</button>
        <button onClick={() => setActiveTab('html')} style={tabStyle('html')}>HTML</button>
        <button onClick={() => setActiveTab('css')} style={tabStyle('css')}>CSS</button>
        <button onClick={() => setActiveTab('js')} style={tabStyle('js')}>JavaScript</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: activeTab === 'all' ? '1fr 1fr 1fr' : '1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        {(activeTab === 'all' || activeTab === 'html') && (
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>HTML {_(lang, 'Code')}</label>
            <textarea value={html} onChange={e => setHtml(e.target.value)} style={textareaBase} />
          </div>
        )}
        {(activeTab === 'all' || activeTab === 'css') && (
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>CSS {_(lang, 'Code')}</label>
            <textarea value={css} onChange={e => setCss(e.target.value)} style={textareaBase} />
          </div>
        )}
        {(activeTab === 'all' || activeTab === 'js') && (
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>JavaScript {_(lang, 'Code')}</label>
            <textarea value={js} onChange={e => setJs(e.target.value)} style={textareaBase} />
          </div>
        )}
      </div>

      <button onClick={runCode} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600, marginBottom: 'var(--spacing-md)' }}>
        {_(lang, '▶ Run Code')}
      </button>

      {output && (
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Preview')}</label>
          <iframe
            ref={iframeRef}
            srcDoc={output}
            style={{ width: '100%', minHeight: '250px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: '#fff' }}
            title="preview"
            sandbox="allow-scripts"
          />
        </div>
      )}
    </div>
  );
}
