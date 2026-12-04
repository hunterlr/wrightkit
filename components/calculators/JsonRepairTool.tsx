'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { repairJson, type RepairResult } from '@/lib/jsonRepair';

interface Props { lang: string; toolSlug: string; }

const SAMPLE = `{
  // user record
  name: 'Ada Lovelace',
  roles: ['engineer','mathematician',],
  note: "first programmer
analytical engine"
}`;

export default function JsonRepairTool({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState(SAMPLE);
  const [result, setResult] = useState<RepairResult | null>(null);

  function run() {
    setResult(repairJson(input));
  }

  function copy(text: string) {
    if (navigator.clipboard) navigator.clipboard.writeText(text);
  }

  const textareaStyle: React.CSSProperties = {
    width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)',
    border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
    background: 'var(--color-bg)', color: 'var(--color-text)',
    fontSize: '0.8125rem', fontFamily: 'monospace', resize: 'vertical',
  };
  const btn = {
    padding: 'var(--spacing-xs) var(--spacing-md)', border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text)', cursor: 'pointer', fontSize: '0.875rem',
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'JSON Repair Tool')}</h3>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8125rem', marginBottom: 'var(--spacing-md)' }}>
        {_(lang, 'Runs entirely in your browser. Nothing is uploaded.')}
      </p>

      <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
        {_(lang, 'Broken JSON')}
      </label>
      <textarea
        value={input}
        onChange={e => setInput(e.target.value)}
        rows={9}
        spellCheck={false}
        placeholder='{"name":"Ada",}'
        style={textareaStyle}
      />

      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', margin: 'var(--spacing-md) 0', flexWrap: 'wrap' }}>
        <button
          onClick={run}
          style={{ ...btn, background: 'var(--color-primary)', color: '#fff', border: 'none', fontWeight: 600, padding: 'var(--spacing-sm) var(--spacing-md)' }}
        >
          {_(lang, 'Repair')}
        </button>
        <button onClick={() => { setInput(''); setResult(null); }} style={btn}>{_(lang, 'Clear')}</button>
        <button onClick={() => setInput(SAMPLE)} style={btn}>{_(lang, 'Load example')}</button>
      </div>

      {result && (
        <div>
          <div
            style={{
              padding: 'var(--spacing-sm) var(--spacing-md)', borderRadius: 'var(--radius-sm)',
              background: result.ok ? 'var(--color-primary-light)' : 'var(--color-bg-tertiary)',
              border: `1px solid ${result.ok ? 'var(--color-primary)' : 'var(--color-border)'}`,
              marginBottom: 'var(--spacing-sm)',
            }}
          >
            <strong style={{ color: result.ok ? 'var(--color-primary)' : 'var(--color-error)' }}>
              {result.ok ? _(lang, 'Valid JSON — a strict parser accepted the result') : _(lang, 'Could not fully repair this input')}
            </strong>
            {!result.ok && result.error && (
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginTop: '4px', wordBreak: 'break-word' }}>
                {result.error}
              </div>
            )}
          </div>

          {result.fixes.length > 0 && (
            <div style={{ marginBottom: 'var(--spacing-md)' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--spacing-xs)' }}>
                {_(lang, 'Changes applied')} ({result.fixes.length})
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                {Array.from(new Set(result.fixes)).map((f, i) => (
                  <li key={i}>{f} ×{result.fixes.filter(x => x === f).length}</li>
                ))}
              </ul>
            </div>
          )}

          {result.ok && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{_(lang, 'Repaired output')}</span>
                <button onClick={() => copy(result.repaired)} style={btn}>{_(lang, 'Copy')}</button>
              </div>
              <textarea readOnly value={result.repaired} rows={12} spellCheck={false} style={textareaStyle} />
            </>
          )}
        </div>
      )}
    </div>
  );
}