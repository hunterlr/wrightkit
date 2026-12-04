'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function CsvToJson({ lang, toolSlug: _t }: Props) {
  const [csv, setCsv] = useState('name,age,city\nAlice,30,New York\nBob,25,London\nCharlie,35,Tokyo');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  function convert() {
    try {
      setError(null);
      const lines = csv.trim().split('\n').filter(l => l.trim());
      if (lines.length < 2) { setError(_(lang, 'CSV needs at least a header row and one data row')); return; }
      const headers = parseCSVLine(lines[0]);
      const json = lines.slice(1).map(line => {
        const values = parseCSVLine(line);
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => { obj[h.trim()] = (values[i] || '').trim(); });
        return obj;
      });
      setResult(JSON.stringify(json, null, 2));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : (_(lang, 'Conversion failed')));
    }
  }

  function parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
        else { inQuotes = !inQuotes; }
      } else if (ch === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current);
    return result;
  }

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>CSV {_(lang, 'to JSON')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)" }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>CSV {_(lang, 'Input')}</label>
          <textarea value={csv} onChange={e => setCsv(e.target.value)} rows={5} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "0.9rem", fontFamily: "monospace", resize: "vertical" }} />
        </div>
        <button onClick={convert} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Convert to JSON')}</button>
      </div>
      {error && <div style={{ marginTop: "var(--spacing-md)", padding: "var(--spacing-sm)", background: "var(--color-error)", color: "#fff", borderRadius: "var(--radius-sm)", fontSize: "0.875rem" }}>{error}</div>}
      {result && (
        <div style={{ marginTop: "var(--spacing-md)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginBottom: "var(--spacing-xs)" }}>JSON {_(lang, 'Output')}:</div>
          <pre style={{ background: "var(--color-bg-secondary)", padding: "var(--spacing-md)", borderRadius: "var(--radius-sm)", fontSize: "0.8rem", fontFamily: "monospace", overflow: "auto", maxHeight: "300px", border: "1px solid var(--color-border)", whiteSpace: "pre-wrap" }}>{result}</pre>
        </div>
      )}
    </div>
  );
}