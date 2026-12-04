'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

function TreeView({ data, depth }: { data: unknown; depth: number }) {
  const [open, setOpen] = useState(depth < 1);
  if (data === null) return <span style={{ color: '#888' }}>null</span>;
  if (typeof data !== 'object') return <span style={{ color: typeof data === 'string' ? '#0a7d0a' : '#1a1aa6' }}>{JSON.stringify(data)}</span>;
  const isArray = Array.isArray(data);
  const entries = isArray ? data.map((v, i) => [String(i), v] as [string, unknown]) : Object.entries(data as Record<string, unknown>);
  const bracket = isArray ? ['[', ']'] : ['{', '}'];
  return (
    <div style={{ paddingLeft: `${depth * 16}px` }}>
      <span onClick={() => setOpen(!open)} style={{ cursor: 'pointer', userSelect: 'none', color: '#666', fontSize: '0.75rem' }}>{open ? '▼' : '▶'}</span>
      <span style={{ color: '#888', marginLeft: '4px' }}>{bracket[0]}{open ? '' : ` ...${entries.length} items... ${bracket[1]}`}</span>
      {open && entries.map(([k, v]) => (
        <div key={k} style={{ paddingLeft: '16px' }}>
          <span style={{ color: '#7d0a0a' }}>{k}: </span><TreeView data={v} depth={0} />
        </div>
      ))}
      {open && <span style={{ color: '#888' }}>{bracket[1]}</span>}
    </div>
  );
}

export default function JsonTreeViewer({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('{"name":"WrightKit","tools":400,"categories":["finance","developer"]}');
  const parsed = useMemo(() => { try { return JSON.parse(input); } catch { return null; } }, [input]);
  const hasError = input && !parsed;

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'JSON Tree Viewer')}</h3>
      <textarea value={input} onChange={e => setInput(e.target.value)} placeholder='{"key": "value"}' style={{ width: '100%', minHeight: '120px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box' }} />
      {hasError && <p style={{ color: 'red', fontSize: '0.8rem', marginTop: 'var(--spacing-xs)' }}>{_(lang, 'Invalid JSON')}</p>}
      {parsed && (
        <div style={{ marginTop: 'var(--spacing-md)', padding: 'var(--spacing-md)', background: '#fafafa', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.8rem', overflow: 'auto', maxHeight: '300px', border: '1px solid var(--color-border)' }}>
          <TreeView data={parsed} depth={0} />
        </div>
      )}
    </div>
  );
}