'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, DownloadButton, ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function XmlToJson({ lang, toolSlug: _toolSlug }: Props) {
  const [xml, setXml] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const convertXmlToJson = (xmlStr: string): string => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlStr, 'text/xml');
    const errorNode = doc.querySelector('parsererror');
    if (errorNode) throw new Error('Invalid XML');
    const parseNode = (node: Element): Record<string, unknown> | string => {
      const obj: Record<string, unknown> = {};
      if (node.attributes && node.attributes.length > 0) {
        obj['@attributes'] = {};
        for (let i = 0; i < node.attributes.length; i++) {
          const attr = node.attributes[i];
          (obj['@attributes'] as Record<string, string>)[attr.name] = attr.value;
        }
      }
      const children = node.children;
      if (children.length === 0) {
        return node.textContent || '';
      }
      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        const childName = child.nodeName;
        const childValue = parseNode(child) as Record<string, unknown>;
        if (obj[childName] !== undefined) {
          if (!Array.isArray(obj[childName])) { obj[childName] = [obj[childName]]; }
          (obj[childName] as unknown[]).push(childValue);
        } else {
          obj[childName] = childValue;
        }
      }
      return obj;
    };
    const result = parseNode(doc.documentElement);
    return JSON.stringify({ [doc.documentElement.nodeName]: result }, null, 2);
  };

  const handleConvert = () => {
    try {
      const json = convertXmlToJson(xml);
      setOutput(json);
      setError('');
    } catch {
      setError(_(lang, 'XML parsing error. Please check the format.'));
      setOutput('');
    }
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'XML to JSON')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'XML Code')}</label>
        <textarea value={xml} onChange={e => setXml(e.target.value)} rows={6} placeholder={_(lang, 'Paste XML code...')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.9rem', fontFamily: '"Courier New", monospace', resize: 'vertical' }} />
      </div>
      <button onClick={handleConvert} style={{ marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
        {_(lang, 'Convert to JSON')}
      </button>
      {error && <div style={{ padding: 'var(--spacing-sm)', background: '#fef2f2', borderRadius: 'var(--radius-sm)', color: '#dc2626', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>{error}</div>}
      {output && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <pre style={{ fontFamily: '"Courier New", monospace', fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--color-text)', whiteSpace: 'pre-wrap', margin: 0 }}>{output}</pre>
          <ResultActions>
            <CopyButton lang={lang} text={output} label="Copy JSON" />
            <DownloadButton lang={lang} filename="converted.json" mime="application/json" content={output} label="Download" />
          </ResultActions>
        </div>
      )}
    </div>
  );
}