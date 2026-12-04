'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function CsvViewer({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('Name,Age,City\nAlice,30,New York\nBob,25,London\nCharlie,35,Tokyo');
  const parseCsv = (csv: string) => {
    return csv.split('\n').filter(l => l.trim()).map(line => line.split(','));
  };
  const rows = parseCsv(input);

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CSV Viewer')}</h3>
      <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={_(lang, 'Paste CSV data...')} style={{ width: '100%', minHeight: '100px', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical', boxSizing: 'border-box', marginBottom: 'var(--spacing-md)' }} />
      {rows.length > 0 && (
        <div style={{ overflow: 'auto', maxHeight: '250px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
            <thead>
              <tr>
                {rows[0].map((cell, i) => (
                  <th key={i} style={{ padding: 'var(--spacing-sm)', background: 'var(--color-bg)', borderBottom: '2px solid var(--color-border)', textAlign: 'left', fontWeight: 600, color: 'var(--color-text-secondary)' }}>{cell.trim()}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(1).map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} style={{ padding: 'var(--spacing-sm)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text)' }}>{cell.trim()}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 'var(--spacing-xs)' }}>{`${rows.length} rows`}</p>
    </div>
  );
}
