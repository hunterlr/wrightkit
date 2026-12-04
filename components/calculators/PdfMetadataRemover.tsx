'use client';
import { _ } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import { useRef, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

type Field = 'Title' | 'Author' | 'Subject' | 'Keywords' | 'Creator' | 'Producer';

const FIELDS: Field[] = ['Title', 'Author', 'Subject', 'Keywords', 'Creator', 'Producer'];

type Scan = { found: Record<string, string>; pageCount: number; bytes: number };

export default function PdfMetadataRemover({ lang, toolSlug: _toolSlug }: Props) {
  const [scan, setScan] = useState<Scan | null>(null);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [removed, setRemoved] = useState<string[] | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');

  async function readFile(file: File) {
    setError(null);
    setRemoved(null);
    setScan(null);
    setFileName(file.name);
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });

      const found: Record<string, string> = {};
      const read: Array<[Field, string | undefined]> = [
        ['Title', doc.getTitle()],
        ['Author', doc.getAuthor()],
        ['Subject', doc.getSubject()],
        ['Keywords', doc.getKeywords()],
        ['Creator', doc.getCreator()],
        ['Producer', doc.getProducer()],
      ];
      for (const [k, v] of read) {
        if (v && String(v).trim() !== '') found[k] = String(v);
      }

      // Default to stripping everything that carries identifying detail.
      const defaults: Record<string, boolean> = {};
      for (const f of FIELDS) defaults[f] = true;
      setSelected(defaults);
      setScan({ found, pageCount: doc.getPageCount(), bytes: bytes.length });
    } catch (e) {
      setError(_(lang, 'Could not read this file. Make sure it is a valid, unencrypted PDF.'));
    } finally {
      setBusy(false);
    }
  }

  async function clean() {
    if (!scan) return;
    setError(null);
    setBusy(true);
    setRemoved(null);
    try {
      const bytes = heldBytes.current;
      if (!bytes) throw new Error('no file held in memory');

      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });

      const removedList: string[] = [];
      const clear = (f: Field, setter: (v: string) => void) => {
        if (selected[f]) { setter(''); removedList.push(f); }
      };
      clear('Title', v => doc.setTitle(v));
      clear('Author', v => doc.setAuthor(v));
      clear('Subject', v => doc.setSubject(v));
      clear('Creator', v => doc.setCreator(v));
      clear('Producer', v => doc.setProducer(v));
      if (selected['Keywords']) { doc.setKeywords([]); removedList.push('Keywords'); }

      const cleanBytes = await doc.save();

      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      const name = fileName.replace(/\.pdf$/i, '') + '-cleaned.pdf';
      const blob = new Blob([cleanBytes as BlobPart], { type: 'application/pdf' });
      setDownloadUrl(URL.createObjectURL(blob));
      setRemoved(removedList);
      setScan({ ...scan, bytes: cleanBytes.length });
    } catch (e) {
      setError(_(lang, 'Something went wrong while cleaning this file.'));
    } finally {
      setBusy(false);
    }
  }

  // Keep the original bytes so "clean" always works from the source file.
  const heldBytes = useRef<Uint8Array | null>(null);

  async function onFile(file: File) {
    heldBytes.current = new Uint8Array(await file.arrayBuffer());
    await readFile(file);
  }

  const cardStyle = {
    background: 'var(--color-card-bg)', border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)',
  };
  const labelStyle = {
    display: 'block', marginBottom: 'var(--spacing-xs)',
    color: 'var(--color-text-secondary)', fontSize: '0.875rem',
  };
  const btn = {
    padding: 'var(--spacing-xs) var(--spacing-md)', border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text)', cursor: 'pointer', fontSize: '0.875rem',
  };
  const foundCount = scan ? Object.keys(scan.found).length : 0;

  return (
    <div style={cardStyle}>
      <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'PDF Metadata Remover')}</h3>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8125rem', marginBottom: 'var(--spacing-md)' }}>
        {_(lang, 'Processed locally in your browser — the file is never uploaded.')}
      </p>

      <label
        htmlFor="pdf-metadata-input"
        style={{
          display: 'block', textAlign: 'center', padding: 'var(--spacing-xl)',
          border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-md)',
          background: 'var(--color-bg-tertiary)', cursor: 'pointer', fontSize: '0.875rem',
          color: 'var(--color-text-secondary)',
        }}
      >
        {busy ? _(lang, 'Reading…') : _(lang, 'Choose a PDF or drop it here')}
        <input
          id="pdf-metadata-input"
          type="file"
          accept="application/pdf,.pdf"
          style={{ display: 'none' }}
          onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); }}
        />
      </label>

      {error && (
        <div style={{ marginTop: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', fontSize: '0.8125rem' }}>
          {error}
        </div>
      )}

      {scan && (
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <div style={{ fontSize: '0.875rem', marginBottom: 'var(--spacing-sm)' }}>
            <strong>{fileName}</strong>
            {' · '}{scan.pageCount}{_(lang, ' pages')} {' · '}{(scan.bytes / 1024).toFixed(0)} KB
          </div>

          <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--spacing-xs)' }}>
            {foundCount > 0 ? `${foundCount} ${_(lang, 'field(s) found')}` : _(lang, 'No identifying metadata detected')}
          </div>

          {foundCount > 0 && (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem', marginBottom: 'var(--spacing-md)' }}>
              <tbody>
                {FIELDS.map(f => (
                  <tr key={f}>
                    <td style={{ padding: '4px var(--spacing-sm) 4px 0', whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={!!selected[f]} onChange={e => setSelected(p => ({ ...p, [f]: e.target.checked }))} />
                        <span style={{ fontFamily: 'monospace' }}>{f}</span>
                      </label>
                    </td>
                    <td style={{ padding: '4px 0', color: 'var(--color-text-secondary)', wordBreak: 'break-word' }}>
                      {scan.found[f] || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <button
            onClick={clean}
            disabled={busy || foundCount === 0}
            style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', fontWeight: 600, cursor: busy ? 'progress' : 'pointer', opacity: foundCount === 0 ? 0.5 : 1 }}
          >
            {busy ? _(lang, 'Working…') : _(lang, 'Remove metadata')}
          </button>

          {removed && removed.length > 0 && (
            <div style={{ marginTop: 'var(--spacing-md)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
              <strong style={{ color: 'var(--color-primary)' }}>{_(lang, 'Removed')}: {removed.join(', ')}</strong>
              <div style={{ marginTop: 'var(--spacing-sm)' }}>
                <a
                  href={downloadUrl || '#'}
                  download={fileName.replace(/\.pdf$/i, '') + '-cleaned.pdf'}
                  onClick={() => trackEvent('result_download', { tool_slug: 'pdf-metadata-remover' })}
                  style={{ display: 'inline-block', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--radius-sm)', textDecoration: 'none', fontWeight: 600, fontSize: '0.875rem' }}
                >
                  {_(lang, 'Download cleaned PDF')}
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      <p style={{ marginTop: 'var(--spacing-md)', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
        {_(lang, 'Page content is preserved. Note that most desktop editors re-add your own metadata the moment you re-save the file.')}
      </p>
    </div>
  );
}