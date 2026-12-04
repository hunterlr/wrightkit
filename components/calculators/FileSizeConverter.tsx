'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

const units: { key: string; label: string; factor: number }[] = [
  { key: 'B', label: 'Bytes', factor: 1 },
  { key: 'KB', label: 'Kilobytes', factor: 1024 },
  { key: 'MB', label: 'Megabytes', factor: 1024 ** 2 },
  { key: 'GB', label: 'Gigabytes', factor: 1024 ** 3 },
  { key: 'TB', label: 'Terabytes', factor: 1024 ** 4 },
  { key: 'PB', label: 'Petabytes', factor: 1024 ** 5 },
];

export default function FileSizeConverter({ lang, toolSlug: _toolSlug }: Props) {
  const [inputValue, setInputValue] = useState('1024');
  const [fromUnit, setFromUnit] = useState('MB');
  const [results, setResults] = useState<{ unit: string; value: string }[]>([]);

  function convert() {
    const val = parseFloat(inputValue);
    if (isNaN(val)) return;
    const fromFactor = units.find(u => u.key === fromUnit)?.factor ?? 1;
    const bytes = val * fromFactor;
    const converted = units.map(u => ({
      unit: u.key,
      value: (bytes / u.factor).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 6 })
    }));
    setResults(converted);
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'File Size Converter')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Value')}</label>
          <input type="number" value={inputValue} onChange={e => setInputValue(e.target.value)} min="0" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Unit')}</label>
          <select value={fromUnit} onChange={e => setFromUnit(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            {units.map(u => <option key={u.key} value={u.key}>{u.key} ({u.label})</option>)}
          </select>
        </div>
      </div>
      <button onClick={convert} style={{ width: '100%', marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Convert')}</button>
      {results.length > 0 && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          {results.map(r => (
            <div key={r.unit} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-xs) 0', borderBottom: '1px solid var(--color-border)', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: r.unit === fromUnit ? 700 : 400 }}>{r.unit}</span>
              <span style={{ fontWeight: r.unit === fromUnit ? 700 : 600, color: r.unit === fromUnit ? 'var(--color-primary)' : 'var(--color-text)', fontFamily: 'monospace' }}>{r.value}</span>
            </div>
          ))}
          <ResultActions><CopyButton lang={lang} text={results.map(r => `${r.unit}\t${r.value}`).join('\n')} label="Copy result" /></ResultActions>
        </div>
      )}
    </div>
  );
}
