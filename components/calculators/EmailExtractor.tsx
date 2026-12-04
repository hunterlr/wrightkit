'use client';
import { _ } from '@/lib/i18n';
import { useMemo, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export type Extracted = {
  emails: string[];
  urls: string[];
  phones: string[];
  ips: string[];
  handles: string[];
};

// Deliberately conservative: each pattern is anchored on obvious delimiters so
// trailing punctuation from prose is not swallowed into the match.
const EMAIL = /(?<![\w.+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
// Require a dot in the host and at least one slash, and stop before trailing
// punctuation that is almost always sentence punctuation rather than URL.
const URL = /(?<![\w@])https?:\/\/[^\s<>"'`]+/gi;
const PHONE = /(?<![\w.+-])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{1,4}\)[\s.-]?)?\d{2,4}(?:[\s.-]?\d{2,4}){1,4}(?![\w.-])/g;
// A trailing dot is sentence punctuation rather than part of the address, so
// the guard rejects a following digit but tolerates a following dot. Without
// this, "8.8.8.8." at the end of a sentence is silently dropped.
const IPV4 = /(?<![\w.])(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(?![\d])(?!\.\d)/g;
const HANDLE = /(?<![\w@#])@[A-Za-z][A-Za-z0-9_]{1,29}\b/g;

function dedupe(list: string[]): string[] {
  return [...new Set(list)];
}

/** Trim sentence punctuation that the URL pattern necessarily captures. */
function cleanUrl(u: string): string {
  return u.replace(/[.,;:!?)\]}'"]+$/, '');
}

export function extract(text: string): Extracted {
  const emails = text.match(EMAIL) || [];
  const urls = (text.match(URL) || []).map(cleanUrl);
  const ips = (text.match(IPV4) || []).map((ip) => ip.replace(/\.$/, ''));
  const handles = text.match(HANDLE) || [];

  // Numbers sitting inside an email or URL are not phone numbers.
  const masked = text
    .replace(EMAIL, (m) => ' '.repeat(m.length))
    .replace(URL, (m) => ' '.repeat(m.length));

  const phones = (masked.match(PHONE) || [])
    .map((p) => p.trim().replace(/[\s.-]+$/, ''))
    .filter((p) => {
      const digits = p.replace(/\D/g, '');
      // Too few digits is a stray number; too many is a date or an id.
      return digits.length >= 7 && digits.length <= 15;
    });

  return {
    emails: dedupe(emails),
    urls: dedupe(urls),
    phones: dedupe(phones),
    ips: dedupe(ips),
    handles: dedupe(handles),
  };
}

const SAMPLE = `Reach the team at hello@example.com or sales@wrightkit.com.
Docs: https://wrightkit.com/guides and http://example.org/docs?page=2
Office line +1 (415) 555-0132, mobile 020 7946 0958.
Server 192.168.1.10 handles the uploads. Follow @wrightkit on socials.`;

type Tab = keyof Extracted;

export default function EmailExtractor({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState(SAMPLE);
  const [tab, setTab] = useState<Tab>('emails');

  const found = useMemo(() => extract(text), [text]);
  const total = found.emails.length + found.urls.length + found.phones.length + found.ips.length + found.handles.length;

  const TABS: Array<[Tab, string]> = [
    ['emails', _(lang, 'Emails')],
    ['urls', _(lang, 'URLs')],
    ['phones', _(lang, 'Phone numbers')],
    ['ips', _(lang, 'IP addresses')],
    ['handles', _(lang, 'Social handles')],
  ];

  const LABEL: Record<Tab, string> = {
    emails: _(lang, 'Email addresses'),
    urls: _(lang, 'Web addresses'),
    phones: _(lang, 'Phone numbers'),
    ips: _(lang, 'IP addresses'),
    handles: _(lang, 'Social handles'),
  };

  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };

  const list = found[tab];

  return (
    <div>
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Email and Contact Extractor')}</h2>

        <label htmlFor="ex-text" style={labelStyle}>{_(lang, 'Paste any text')}</label>
        <textarea id="ex-text" value={text} onChange={(e) => setText(e.target.value)} rows={8}
          style={{ ...inputStyle, resize: 'vertical', marginBottom: 'var(--spacing-md)' }} />

        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap', marginBottom: 'var(--spacing-md)' }}>
          {TABS.map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k} style={{
              padding: '0.35rem 0.8rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.85rem',
              border: '1px solid var(--color-border)',
              background: tab === k ? 'var(--color-primary)' : 'transparent',
              color: tab === k ? '#fff' : 'var(--color-text)',
            }}>{l} ({found[k].length})</button>
          ))}
        </div>

        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 'var(--spacing-sm)' }}>
          {LABEL[tab]} — {list.length}
        </h3>

        {list.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)' }}>{_(lang, 'Nothing found of this type.')}</p>
        ) : (
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 'var(--spacing-xs)' }}>
            {list.map((v) => (
              <li key={v} style={{
                padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)', fontSize: '0.875rem', wordBreak: 'break-all',
              }}>{v}</li>
            ))}
          </ul>
        )}

        <table style={{ width: '100%', marginTop: 'var(--spacing-lg)', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <tbody>
            {TABS.map(([k, l]) => (
              <tr key={k} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: 'var(--spacing-xs) 0', color: 'var(--color-text-secondary)' }}>{l}</td>
                <td style={{ padding: 'var(--spacing-xs) 0', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{found[k].length}</td>
              </tr>
            ))}
            <tr>
              <td style={{ padding: 'var(--spacing-xs) 0', fontWeight: 700 }}>{_(lang, 'Total unique items')}</td>
              <td style={{ padding: 'var(--spacing-xs) 0', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 800 }}>{total}</td>
            </tr>
          </tbody>
        </table>

        <p style={{ marginTop: 'var(--spacing-md)', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
          {_(lang, 'Extraction runs entirely in your browser, so pasted text never leaves the page. Numbers inside emails and URLs are excluded from the phone list, and duplicates are collapsed. Pattern matching cannot read context: a nine-digit order number looks exactly like a phone number, so review the output before relying on it.')}
        </p>
      </div>
    </div>
  );
}