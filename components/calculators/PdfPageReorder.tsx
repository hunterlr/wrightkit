'use client';
import { _ } from '@/lib/i18n';
import { useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';

interface Props { lang: string; toolSlug: string; }

type Op = { id: number; kind: 'move-up' | 'move-down' | 'remove'; page: number };

export default function PdfPageReorder({ lang, toolSlug: _toolSlug }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [order, setOrder] = useState<number[]>([]);   // page indices, 0-based, in display order
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError('');
    setStatus('');
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const n = doc.getPageCount();
      setFileName(f.name);
      setCount(n);
      setOrder(Array.from({ length: n }, (_, i) => i));
      setStatus(_(lang, 'Loaded') + ` ${n} ` + _(lang, 'pages'));
    } catch (err) {
      setError(_(lang, 'Could not read that PDF. Encrypted files cannot be reordered.'));
      setCount(0);
      setOrder([]);
      void err;
    }
  }

  function move(from: number, to: number) {
    setOrder((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  function remove(pageIndex: number) {
    setOrder((prev) => prev.filter((p) => p !== pageIndex));
  }

  function reset() {
    setOrder(Array.from({ length: count }, (_, i) => i));
  }

  async function save() {
    if (!inputRef.current?.files?.[0]) return;
    setBusy(true);
    setError('');
    setStatus(_(lang, 'Writing the new document') + '…');
    try {
      const bytes = new Uint8Array(await inputRef.current.files[0].arrayBuffer());
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const out = await PDFDocument.create();
      // CopyPages preserves the page content and the resources it references,
      // which is what makes the page sequence reorder without touching layout.
      const copied = await out.copyPages(src, order);
      copied.forEach((p) => out.addPage(p));

      const data = await out.save();
      // pdf-lib returns a Uint8Array over a possibly shared buffer, which the
      // Blob constructor will not accept, so copy it into a plain ArrayBuffer.
      const buffer = new ArrayBuffer(data.byteLength);
      new Uint8Array(buffer).set(data);
      const blob = new Blob([buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName.replace(/\.pdf$/i, '') + '-reordered.pdf';
      a.click();
      URL.revokeObjectURL(url);

      const removed = count - order.length;
      setStatus(
        _(lang, 'File saved') + ` ${out.getPageCount()} ` + _(lang, 'pages in the new order') +
        (removed > 0 ? `, ${removed} ${_(lang, 'removed')}` : ''),
      );
    } catch {
      setError(_(lang, 'Writing the PDF failed.'));
    } finally {
      setBusy(false);
    }
  }

  const changed = order.some((p, i) => p !== i);
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };
  const btnStyle: React.CSSProperties = { padding: '0.3rem 0.6rem', cursor: 'pointer', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'transparent', color: 'var(--color-text)', fontSize: '0.8rem' };

  return (
    <div>
      <div style={cardStyle}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--spacing-md)' }}>{_(lang, 'PDF Page Reorder')}</h2>

        <label htmlFor="ppr-file" style={labelStyle}>{_(lang, 'Choose a PDF')}</label>
        <input ref={inputRef} id="ppr-file" type="file" accept="application/pdf,.pdf" onChange={onFile} style={inputStyle} />

        {error && <p style={{ color: 'var(--color-error, #dc2626)', fontSize: '0.875rem', marginTop: 'var(--spacing-xs)' }}>{error}</p>}
        {status && <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginTop: 'var(--spacing-xs)' }}>{status}</p>}

        {count > 0 && (
          <>
            <div style={{ display: 'flex', gap: 'var(--spacing-md)', margin: 'var(--spacing-md) 0', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => save()} disabled={busy} style={{
                padding: '0.45rem 1.1rem', cursor: busy ? 'wait' : 'pointer', border: 'none',
                borderRadius: 'var(--radius-sm)', background: 'var(--color-primary)', color: '#fff',
                fontWeight: 600, opacity: busy ? 0.6 : 1,
              }}>{busy ? _(lang, 'Working') + '…' : _(lang, 'Save new PDF')}</button>
              <button type="button" onClick={reset} disabled={!changed} style={{ ...btnStyle, padding: '0.45rem 1rem' }}>{_(lang, 'Reset order')}</button>
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-sm)' }}>
              {fileName} — {order.length} {_(lang, 'of')} {count} {_(lang, 'pages')}
            </p>

            <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 'var(--spacing-xs)' }}>
              {order.map((page, pos) => (
                <li key={page} style={{
                  display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', padding: 'var(--spacing-sm) var(--spacing-md)',
                  background: page !== pos ? 'var(--color-bg-secondary)' : 'transparent',
                  border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
                }}>
                  <span style={{ fontWeight: 700, minWidth: '2rem', fontFamily: 'var(--font-mono)' }}>#{pos + 1}</span>
                  <span style={{ flex: 1, fontSize: '0.9rem' }}>
                    {_(lang, 'Original page')} {page + 1}
                    {page !== pos && <span style={{ color: 'var(--color-text-muted)' }}> — {_(lang, 'moved')}</span>}
                  </span>
                  <button type="button" onClick={() => move(pos, pos - 1)} disabled={pos === 0} style={{ ...btnStyle, opacity: pos === 0 ? 0.4 : 1 }} aria-label={_(lang, 'Move up')}>↑</button>
                  <button type="button" onClick={() => move(pos, pos + 1)} disabled={pos === order.length - 1} style={{ ...btnStyle, opacity: pos === order.length - 1 ? 0.4 : 1 }} aria-label={_(lang, 'Move down')}>↓</button>
                  <button type="button" onClick={() => remove(page)} style={{ ...btnStyle, color: 'var(--color-error, #dc2626)' }} aria-label={_(lang, 'Remove page')}>×</button>
                </li>
              ))}
            </ol>
          </>
        )}

        <p style={{ marginTop: 'var(--spacing-lg)', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
          {_(lang, 'Pages are copied into a new document rather than edited in place, so the original file is never modified. Each page keeps the content and resources it references, which is why reordering changes the sequence without disturbing any layout. Bookmarks and form field values may not survive the copy. Everything runs in your browser and the file is never uploaded.')}
        </p>
      </div>
    </div>
  );
}