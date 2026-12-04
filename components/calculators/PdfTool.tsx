'use client';
import { _ } from '@/lib/i18n';

import { useState, useRef, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.mjs';

interface Props { lang: string; toolSlug: string; }
pdfjsLib.GlobalWorkerOptions.workerSrc = "/scripts/pdf.worker.min.mjs";




/* ── pdf-lib → proper ArrayBuffer ── */
function pdfBlob(data: Uint8Array, mime = 'application/pdf'): Blob {
  const ab = new ArrayBuffer(data.byteLength);
  new Uint8Array(ab).set(data);
  return new Blob([ab as unknown as ArrayBuffer], { type: mime });
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 200);
}

/* ── Minimal store-only ZIP writer (no dependency, no compression) ──
   Split mode produces one entry per page, and browsers block a burst of
   automatic downloads after the first couple, so the pages are packed into
   a single archive instead of being fired off individually. */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function makeZip(entries: { name: string; bytes: Uint8Array }[]): Blob {
  const enc = new TextEncoder();
  const now = new Date();
  const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF;
  const dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;

  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const e of entries) {
    const nameBytes = enc.encode(e.name);
    const crc = crc32(e.bytes);
    const size = e.bytes.length;

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);      // version needed
    lv.setUint16(6, 0x0800, true);  // UTF-8 file name
    lv.setUint16(8, 0, true);       // stored
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    const cd = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cd.set(nameBytes, 46);

    parts.push(local, e.bytes);
    central.push(cd);
    offset += local.length + size;
  }

  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...parts, ...central, eocd] as BlobPart[], { type: 'application/zip' });
}

/* ── Tool configuration ── */
interface ToolConfig {
  title: string;
  inputText: string;
  actionLabel: string;
  processingLabel: string;
  resultLabel: string;
  multipleFiles?: boolean;
  allowParam?: boolean;
  paramLabel?: string;
  paramOptions?: { value: string; label: string }[];
  outputExt: string;
}

function getToolConfig(toolSlug: string, lang: string): ToolConfig {
  const configs: Record<string, ToolConfig> = {
    'pdf-compressor': {
      title: _(lang, 'PDF Compressor') ,
      inputText: _(lang, 'Drag & drop or click to upload PDF') ,
      actionLabel: _(lang, 'Compress PDF') ,
      processingLabel: _(lang, 'Compressing...') ,
      resultLabel: _(lang, 'Compression Complete') ,
      allowParam: true,
      paramLabel: _(lang, 'Compression Level') ,
      paramOptions: [
        { value: 'light', label: _(lang, 'Light') },
        { value: 'medium', label: _(lang, 'Medium') },
        { value: 'max', label: _(lang, 'Maximum') },
      ],
      outputExt: '_compressed.pdf',
    },
    'pdf-split-merge': {
      title: _(lang, 'PDF Split/Merge') ,
      inputText: _(lang, 'Drag & drop PDF files (multi-select allowed)') ,
      actionLabel: _(lang, 'Process') ,
      processingLabel: _(lang, 'Processing...') ,
      resultLabel: _(lang, 'Process Complete') ,
      allowParam: true,
      paramLabel: _(lang, 'Mode') ,
      paramOptions: [
        { value: 'merge', label: _(lang, 'Merge files') },
        { value: 'split', label: _(lang, 'Split each page') },
      ],
      multipleFiles: true,
      outputExt: '_split.zip',
    },
    'pdf-rotator': {
      title: _(lang, 'PDF Rotator') ,
      inputText: _(lang, 'Drag & drop or click to upload PDF') ,
      actionLabel: _(lang, 'Rotate') ,
      processingLabel: _(lang, 'Rotating...') ,
      resultLabel: _(lang, 'Rotation Complete') ,
      allowParam: true,
      paramLabel: _(lang, 'Rotation Angle') ,
      paramOptions: [
        { value: '90', label: '90° ' + ( _(lang, 'CW') ) },
        { value: '180', label: '180°' },
        { value: '270', label: '270° ' + ( _(lang, 'CW') ) },
      ],
      outputExt: '_rotated.pdf',
    },
    'pdf-text-extractor': {
      title: _(lang, 'PDF Text Extractor') ,
      inputText: _(lang, 'Drag & drop or click to upload PDF') ,
      actionLabel: _(lang, 'Extract Text') ,
      processingLabel: _(lang, 'Extracting...') ,
      resultLabel: _(lang, 'Extraction Complete') ,
      allowParam: true,
      paramLabel: _(lang, 'Output Format') ,
      paramOptions: [
        { value: 'txt', label: _(lang, 'Plain Text (.txt)') },
        { value: 'json', label: _(lang, 'Structured (.json)') },
      ],
      outputExt: '_text.txt',
    },
    'pdf-to-image': {
      title: _(lang, 'PDF to Image') ,
      inputText: _(lang, 'Drag & drop or click to upload PDF') ,
      actionLabel: _(lang, 'Convert to Images') ,
      processingLabel: _(lang, 'Converting...') ,
      resultLabel: _(lang, 'Conversion Complete') ,
      allowParam: true,
      paramLabel: _(lang, 'Image Format') ,
      paramOptions: [
        { value: 'png', label: 'PNG' },
        { value: 'jpg', label: 'JPG' },
      ],
      outputExt: '_page1.png',
    },
  };
  return configs[toolSlug] || configs['pdf-compressor'];
}

/* ── Component ── */
export default function PdfTool({ lang, toolSlug }: Props) {
  const config = getToolConfig(toolSlug, lang);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [param, setParam] = useState(config.paramOptions?.[0]?.value || '');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resultBlobs, setResultBlobs] = useState<{ blob: Blob; name: string }[]>([]);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [log, setLog] = useState('');

  const handleFiles = useCallback((newFiles: FileList | File[]) => {
    const pdfFiles = Array.from(newFiles).filter(f => f.type === 'application/pdf' || f.name.endsWith('.pdf'));
    if (pdfFiles.length === 0) {
      setError( _(lang, 'Please select valid PDF files') );
      return;
    }
    setError('');
    setResultBlobs([]);
    setLog('');
    setProgress(0);
    if (config.multipleFiles) {
      setFiles(prev => [...prev, ...pdfFiles]);
    } else {
      setFiles([pdfFiles[0]]);
    }
  }, [config.multipleFiles, lang]);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) handleFiles(e.target.files);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  }

  function removeFile(idx: number) {
    setFiles(prev => prev.filter((_, i) => i !== idx));
  }

  async function handleProcess() {
    if (files.length === 0) return;
    setProcessing(true);
    setProgress(0);
    setError('');
    setResultBlobs([]);
    setLog('');

    try {
      if (toolSlug === 'pdf-compressor') {
        const file = files[0];
        const buf = await file.arrayBuffer();
        setProgress(20);
        const pdfDoc = await PDFDocument.load(buf);
        setProgress(60);
        const out = await pdfDoc.save({ useObjectStreams: param === 'max' });
        const blob = pdfBlob(out);
        const base = file.name.replace(/\.pdf$/i, '');
        setResultBlobs([{ blob, name: base + config.outputExt }]);
        const pct = ((1 - blob.size / file.size) * 100).toFixed(1);
        setLog(lang === 'zh' ? `原始：${formatSize(file.size)} → 压缩后：${formatSize(blob.size)}（节省 ${pct}%）` : `Original: ${formatSize(file.size)} → Compressed: ${formatSize(blob.size)} (${pct}% saved)`);
        setProgress(100);
      }
      else if (toolSlug === 'pdf-split-merge') {
        if (param === 'split') {
          // Split every page into its own PDF, then pack them into one archive.
          const entries: { name: string; bytes: Uint8Array }[] = [];
          const total = files.length;
          for (let fi = 0; fi < total; fi++) {
            const file = files[fi];
            const buf = await file.arrayBuffer();
            const pdfDoc = await PDFDocument.load(buf);
            const pageCount = pdfDoc.getPageCount();
            const base = file.name.replace(/\.pdf$/i, '');
            for (let p = 0; p < pageCount; p++) {
              const outPdf = await PDFDocument.create();
              const [copied] = await outPdf.copyPages(pdfDoc, [p]);
              outPdf.addPage(copied);
              const bytes = await outPdf.save();
              const pageNum = String(p + 1).padStart(3, '0');
              entries.push({ name: `${base}_page_${pageNum}.pdf`, bytes });
            }
            setProgress(Math.round(((fi + 1) / total) * 80));
          }
          const zipName = files.length === 1
            ? files[0].name.replace(/\.pdf$/i, '') + '_split.zip'
            : 'split_pages.zip';
          setResultBlobs([{ blob: makeZip(entries), name: zipName }]);
          setLog(lang === 'zh'
            ? `已把 ${entries.length} 页拆成独立 PDF，打包进 ${zipName}。`
            : `Split into ${entries.length} one-page PDFs, packed into ${zipName}.`);
          setProgress(100);
        }
        else if (param === 'merge') {
          if (files.length < 2) {
            setError( _(lang, 'Merge requires at least 2 PDF files.') );
            setProcessing(false);
            return;
          }
          const mergedPdf = await PDFDocument.create();
          for (let fi = 0; fi < files.length; fi++) {
            const buf = await files[fi].arrayBuffer();
            const pdfDoc = await PDFDocument.load(buf);
            const pages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
            pages.forEach(p => mergedPdf.addPage(p));
            setProgress(Math.round(((fi + 1) / files.length) * 80));
          }
          const bytes = await mergedPdf.save();
          const blob = pdfBlob(bytes);
          setResultBlobs([{ blob, name: 'merged.pdf' }]);
          setLog(lang === 'zh' ? `已合并 ${files.length} 个文件为一份 PDF。` : `Merged ${files.length} files into one PDF.`);
          setProgress(100);
        }
      }
      else if (toolSlug === 'pdf-rotator') {
        const file = files[0];
        const buf = await file.arrayBuffer();
        setProgress(20);
        const pdfDoc = await PDFDocument.load(buf);
        setProgress(50);
        const angle = parseInt(param) || 90;
        const rotation = angle as 0 | 90 | 180 | 270;
        const pages = pdfDoc.getPages();
        for (const page of pages) {
          page.setRotation({ angle: page.getRotation().angle + rotation, type: 'degrees' as any });
        }
        setProgress(80);
        const bytes = await pdfDoc.save();
        const blob = pdfBlob(bytes);
        const base = file.name.replace(/\.pdf$/i, '');
        setResultBlobs([{ blob, name: base + `_rotated${angle}.pdf` }]);
        setLog(lang === 'zh' ? `已将全部 ${pages.length} 页旋转 ${angle}°。` : `Rotated ${pages.length} pages by ${angle}°.`);
        setProgress(100);
      }
      else if (toolSlug === 'pdf-text-extractor') {
        const file = files[0];
        const buf = new Uint8Array(await file.arrayBuffer()).buffer;
        setProgress(10);
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        const totalPages = pdf.numPages;
        let fullText = '';

        for (let i = 1; i <= totalPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const text = content.items
            .map(item => {
              const str = (item as any).str;
              return typeof str === 'string' ? str : '';
            })
            .filter(Boolean)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          fullText += (param === 'json' ? `--- Page ${i} ---\n` : '') + text + '\n\n';
          setProgress(Math.round((i / totalPages) * 90));
        }

        let blob: Blob;
        let fname: string;
        if (param === 'json') {
          const jsonData = { filename: file.name, totalPages, extractedAt: new Date().toISOString(), text: fullText.trim() };
          blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
          fname = file.name.replace(/\.pdf$/i, '') + '_text.json';
        } else {
          blob = new Blob([fullText.trim()], { type: 'text/plain;charset=utf-8' });
          fname = file.name.replace(/\.pdf$/i, '') + '_text.txt';
        }
        setResultBlobs([{ blob, name: fname }]);
        setLog(lang === 'zh' ? `提取了 ${totalPages} 页的文本内容。` : `Extracted text from ${totalPages} pages.`);
        setProgress(100);
      }
      else if (toolSlug === 'pdf-to-image') {
        const file = files[0];
        const buf = new Uint8Array(await file.arrayBuffer()).buffer;
        setProgress(10);
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        const page = await pdf.getPage(1);
        const scale = 2;
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: ctx, viewport }).promise;
        setProgress(70);

        const format = param === 'jpg' ? 'image/jpeg' : 'image/png';
        const quality = param === 'jpg' ? 0.9 : undefined;
        const blob: Blob = await new Promise((resolve, reject) => {
          canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Canvas export failed'))), format, quality);
        });

        setProgress(90);
        const ext = param === 'jpg' ? '.jpg' : '.png';
        setResultBlobs([{ blob, name: file.name.replace(/\.pdf$/i, '') + '_page1' + ext }]);
        const total = pdf.numPages;
        setLog(total > 1
          ? (lang === 'zh' ? `已转换第1页（共 ${total} 页），当前仅支持转换第1页。` : `Converted page 1 of ${total}. PDF to image supports page 1.`)
          : (lang === 'zh' ? `PDF 共 1 页，已转换完成。` : `PDF has 1 page, converted.`));
        setProgress(100);
      }
    } catch (err: any) {
      console.error('PdfTool error:', err);
      setError(err?.message || ( _(lang, 'Processing error.') ));
    }
    setProcessing(false);
  }

  function handleDownloadAll() {
    resultBlobs.forEach(({ blob, name }) => downloadBlob(blob, name));
  }

  function handleDownloadSingle(blob: Blob, name: string) {
    downloadBlob(blob, name);
  }

  function clearAll() {
    setFiles([]);
    setResultBlobs([]);
    setError('');
    setLog('');
    setProgress(0);
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{config.title}</h3>

      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: dragOver ? '2px dashed var(--color-primary)' : '2px dashed var(--color-border)',
          borderRadius: 'var(--radius-md)', padding: 'var(--spacing-xl)',
          textAlign: 'center', cursor: 'pointer',
          background: dragOver ? 'var(--color-primary-light)' : 'var(--color-bg)',
          transition: 'all 0.2s', marginBottom: 'var(--spacing-md)',
        }}
      >
        <input ref={fileInputRef} type="file" accept=".pdf,application/pdf" multiple={config.multipleFiles} onChange={onFileChange} style={{ display: 'none' }} />
        <div style={{ fontSize: '2rem', marginBottom: 'var(--spacing-sm)' }}>⬆️</div>
        <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>{config.inputText}</div>
      </div>

      {files.length > 0 && (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          {files.map((file, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--spacing-xs)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>📄 {file.name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{formatSize(file.size)}</span>
              </div>
              <button onClick={() => removeFile(idx)} style={{ background: 'var(--color-error)', color: '#fff', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700 }}>×</button>
            </div>
          ))}
          {files.length > 1 && <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>{_(lang, `${files.length} files`)}</div>}
        </div>
      )}

      {config.allowParam && config.paramOptions && (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{config.paramLabel}</label>
          <select value={param} onChange={e => setParam(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
            {config.paramOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
          {toolSlug === 'pdf-split-merge' && param === 'split' && (
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>
              { _(lang, 'Each page becomes its own PDF, packed into one ZIP. Multiple files are split together.') }
            </div>
          )}
          {toolSlug === 'pdf-split-merge' && param === 'merge' && (
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>
              { _(lang, 'Merge is selected by default. It needs at least 2 PDFs, copied in the order you added them.') }
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <button onClick={handleProcess} disabled={files.length === 0 || processing} style={{ flex: 1, padding: 'var(--spacing-sm)', background: files.length === 0 || processing ? 'var(--color-border)' : 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: files.length === 0 || processing ? 'not-allowed' : 'pointer', fontWeight: 600 }}>
          {processing ? config.processingLabel : config.actionLabel}
        </button>
        {files.length > 0 && (
          <button onClick={clearAll} disabled={processing} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'transparent', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', cursor: 'pointer' }}>
            { _(lang, 'Clear') }
          </button>
        )}
      </div>

      {error && <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-error-light)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-error)', color: 'var(--color-error)', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)' }}>⚠️ {error}</div>}

      {processing && (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <div style={{ height: '8px', background: 'var(--color-border)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: progress + '%', background: 'var(--color-primary)', borderRadius: '4px', transition: 'width 0.2s ease' }} />
          </div>
          <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>{progress}%</div>
        </div>
      )}

      {resultBlobs.length > 0 && (
        <div style={{ padding: 'var(--spacing-lg)', background: 'var(--color-success-light)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-success)' }}>
          <div style={{ fontWeight: 600, marginBottom: 'var(--spacing-sm)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
            <span style={{ color: 'var(--color-success)' }}>✅</span> {config.resultLabel} ({resultBlobs.length} { _(lang, 'files') })
          </div>
          {log && <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)', fontStyle: 'italic' }}>{log}</div>}

          {resultBlobs.length === 1 && (
            <button onClick={() => handleDownloadSingle(resultBlobs[0].blob, resultBlobs[0].name)} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-success)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>
              {_(lang, `Download ${resultBlobs[0].name}`)}
            </button>
          )}
          {resultBlobs.length > 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
              <button onClick={handleDownloadAll} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-success)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>
                {_(lang, `Download All (${resultBlobs.length} files)`)}
              </button>
              <div style={{ maxHeight: '140px', overflowY: 'auto', marginTop: 'var(--spacing-sm)' }}>
                {resultBlobs.map((r, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', fontSize: '0.85rem', borderBottom: '1px solid var(--color-border)' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>📄 {r.name} ({formatSize(r.blob.size)})</span>
                    <button onClick={() => handleDownloadSingle(r.blob, r.name)} style={{ fontSize: '0.8rem', color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer', padding: '2px 6px' }}>
                      { _(lang, '↓') }
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
