'use client';
import { _ } from '@/lib/i18n';
import { useState, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }

const METHODS = ['base64', 'caesar', 'reverse', 'morse'] as const;
type Method = typeof METHODS[number];

const MORSE_CODE: Record<string, string> = {
  'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
  'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
  'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
  'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
  'Y': '-.--', 'Z': '--..', '0': '-----', '1': '.----', '2': '..---',
  '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...',
  '8': '---..', '9': '----.', ' ': '/'
};

const MORSE_DECODE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_CODE).map(([k, v]) => [v, k])
);

function toBase64(text: string, encode: boolean): string {
  try {
    return encode ? btoa(unescape(encodeURIComponent(text))) : decodeURIComponent(escape(atob(text)));
  } catch {
    return '';
  }
}

function caesarCipher(text: string, shift: number, encode: boolean): string {
  const s = encode ? shift : -shift;
  return text.split('').map(c => {
    if (c >= 'A' && c <= 'Z') return String.fromCharCode(((c.charCodeAt(0) - 65 + s + 26) % 26) + 65);
    if (c >= 'a' && c <= 'z') return String.fromCharCode(((c.charCodeAt(0) - 97 + s + 26) % 26) + 97);
    return c;
  }).join('');
}

function reverseText(text: string): string {
  return text.split('').reverse().join('');
}

function toMorse(text: string, encode: boolean): string {
  if (encode) {
    return text.toUpperCase().split('').map(c => MORSE_CODE[c] ?? c).join(' ');
  }
  return text.split(' ').map(code => MORSE_DECODE[code] ?? code).join('');
}

export default function TextEncryption({ lang, toolSlug: _t }: Props) {
  const [input, setInput] = useState('');
  const [method, setMethod] = useState<Method>('base64');
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [shift, setShift] = useState(3);
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  const process = useCallback(() => {
    if (!input) { setOutput(''); return; }
    let result = '';
    switch (method) {
      case 'base64':
        result = toBase64(input, mode === 'encrypt');
        break;
      case 'caesar':
        result = caesarCipher(input, shift, mode === 'encrypt');
        break;
      case 'reverse':
        result = reverseText(input);
        break;
      case 'morse':
        result = toMorse(input, mode === 'encrypt');
        break;
    }
    setOutput(result);
  }, [input, method, mode, shift]);

  const copyOutput = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const methodLabels: Record<Method, { zh: string; en: string }> = {
    base64: { zh: 'Base64', en: 'Base64' },
    caesar: { zh: '凯撒密码', en: 'Caesar Cipher' },
    reverse: { zh: '反转', en: 'Reverse' },
    morse: { zh: '摩斯密码', en: 'Morse Code' },
  };

  const textareaStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', minHeight: '100px', resize: 'vertical', fontFamily: 'inherit' };
  const inputStyle = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const btnStyle = { width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 };
  const labelStyle = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' };

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Text Encryption & Decryption')}</h3>

      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={labelStyle}>{_(lang, 'Input Text')}</label>
        <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={_(lang, 'Enter text to encrypt or decrypt...')} style={textareaStyle} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={labelStyle}>{_(lang, 'Method')}</label>
          <select value={method} onChange={e => setMethod(e.target.value as Method)} style={inputStyle}>
            {METHODS.map(m => (
              <option key={m} value={m}>{(methodLabels[m] as Record<string, string>)[_(lang, 'en')]}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Mode')}</label>
          <select value={mode} onChange={e => setMode(e.target.value as 'encrypt' | 'decrypt')} style={inputStyle}>
            <option value="encrypt">{_(lang, 'Encrypt')}</option>
            <option value="decrypt">{_(lang, 'Decrypt')}</option>
          </select>
        </div>
      </div>

      {method === 'caesar' && (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={labelStyle}>{_(lang, 'Shift')}</label>
          <input type="range" min={1} max={25} value={shift} onChange={e => setShift(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
      )}

      <button onClick={process} style={btnStyle}>
        {mode === 'encrypt'
          ? (_(lang, '🔒 Encrypt'))
          : (_(lang, '🔓 Decrypt'))}
      </button>

      {output && (
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <label style={labelStyle}>{_(lang, 'Result')}</label>
          <div style={{ padding: 'var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', minHeight: '60px', whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: '0.95rem', fontFamily: method === 'morse' ? 'monospace' : 'inherit' }}>
            {output}
          </div>
          <button onClick={copyOutput} style={{ ...btnStyle, marginTop: 'var(--spacing-sm)', background: 'var(--color-text-secondary)' }}>
            {copied ? (_(lang, 'Copied ✓')) : (_(lang, 'Copy Result'))}
          </button>
        </div>
      )}
    </div>
  );
}
