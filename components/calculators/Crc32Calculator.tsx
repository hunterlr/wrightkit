'use client';
import { _ } from '@/lib/i18n';
import { useMemo, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

/**
 * CRC-32 as specified by ISO 3309 / ITU-T V.42 and used by zip, gzip, PNG
 * and Ethernet framing. The reflected algorithm below processes the message a
 * byte at a time through the reversed polynomial 0xEDB88320.
 *
 * The table is built once on first use rather than hard-coded, so the value
 * cannot drift from the definition it claims to implement.
 */
const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes: Uint8Array, seed = 0): number {
  let crc = (seed ^ 0xffffffff) >>> 0;
  for (let i = 0; i < bytes.length; i++) {
    crc = (TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)) >>> 0;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

type Mode = 'text' | 'hex' | 'file';
type Format = 'hex' | 'decimal' | 'octal' | 'binary' | 'base64';

export default function Crc32Calculator({ lang, toolSlug: _toolSlug }: Props) {
  const [mode, setMode] = useState<Mode>('text');
  const [text, setText] = useState('CRC-32');
  const [hex, setHex] = useState('');
  const [format, setFormat] = useState<Format>('hex');
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [fileValue, setFileValue] = useState<{ crc: number; bytes: number } | null>(null);
  const [error, setError] = useState('');

  /**
 * Parse hex input without throwing.
 *
 * A throw inside useMemo propagates out of render and unmounts the whole
 * tool, so a mistyped digit count would blank the page instead of showing a
 * message. The parse result carries its own error instead.
 */
function parseHex(raw: string): { bytes: Uint8Array; error: '' | 'odd' | 'invalid' } {
  const clean = raw.replace(/0x/gi, '').replace(/[\s,]+/g, '');
  if (clean.length === 0) return { bytes: new Uint8Array(0), error: '' };
  if (clean.length % 2 !== 0) return { bytes: new Uint8Array(0), error: 'odd' };
  if (!/^[0-9a-fA-F]+$/.test(clean)) return { bytes: new Uint8Array(0), error: 'invalid' };
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
  return { bytes: out, error: '' };
}

const fromText = useMemo(() => new TextEncoder().encode(text), [text]);
const parsedHex = useMemo(() => parseHex(hex), [hex]);

const hexError = mode === 'hex' && parsedHex.error
  ? parsedHex.error === 'odd'
    ? _(lang, 'Hex input needs an even number of digits')
    : _(lang, 'Hex input contains a non-hex character')
  : '';

const bytes = mode === 'text' ? fromText : parsedHex.bytes;
  const value = crc32(bytes);
  const length = bytes.length;

  // CRC-32b is CRC-32 with a trailing 0x00, a variant framing protocols use.
  const crc32b = crc32(new Uint8Array([...bytes, 0]));

  function render(n: number): string {
    switch (format) {
      case 'hex': return '0x' + n.toString(16).toUpperCase().padStart(8, '0');
      case 'decimal': return String(n);
      case 'octal': return '0' + n.toString(8);
      case 'binary': return '0b' + n.toString(2).padStart(32, '0');
      case 'base64': {
        // Big-endian base64 of the 4 checksum bytes.
        const b = Uint8Array.from([(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff]);
        let s = '';
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
        for (let i = 0; i < 4; i += 3) {
          const c = (b[i] << 16) | (b[i + 1] << 8) | b[i + 2];
          s += chars[(c >> 18) & 63] + chars[(c >> 12) & 63] + chars[(c >> 6) & 63] + chars[c & 63];
        }
        return s;
      }
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError('');
    try {
      const buf = new Uint8Array(await f.arrayBuffer());
      setFile({ name: f.name, size: f.size });
      setFileValue({ crc: crc32(buf), bytes: buf.length });
    } catch {
      setError(_(lang, 'Could not read that file'));
      setFile(null);
      setFileValue(null);
    }
  }

  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };

  return (
    <div>
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>{_(lang, 'CRC-32 Checksum Calculator')}</h2>

        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
          {(['text', 'hex', 'file'] as Mode[]).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} style={{
              padding: '0.375rem 0.875rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              border: '1px solid var(--color-border)',
              background: mode === m ? 'var(--color-primary)' : 'transparent',
              color: mode === m ? '#fff' : 'var(--color-text)',
            }}>{m === 'text' ? _(lang, 'Plain text') : m === 'hex' ? _(lang, 'Hex bytes') : _(lang, 'File')}</button>
          ))}
        </div>

        {mode === 'text' && (
          <div style={{ marginBottom: 'var(--spacing-md)' }}>
            <label htmlFor="crc-text" style={labelStyle}>{_(lang, 'Input text')}</label>
            <textarea id="crc-text" value={text} onChange={(e) => setText(e.target.value)} rows={4}
              style={{ ...inputStyle, fontFamily: 'var(--font-mono)', resize: 'vertical' }} />
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginTop: 'var(--spacing-xs)' }}>
              {_(lang, 'Encoded as UTF-8 before hashing.')} {length} {_(lang, 'bytes')}
            </p>
          </div>
        )}

        {mode === 'hex' && (
          <div style={{ marginBottom: 'var(--spacing-md)' }}>
            <label htmlFor="crc-hex" style={labelStyle}>{_(lang, 'Input as hex bytes')}</label>
            <textarea id="crc-hex" value={hex} onChange={(e) => { setHex(e.target.value); setError(''); }} rows={3}
              placeholder="48 65 6c 6c 6f"
              style={{ ...inputStyle, fontFamily: 'var(--font-mono)', resize: 'vertical' }} />
          </div>
        )}

        {mode === 'file' && (
          <div style={{ marginBottom: 'var(--spacing-md)' }}>
            <label htmlFor="crc-file" style={labelStyle}>{_(lang, 'Choose a file')}</label>
            <input id="crc-file" type="file" onChange={onFile} style={inputStyle} />
            {file && fileValue && (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginTop: 'var(--spacing-xs)' }}>
                {file.name} — {file.size} {_(lang, 'bytes on disk')}, {fileValue.bytes} {_(lang, 'hashed')}
              </p>
            )}
          </div>
        )}

        {hexError && <p style={{ color: 'var(--color-error, #dc2626)', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>{hexError}</p>}

        {error && <p style={{ color: 'var(--color-error, #dc2626)', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>{error}</p>}

        {mode !== 'file' && !hexError && (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 180px' }}>
              <label htmlFor="crc-format" style={labelStyle}>{_(lang, 'Output format')}</label>
              <select id="crc-format" value={format} onChange={(e) => setFormat(e.target.value as Format)} style={inputStyle}>
                <option value="hex">Hex</option>
                <option value="decimal">Decimal</option>
                <option value="octal">Octal</option>
                <option value="binary">Binary</option>
                <option value="base64">Base64</option>
              </select>
            </div>
            <div style={{ flex: '2 1 260px' }}>
              <label style={labelStyle}>{_(lang, 'CRC-32 result')}</label>
              <output style={{ ...inputStyle, display: 'block', fontFamily: 'var(--font-mono)', background: 'var(--color-bg-secondary)' }}>{render(value)}</output>
            </div>
          </div>
        )}

        {mode === 'file' && fileValue && (
          <div>
            <label style={labelStyle}>{_(lang, 'CRC-32 of file')}</label>
            <output style={{ ...inputStyle, display: 'block', fontFamily: 'var(--font-mono)', background: 'var(--color-bg-secondary)' }}>{render(fileValue.crc)}</output>
          </div>
        )}

        <table style={{ width: '100%', marginTop: 'var(--spacing-lg)', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <tbody>
            {[
              [_(lang, 'Message length'), `${length} ${_(lang, 'bytes')}`],
              [_(lang, 'CRC-32'), render(value)],
              [_(lang, 'CRC-32b (trailing zero byte)'), render(crc32b)],
            ].map(([k, v]) => (
              <tr key={k} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: 'var(--spacing-xs) 0', color: 'var(--color-text-secondary)' }}>{k}</td>
                <td style={{ padding: 'var(--spacing-xs) 0', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p style={{ marginTop: 'var(--spacing-md)', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
          {_(lang, 'CRC-32 detects accidental corruption in zip archives, gzip streams, PNG chunks and Ethernet frames. It is not a cryptographic hash: it is linear, trivially forged, and must never be used for integrity against an adversary.')}
        </p>
      </div>
    </div>
  );
}