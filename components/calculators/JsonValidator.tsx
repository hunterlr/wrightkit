'use client';
import { _ } from '@/lib/i18n';
import { useRef, useState } from 'react';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

function tryParse(text: string): { ok: boolean; value?: unknown; message?: string } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}

// Only two mechanical repairs are safe enough to apply without changing meaning:
// a leading BOM and trailing commas before } or ].
function suggestFix(text: string): string | null {
  const candidate = text.replace(/^\uFEFF/, '').replace(/,(\s*[}\]])/g, '$1');
  if (candidate === text) return null;
  return tryParse(candidate).ok ? candidate : null;
}

export default function JsonValidator({ lang }: Props) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<{ valid: boolean; message: string } | null>(null);
  const [fix, setFix] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  function handleValidate() {
    const parsed = tryParse(input);
    setFix(parsed.ok ? null : suggestFix(input));
    setResult(parsed.ok
      ? { valid: true, message: _(lang, 'Valid JSON') }
      : { valid: false, message: _(lang, 'Invalid: ') + parsed.message });
  }

  async function readFile(file: File) {
    setFileName(file.name);
    setInput(await file.text());
    setResult(null);
    setFix(null);
  }

  function formatJson() {
    const parsed = tryParse(input);
    if (parsed.ok) {
      setInput(JSON.stringify(parsed.value, null, 2));
      setResult({ valid: true, message: _(lang, 'Valid JSON') });
      setFix(null);
    } else {
      setResult({ valid: false, message: _(lang, 'Invalid: ') + parsed.message });
      setFix(suggestFix(input));
    }
  }

  const buttonStyle = { padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 } as const;
  const secondaryStyle = { padding: 'var(--spacing-xs) var(--spacing-md)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.75rem' } as const;

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'JSON Validator')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) readFile(file);
          }}
          style={{ border: `2px dashed ${dragging ? 'var(--color-primary)' : 'var(--color-border)'}`, borderRadius: 'var(--radius-sm)', padding: 'var(--spacing-xs)', background: dragging ? 'var(--color-primary-light)' : 'transparent' }}
        >
          <textarea value={input} onChange={e => { setInput(e.target.value); setResult(null); setFix(null); }} rows={8} placeholder='{"key": "value"}' style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.85rem', resize: 'vertical', boxSizing: 'border-box' }} />
          <div style={{ display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'center', flexWrap: 'wrap', padding: 'var(--spacing-xs)' }}>
            <input ref={fileRef} type="file" accept=".json,application/json,text/plain" onChange={e => { const f = e.target.files?.[0]; if (f) readFile(f); }} style={{ display: 'none' }} />
            <button type="button" onClick={() => fileRef.current?.click()} style={secondaryStyle}>{_(lang, 'Upload file')}</button>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{fileName || _(lang, 'or drag and drop a file here')}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
          <button onClick={handleValidate} style={buttonStyle}>{_(lang, 'Validate')}</button>
          <button onClick={formatJson} style={secondaryStyle}>{_(lang, 'Format JSON')}</button>
        </div>
        {result && (
          <div style={{ padding: 'var(--spacing-md)', background: result.valid ? 'var(--color-primary-light, #e8f5e9)' : 'var(--color-danger-light, #fdecea)', borderRadius: 'var(--radius-md)', color: result.valid ? 'var(--color-success, #27ae60)' : 'var(--color-danger, #e74c3c)', fontWeight: 600, fontSize: '0.875rem', wordBreak: 'break-word' }}>
            {result.message}
          </div>
        )}
        {fix !== null && (
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-xs)' }}>{_(lang, 'Suggested fix: remove the byte-order mark and trailing commas')}</div>
            <ResultActions>
              <button type="button" onClick={() => { setInput(fix); setFix(null); setResult({ valid: true, message: _(lang, 'Valid JSON') }); }} style={secondaryStyle}>{_(lang, 'Apply fix')}</button>
              <CopyButton lang={lang} text={fix} label="Copy JSON" />
            </ResultActions>
          </div>
        )}
        {input && (
          <ResultActions>
            <CopyButton lang={lang} text={input} label="Copy JSON" />
          </ResultActions>
        )}
      </div>
    </div>
  );
}