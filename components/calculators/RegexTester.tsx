'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function RegexTester({ lang, toolSlug: _t }: Props) {
  const [pattern, setPattern] = useState('(\\w+)@(\\w+\\.\\w+)');
  const [flags, setFlags] = useState('g');
  const [testString, setTestString] = useState('Contact us at hello@example.com or support@test.org');
  const [matches, setMatches] = useState<{ match: string; index: number; groups: string[] }[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function test() {
    try {
      setError(null);
      const regex = new RegExp(pattern, flags || undefined);
      const results: { match: string; index: number; groups: string[] }[] = [];
      if (flags.includes('g')) {
        let m: RegExpExecArray | null;
        while ((m = regex.exec(testString)) !== null) {
          results.push({ match: m[0], index: m.index, groups: m.slice(1) });
          if (m[0].length === 0) regex.lastIndex++;
        }
      } else {
        const m = regex.exec(testString);
        if (m) results.push({ match: m[0], index: m.index, groups: m.slice(1) });
      }
      setMatches(results);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Invalid regex');
      setMatches(null);
    }
  }

  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, 'Regex Tester')}</h3>
      <div style={{ display: "grid", gap: "var(--spacing-md)" }}>
        <div style={{ display: "grid", gap: "var(--spacing-md)", gridTemplateColumns: "2fr 1fr" }}>
          <div>
            <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Pattern')}</label>
            <input type="text" value={pattern} onChange={e => setPattern(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", fontFamily: "monospace" }} />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Flags')}</label>
            <input type="text" value={flags} onChange={e => setFlags(e.target.value)} placeholder="gim" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", fontFamily: "monospace" }} />
          </div>
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Test String')}</label>
          <textarea value={testString} onChange={e => setTestString(e.target.value)} rows={3} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", resize: "vertical" }} />
        </div>
        <button onClick={test} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>{_(lang, 'Test Match')}</button>
      </div>
      {error && <div style={{ marginTop: "var(--spacing-md)", padding: "var(--spacing-sm)", background: "var(--color-error)", color: "#fff", borderRadius: "var(--radius-sm)", fontSize: "0.875rem" }}>{_(lang, 'Error: ')}{error}</div>}
      {matches && !error && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
          {matches.length === 0 ? (
            <div style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>{_(lang, 'No matches found')}</div>
          ) : (
            <>
              <div style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", marginBottom: "var(--spacing-sm)" }}>{matches.length} {_(lang, 'match(es)')}:</div>
              {matches.map((m, i) => (
                <div key={i} style={{ padding: "var(--spacing-xs) 0", borderBottom: "1px solid var(--color-border)", fontSize: "0.875rem" }}>
                  <span style={{ fontFamily: "monospace" }}>{'\"'}{m.match}{'\"'}</span> {_(lang, 'at')} {m.index}
                  {m.groups.length > 0 && <span style={{ color: "var(--color-text-secondary)" }}> · {_(lang, 'groups')}: [{m.groups.map(g => <span key={g} style={{ fontFamily: "monospace" }}>{'\"'}{g}{'\"'}</span>)}]</span>}
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}