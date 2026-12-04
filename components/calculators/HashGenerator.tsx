'use client';

import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

/* ─── Pure-JS MD5 implementation ─── */
function md5(string: string): string {
  function rotateLeft(val: number, shift: number): number {
    return (val << shift) | (val >>> (32 - shift));
  }

  function addUnsigned(x: number, y: number): number {
    const lsw = (x & 0xffff) + (y & 0xffff);
    const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
    return (msw << 16) | (lsw & 0xffff);
  }

  function F(x: number, y: number, z: number): number { return (x & y) | (~x & z); }
  function G(x: number, y: number, z: number): number { return (x & z) | (y & ~z); }
  function H(x: number, y: number, z: number): number { return x ^ y ^ z; }
  function I(x: number, y: number, z: number): number { return y ^ (x | ~z); }

  function FF(a: number, b: number, c: number, d: number, x: number, s: number, ac: number): number {
    a = addUnsigned(a, addUnsigned(addUnsigned(F(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function GG(a: number, b: number, c: number, d: number, x: number, s: number, ac: number): number {
    a = addUnsigned(a, addUnsigned(addUnsigned(G(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function HH(a: number, b: number, c: number, d: number, x: number, s: number, ac: number): number {
    a = addUnsigned(a, addUnsigned(addUnsigned(H(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function II(a: number, b: number, c: number, d: number, x: number, s: number, ac: number): number {
    a = addUnsigned(a, addUnsigned(addUnsigned(I(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }

  function convertToWordArray(str: string): number[] {
    let msgLen = str.length;
    let temp1 = msgLen + 8;
    let temp2 = (temp1 - (temp1 % 64)) / 64;
    let numWords = (temp2 + 1) * 16;
    let wordArray: number[] = [];
    for (let i = 0; i < numWords - 1; i++) wordArray[i] = 0;
    let bytePos = 0;
    for (let i = 0; i < msgLen; i++) {
      wordArray[i >>> 2] |= str.charCodeAt(i) << ((bytePos % 4) * 8);
      bytePos++;
    }
    wordArray[msgLen >>> 2] |= 0x80 << ((bytePos % 4) * 8);
    wordArray[numWords - 2] = msgLen << 3;
    wordArray[numWords - 1] = msgLen >>> 29;
    return wordArray;
  }

  function wordToHex(val: number): string {
    let hex = '';
    for (let i = 0; i <= 3; i++) {
      hex += ((val >>> (i * 8)) & 255).toString(16).padStart(2, '0');
    }
    return hex;
  }

  const S11 = 7, S12 = 12, S13 = 17, S14 = 22;
  const S21 = 5, S22 = 9, S23 = 14, S24 = 20;
  const S31 = 4, S32 = 11, S33 = 16, S34 = 23;
  const S41 = 6, S42 = 10, S43 = 15, S44 = 21;

  const x = convertToWordArray(string);
  let a = 0x67452301, b = 0xEFCDAB89, c = 0x98BADCFE, d = 0x10325476;

  for (let k = 0; k < x.length; k += 16) {
    const AA = a, BB = b, CC = c, DD = d;

    a = FF(a, b, c, d, x[k + 0], S11, 0xD76AA478);
    d = FF(d, a, b, c, x[k + 1], S12, 0xE8C7B756);
    c = FF(c, d, a, b, x[k + 2], S13, 0x242070DB);
    b = FF(b, c, d, a, x[k + 3], S14, 0xC1BDCEEE);
    a = FF(a, b, c, d, x[k + 4], S11, 0xF57C0FAF);
    d = FF(d, a, b, c, x[k + 5], S12, 0x4787C62A);
    c = FF(c, d, a, b, x[k + 6], S13, 0xA8304613);
    b = FF(b, c, d, a, x[k + 7], S14, 0xFD469501);
    a = FF(a, b, c, d, x[k + 8], S11, 0x698098D8);
    d = FF(d, a, b, c, x[k + 9], S12, 0x8B44F7AF);
    c = FF(c, d, a, b, x[k + 10], S13, 0xFFFF5BB1);
    b = FF(b, c, d, a, x[k + 11], S14, 0x895CD7BE);
    a = FF(a, b, c, d, x[k + 12], S11, 0x6B901122);
    d = FF(d, a, b, c, x[k + 13], S12, 0xFD987193);
    c = FF(c, d, a, b, x[k + 14], S13, 0xA679438E);
    b = FF(b, c, d, a, x[k + 15], S14, 0x49B40821);

    a = GG(a, b, c, d, x[k + 1], S21, 0xF61E2562);
    d = GG(d, a, b, c, x[k + 6], S22, 0xC040B340);
    c = GG(c, d, a, b, x[k + 11], S23, 0x265E5A51);
    b = GG(b, c, d, a, x[k + 0], S24, 0xE9B6C7AA);
    a = GG(a, b, c, d, x[k + 5], S21, 0xD62F105D);
    d = GG(d, a, b, c, x[k + 10], S22, 0x2441453);
    c = GG(c, d, a, b, x[k + 15], S23, 0xD8A1E681);
    b = GG(b, c, d, a, x[k + 4], S24, 0xE7D3FBC8);
    a = GG(a, b, c, d, x[k + 9], S21, 0x21E1CDE6);
    d = GG(d, a, b, c, x[k + 14], S22, 0xC33707D6);
    c = GG(c, d, a, b, x[k + 3], S23, 0xF4D50D87);
    b = GG(b, c, d, a, x[k + 8], S24, 0x455A14ED);
    a = GG(a, b, c, d, x[k + 13], S21, 0xA9E3E905);
    d = GG(d, a, b, c, x[k + 2], S22, 0xFCEFA3F8);
    c = GG(c, d, a, b, x[k + 7], S23, 0x676F02D9);
    b = GG(b, c, d, a, x[k + 12], S24, 0x8D2A4C8A);

    a = HH(a, b, c, d, x[k + 5], S31, 0xFFFA3942);
    d = HH(d, a, b, c, x[k + 8], S32, 0x8771F681);
    c = HH(c, d, a, b, x[k + 11], S33, 0x6D9D6122);
    b = HH(b, c, d, a, x[k + 14], S34, 0xFDE5380C);
    a = HH(a, b, c, d, x[k + 1], S31, 0xA4BEEA44);
    d = HH(d, a, b, c, x[k + 4], S32, 0x4BDECFA9);
    c = HH(c, d, a, b, x[k + 7], S33, 0xF6BB4B60);
    b = HH(b, c, d, a, x[k + 10], S34, 0xBEBFBC70);
    a = HH(a, b, c, d, x[k + 13], S31, 0x289B7EC6);
    d = HH(d, a, b, c, x[k + 0], S32, 0xEAA127FA);
    c = HH(c, d, a, b, x[k + 3], S33, 0xD4EF3085);
    b = HH(b, c, d, a, x[k + 6], S34, 0x4881D05);
    a = HH(a, b, c, d, x[k + 9], S31, 0xD9D4D039);
    d = HH(d, a, b, c, x[k + 12], S32, 0xE6DB99E5);
    c = HH(c, d, a, b, x[k + 15], S33, 0x1FA27CF8);
    b = HH(b, c, d, a, x[k + 2], S34, 0xC4AC5665);

    a = II(a, b, c, d, x[k + 0], S41, 0xF4292244);
    d = II(d, a, b, c, x[k + 7], S42, 0x432AFF97);
    c = II(c, d, a, b, x[k + 14], S43, 0xAB9423A7);
    b = II(b, c, d, a, x[k + 5], S44, 0xFC93A039);
    a = II(a, b, c, d, x[k + 12], S41, 0x655B59C3);
    d = II(d, a, b, c, x[k + 3], S42, 0x8F0CCC92);
    c = II(c, d, a, b, x[k + 10], S43, 0xFFEFF47D);
    b = II(b, c, d, a, x[k + 1], S44, 0x85845DD1);
    a = II(a, b, c, d, x[k + 8], S41, 0x6FA87E4F);
    d = II(d, a, b, c, x[k + 15], S42, 0xFE2CE6E0);
    c = II(c, d, a, b, x[k + 6], S43, 0xA3014314);
    b = II(b, c, d, a, x[k + 13], S44, 0x4E0811A1);
    a = II(a, b, c, d, x[k + 4], S41, 0xF7537E82);
    d = II(d, a, b, c, x[k + 11], S42, 0xBD3AF235);
    c = II(c, d, a, b, x[k + 2], S43, 0x2AD7D2BB);
    b = II(b, c, d, a, x[k + 9], S44, 0xEB86D391);

    a = addUnsigned(a, AA);
    b = addUnsigned(b, BB);
    c = addUnsigned(c, CC);
    d = addUnsigned(d, DD);
  }

  return (wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d)).toLowerCase();
}

/* ─── Algorithm dispatch ─── */
const ALGO_MAP: Record<string, { name: string; useMd5?: boolean; useHmac?: boolean; useShake?: boolean }> = {
  'md5-hash-generator': { name: 'MD5', useMd5: true },
  'sha1-hash-generator': { name: 'SHA-1', useShake: true },
  'sha256-hash-generator': { name: 'SHA-256', useShake: false },
  'sha512-hash-generator': { name: 'SHA-512' },
  'file-hash-generator': { name: 'SHA-256', useShake: false },
  'hmac-generator': { name: 'HMAC-SHA256', useHmac: true },
};

export default function HashGenerator({ lang, toolSlug }: Props) {
  const [input, setInput] = useState('');
  const [hash, setHash] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const info = ALGO_MAP[toolSlug] || { name: 'SHA-256' };
  const isFileHash = toolSlug === 'file-hash-generator';
  const isHmac = info.useHmac;
  const [secret, setSecret] = useState('');

  async function generateHash() {
    if (!input) return;
    setLoading(true);
    try {
      if (info.useMd5) {
        // Use pure JS MD5
        setHash(md5(input));
        setLoading(false);
        return;
      }

      const encoder = new TextEncoder();
      const data = encoder.encode(input);
      let hashBuffer: ArrayBuffer;

      if (isHmac) {
        const keyData = encoder.encode(secret || 'default-key');
        const key = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
        hashBuffer = await crypto.subtle.sign('HMAC', key, data);
      } else if (info.name === 'SHA-1') {
        hashBuffer = await crypto.subtle.digest('SHA-1', data);
      } else if (info.name === 'SHA-512') {
        hashBuffer = await crypto.subtle.digest('SHA-512', data);
      } else {
        hashBuffer = await crypto.subtle.digest('SHA-256', data);
      }

      const hashArray = Array.from(new Uint8Array(hashBuffer));
      setHash(hashArray.map(b => b.toString(16).padStart(2, '0')).join(''));
    } catch {
      setHash(null);
    }
    setLoading(false);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      let hashBuffer: ArrayBuffer;
      if (info.name === 'SHA-1') {
        hashBuffer = await crypto.subtle.digest('SHA-1', buffer);
      } else if (info.name === 'SHA-512') {
        hashBuffer = await crypto.subtle.digest('SHA-512', buffer);
      } else {
        hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      }
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      setHash(hashArray.map(b => b.toString(16).padStart(2, '0')).join(''));
    } catch {
      setHash(null);
    }
    setLoading(false);
  }
  return (
    <div style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: "var(--spacing-md)" }}>{_(lang, `${info.name} Hash Generator`)}</h3>
      <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", marginBottom: "var(--spacing-md)" }}>
        {isFileHash
          ? _(lang, 'Compute {name} hash of a file').replace('{name}', info.name)
          : isHmac
            ? ( _(lang, 'Generate message authentication code using a secret key for data integrity and authenticity.') )
            : _(lang, 'Convert any text to {name} hash for data integrity verification.').replace('{name}', info.name)}
      </p>
      <div style={{ display: "grid", gap: "var(--spacing-md)" }}>
        {isFileHash ? (
          <div>
            <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{ _(lang, 'Select File') }</label>
            <input type="file" onChange={handleFile} style={{ fontSize: "0.875rem" }} />
          </div>
        ) : (
          <div>
            <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{ _(lang, 'Input Text') }</label>
            <textarea value={input} onChange={e => setInput(e.target.value)} rows={3} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", resize: "vertical" }} />
          </div>
        )}
        {isHmac && !isFileHash && (
          <div>
            <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{ _(lang, 'Secret Key') }</label>
            <input type="text" value={secret} onChange={e => setSecret(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
          </div>
        )}
        {!isFileHash && (
          <button onClick={generateHash} disabled={loading} style={{ padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
            {loading ? (_(lang, 'Generating...')) : (_(lang, 'Generate {name}').replace('{name}', info.name))}
          </button>
        )}
      </div>
      {hash && (
        <div style={{ marginTop: "var(--spacing-lg)", padding: "var(--spacing-md)", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginBottom: "var(--spacing-xs)" }}>{info.name} { _(lang, 'Hash') }:</div>
          <div style={{ fontFamily: "monospace", fontSize: "0.85rem", wordBreak: "break-all", lineHeight: 1.6 }}>{hash}</div>
          <ResultActions><CopyButton lang={lang} text={hash} label="Copy result" /></ResultActions>
        </div>
      )}
    </div>
  );
}
