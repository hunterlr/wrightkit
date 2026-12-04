'use client';
/* eslint-disable @next/next/no-img-element -- images are dynamic blob URLs, can't use next/image */

import { _ } from '@/lib/i18n';
import { useState, useCallback, useEffect, useRef } from 'react';

interface Props { lang: string; toolSlug: string; }

/* ─── Shared utilities ─── */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) } : null;
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
    else if (max === gn) h = ((bn - rn) / d + 2) / 6;
    else h = ((rn - gn) / d + 4) / 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

/* ─── Shared UI pieces ─── */
const cardStyle: React.CSSProperties = {
  background: 'var(--color-card-bg)', border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)', marginTop: 'var(--spacing-md)',
};
const inputStyle: React.CSSProperties = {
  width: '100%', padding: 'var(--spacing-sm)',
  border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem',
};
const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem' };
const btnPrimary: React.CSSProperties = {
  padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff',
  border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem',
};
const btnSuccess: React.CSSProperties = { ...btnPrimary, background: 'var(--color-success)' };

function MyUploadArea({ lang, onFile }: { lang: string; onFile: (f: File) => void }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
      onDrop={e => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]); }}
      onClick={() => inputRef.current?.click()}
      style={{ border: '2px dashed ' + (dragOver ? 'var(--color-primary)' : 'var(--color-border)'), borderRadius: 'var(--radius-md)', padding: 'var(--spacing-xl)', textAlign: 'center', cursor: 'pointer', background: dragOver ? 'var(--color-primary-light)' : 'var(--color-bg)', transition: 'all 0.2s' }}>
      <input ref={inputRef} type="file" accept="image/*" onChange={e => { if (e.target.files?.[0]) onFile(e.target.files[0]); }} style={{ display: 'none' }} />
      <div style={{ fontSize: '2rem', marginBottom: 'var(--spacing-sm)' }}>📷</div>
      <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Click or drag image here')}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   IMAGE COMPRESSOR
   ═══════════════════════════════════════════════════════════════ */
function Compressor({ lang }: { lang: string }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState('');
  const [quality, setQuality] = useState(75);
  const [preview, setPreview] = useState<string | null>(null);
  const [origSize, setOrigSize] = useState(0);
  const [compSize, setCompSize] = useState(0);

  const compressIt = useCallback((image: HTMLImageElement, q: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
    canvas.getContext('2d')!.drawImage(image, 0, 0);
    canvas.toBlob(blob => {
      if (!blob) return;
      setCompSize(blob.size);
      setPreview(URL.createObjectURL(blob));
    }, 'image/jpeg', q / 100);
  }, []);

  async function handleFile(file: File) {
    setOrigSize(file.size);
    const loaded = await loadImage(file);
    setImg(loaded); setFileName(file.name);
    compressIt(loaded, quality);
  }

  function handleDownload() {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    canvas.toBlob(blob => {
      if (blob) downloadBlob(blob, 'compressed_' + fileName.replace(/\.[^.]+$/, '') + '.jpg');
    }, 'image/jpeg', quality / 100);
  }

  return (
    <div>
      <MyUploadArea lang={lang} onFile={handleFile} />
      {img && (
        <div style={{ ...cardStyle }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
              <div>
                <label style={labelStyle}>{_(lang, 'Quality')}: {quality}%</label>
                <input type="range" min="1" max="100" value={quality} onChange={e => { setQuality(+e.target.value); compressIt(img, +e.target.value); }} style={{ width: '100%' }} />
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                <span>{_(lang, 'Original')}: {formatBytes(origSize)}</span><span>→</span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{_(lang, 'Compressed')}: {formatBytes(compSize)}</span>
                <span style={{ color: 'var(--color-success)' }}>({origSize > 0 ? Math.round((1 - compSize / origSize) * 100) : 0}%)</span>
              </div>
            </div>
            {preview && <img src={preview} alt="preview" loading="lazy" style={{ maxWidth: '100%', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />}
                        <button onClick={handleDownload} style={btnSuccess}>{_(lang, 'Download Compressed')}</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   IMAGE RESIZER
   ═══════════════════════════════════════════════════════════════ */
function Resizer({ lang }: { lang: string }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState('');
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockRatio, setLockRatio] = useState(true);
  const [ratio, setRatio] = useState(1);
  const [preview, setPreview] = useState<string | null>(null);

  async function handleFile(file: File) {
    const loaded = await loadImage(file);
    setImg(loaded); setFileName(file.name);
    setWidth(loaded.naturalWidth); setHeight(loaded.naturalHeight);
    setRatio(loaded.naturalWidth / loaded.naturalHeight);
    setPreview(loaded.src);
  }
  const updateWidth = (w: number) => { setWidth(w); if (lockRatio) setHeight(Math.round(w / ratio)); };
  const updateHeight = (h: number) => { setHeight(h); if (lockRatio) setWidth(Math.round(h * ratio)); };

  function handleResize() {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
    canvas.toBlob(b => { if (b) setPreview(URL.createObjectURL(b)); }, 'image/png');
  }
  function handleDownload() {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
    canvas.toBlob(b => { if (b) downloadBlob(b, 'resized_' + fileName.replace(/\.[^.]+$/, '') + '.png'); }, 'image/png');
  }

  return (
    <div>
      <MyUploadArea lang={lang} onFile={handleFile} />
      {img && (
        <div style={{ ...cardStyle }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 'var(--spacing-md)', alignItems: 'end' }}>
              <div><label style={labelStyle}>{_(lang, 'Width (px)')}</label><input type="number" value={width} onChange={e => updateWidth(+e.target.value)} style={inputStyle} /></div>
              <div><label style={labelStyle}>{_(lang, 'Height (px)')}</label><input type="number" value={height} onChange={e => updateHeight(+e.target.value)} style={inputStyle} /></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.875rem' }}><input type="checkbox" checked={lockRatio} onChange={e => setLockRatio(e.target.checked)} />{_(lang, 'Lock Ratio')}</label>
            </div>
            <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
              <button onClick={handleResize} style={btnPrimary}>{_(lang, 'Preview')}</button>
              <button onClick={handleDownload} style={btnSuccess}>{_(lang, 'Download')}</button>
            </div>
            {preview && <img src={preview} alt="preview" loading="lazy" style={{ maxWidth: '100%', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   IMAGE CROPPER
   ═══════════════════════════════════════════════════════════════ */
function Cropper({ lang }: { lang: string }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState('');
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 100, h: 100 });
  const [preview, setPreview] = useState<string | null>(null);

  async function handleFile(file: File) {
    const loaded = await loadImage(file);
    setImg(loaded); setFileName(file.name);
    setCrop({ x: 0, y: 0, w: loaded.naturalWidth, h: loaded.naturalHeight });
    setPreview(loaded.src);
  }
  function handleCrop() {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = crop.w; canvas.height = crop.h;
    canvas.getContext('2d')!.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
    canvas.toBlob(b => { if (b) setPreview(URL.createObjectURL(b)); }, 'image/png');
  }
  function handleDownload() {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = crop.w; canvas.height = crop.h;
    canvas.getContext('2d')!.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
    canvas.toBlob(b => { if (b) downloadBlob(b, 'cropped_' + fileName.replace(/\.[^.]+$/, '') + '.png'); }, 'image/png');
  }

  return (
    <div>
      <MyUploadArea lang={lang} onFile={handleFile} />
      {img && (
        <div style={{ ...cardStyle }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
              <div><label style={labelStyle}>{_(lang, 'X')}</label><input type="number" value={crop.x} onChange={e => setCrop({ ...crop, x: +e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>{_(lang, 'Y')}</label><input type="number" value={crop.y} onChange={e => setCrop({ ...crop, y: +e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>{_(lang, 'Width')}</label><input type="number" value={crop.w} onChange={e => setCrop({ ...crop, w: +e.target.value })} style={inputStyle} /></div>
              <div><label style={labelStyle}>{_(lang, 'Height')}</label><input type="number" value={crop.h} onChange={e => setCrop({ ...crop, h: +e.target.value })} style={inputStyle} /></div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
              <button onClick={handleCrop} style={btnPrimary}>{_(lang, 'Preview')}</button>
              <button onClick={handleDownload} style={btnSuccess}>{_(lang, 'Download')}</button>
            </div>
            {preview && <img src={preview} alt="preview" loading="lazy" style={{ maxWidth: '100%', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   IMAGE CONVERTER
   ═══════════════════════════════════════════════════════════════ */
function Converter({ lang }: { lang: string }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState('');
  const [format, setFormat] = useState('jpeg');
  const [quality, setQuality] = useState(90);
  const [preview, setPreview] = useState<string | null>(null);

  async function handleFile(file: File) {
    const loaded = await loadImage(file);
    setImg(loaded); setFileName(file.name); setPreview(loaded.src);
  }
  const mimeFor = (f: string) => 'image/' + (f === 'jpg' ? 'jpeg' : f);
  function handleConvert() {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    canvas.toBlob(b => { if (b) setPreview(URL.createObjectURL(b)); }, mimeFor(format), quality / 100);
  }
  function handleDownload() {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    canvas.toBlob(b => { if (b) downloadBlob(b, 'converted_' + fileName.replace(/\.[^.]+$/, '') + '.' + (format === 'jpeg' ? 'jpg' : format)); }, mimeFor(format), quality / 100);
  }

  return (
    <div>
      <MyUploadArea lang={lang} onFile={handleFile} />
      {img && (
        <div style={{ ...cardStyle }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
              <div>
                <label style={labelStyle}>{_(lang, 'Output Format')}</label>
                <select value={format} onChange={e => setFormat(e.target.value)} style={inputStyle}>
                  <option value="jpeg">JPEG</option><option value="png">PNG</option><option value="webp">WebP</option>
                </select>
              </div>
              {format !== 'png' && <div>
                <label style={labelStyle}>{_(lang, 'Quality')}: {quality}%</label>
                <input type="range" min="1" max="100" value={quality} onChange={e => setQuality(+e.target.value)} style={{ width: '100%' }} />
              </div>}
            </div>
            <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
              <button onClick={handleConvert} style={btnPrimary}>{_(lang, 'Preview')}</button>
              <button onClick={handleDownload} style={btnSuccess}>{_(lang, 'Download')}</button>
            </div>
            {preview && <img src={preview} alt="preview" loading="lazy" style={{ maxWidth: '100%', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   IMAGE WATERMARK  — fixed: position + rotation via useEffect
   ═══════════════════════════════════════════════════════════════ */
function Watermarker({ lang }: { lang: string }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState('');
  const [text, setText] = useState('Watermark');
  const [opacity, setOpacity] = useState(50);
  const [fontSize, setFontSize] = useState(32);
  const [color, setColor] = useState('#ffffff');
  const [position, setPosition] = useState('bottom-right');
  const [rotation, setRotation] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);

  async function handleFile(file: File) {
    const loaded = await loadImage(file);
    setImg(loaded); setFileName(file.name);
  }

  // Use useEffect to trigger watermark whenever params change
  useEffect(() => {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    ctx.save();
    ctx.globalAlpha = opacity / 100;
    ctx.fillStyle = color;
    ctx.font = fontSize + 'px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width;
    const margin = 30;
    const posMap: Record<string, { x: number; y: number }> = {
      'top-left': { x: margin + tw / 2, y: margin + fontSize / 2 },
      'top-center': { x: canvas.width / 2, y: margin + fontSize / 2 },
      'top-right': { x: canvas.width - margin - tw / 2, y: margin + fontSize / 2 },
      'middle-left': { x: margin + tw / 2, y: canvas.height / 2 },
      'center': { x: canvas.width / 2, y: canvas.height / 2 },
      'middle-right': { x: canvas.width - margin - tw / 2, y: canvas.height / 2 },
      'bottom-left': { x: margin + tw / 2, y: canvas.height - margin - fontSize / 2 },
      'bottom-center': { x: canvas.width / 2, y: canvas.height - margin - fontSize / 2 },
      'bottom-right': { x: canvas.width - margin - tw / 2, y: canvas.height - margin - fontSize / 2 },
    };
    const pos = posMap[position] || posMap['bottom-right'];
    ctx.translate(pos.x, pos.y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.fillText(text, 0, 0);
    ctx.restore();
    canvas.toBlob(b => { if (b) setPreview(URL.createObjectURL(b)); }, 'image/png');
  }, [img, text, opacity, fontSize, color, position, rotation]);

  function handleDownload() {
    if (!img) return;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    ctx.save();
    ctx.globalAlpha = opacity / 100;
    ctx.fillStyle = color;
    ctx.font = fontSize + 'px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width;
    const margin = 30;
    const posMap: Record<string, { x: number; y: number }> = {
      'top-left': { x: margin + tw / 2, y: margin + fontSize / 2 },
      'top-center': { x: canvas.width / 2, y: margin + fontSize / 2 },
      'top-right': { x: canvas.width - margin - tw / 2, y: margin + fontSize / 2 },
      'middle-left': { x: margin + tw / 2, y: canvas.height / 2 },
      'center': { x: canvas.width / 2, y: canvas.height / 2 },
      'middle-right': { x: canvas.width - margin - tw / 2, y: canvas.height / 2 },
      'bottom-left': { x: margin + tw / 2, y: canvas.height - margin - fontSize / 2 },
      'bottom-center': { x: canvas.width / 2, y: canvas.height - margin - fontSize / 2 },
      'bottom-right': { x: canvas.width - margin - tw / 2, y: canvas.height - margin - fontSize / 2 },
    };
    const pos = posMap[position] || posMap['bottom-right'];
    ctx.translate(pos.x, pos.y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.fillText(text, 0, 0);
    ctx.restore();
    canvas.toBlob(b => { if (b) downloadBlob(b, 'watermarked_' + fileName.replace(/\.[^.]+$/, '') + '.png'); }, 'image/png');
  }

  return (
    <div>
      <MyUploadArea lang={lang} onFile={handleFile} />
      {img && (
        <div style={{ ...cardStyle }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
            <div><label style={labelStyle}>{_(lang, 'Watermark Text')}</label><input type="text" value={text} onChange={e => { setText(e.target.value); }} style={inputStyle} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--spacing-md)' }}>
              <div><label style={labelStyle}>{_(lang, 'Font Size')}: {fontSize}px</label><input type="range" min="12" max="80" value={fontSize} onChange={e => { setFontSize(+e.target.value); }} style={{ width: '100%' }} /></div>
              <div><label style={labelStyle}>{_(lang, 'Opacity')}: {opacity}%</label><input type="range" min="5" max="100" value={opacity} onChange={e => { setOpacity(+e.target.value); }} style={{ width: '100%' }} /></div>
              <div><label style={labelStyle}>{_(lang, 'Color')}</label><input type="color" value={color} onChange={e => { setColor(e.target.value); }} style={{ width: '100%', height: '40px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }} /></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
              <div>
                <label style={labelStyle}>{_(lang, 'Position')}</label>
                <select value={position} onChange={e => { setPosition(e.target.value); }} style={inputStyle}>
                  <option value="top-left">{_(lang, 'Top Left')}</option>
                  <option value="top-center">{_(lang, 'Top Center')}</option>
                  <option value="top-right">{_(lang, 'Top Right')}</option>
                  <option value="middle-left">{_(lang, 'Middle Left')}</option>
                  <option value="center">{_(lang, 'Center')}</option>
                  <option value="middle-right">{_(lang, 'Middle Right')}</option>
                  <option value="bottom-left">{_(lang, 'Bottom Left')}</option>
                  <option value="bottom-center">{_(lang, 'Bottom Center')}</option>
                  <option value="bottom-right">{_(lang, 'Bottom Right')}</option>
                </select>
              </div>
              <div><label style={labelStyle}>{_(lang, 'Rotation')}: {rotation}°</label><input type="range" min="-90" max="90" value={rotation} onChange={e => { setRotation(+e.target.value); }} style={{ width: '100%' }} /></div>
            </div>
            <button onClick={handleDownload} style={btnSuccess}>{_(lang, 'Download Watermarked')}</button>
            {preview && <img src={preview} alt="preview" loading="lazy" style={{ maxWidth: '100%', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   IMAGE COLOR PALETTE
   ═══════════════════════════════════════════════════════════════ */
function ColorPalette({ lang }: { lang: string }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [palette, setPalette] = useState<string[]>([]);
  const [paletteSize, setPaletteSize] = useState(8);

  async function handleFile(file: File) {
    const loaded = await loadImage(file);
    setImg(loaded); setPreview(loaded.src); setPicked(null);
    generatePalette(loaded);
  }
  function generatePalette(image: HTMLImageElement) {
    const canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    canvas.getContext('2d')!.drawImage(image, 0, 0, 64, 64);
    const data = canvas.getContext('2d')!.getImageData(0, 0, 64, 64).data;
    const colorCount: Record<string, number> = {};
    for (let i = 0; i < data.length; i += 4) {
      const key = `${Math.round(data[i] / 32) * 32},${Math.round(data[i + 1] / 32) * 32},${Math.round(data[i + 2] / 32) * 32}`;
      colorCount[key] = (colorCount[key] || 0) + 1;
    }
    const sorted = Object.entries(colorCount).sort((a, b) => b[1] - a[1]);
    setPalette(sorted.slice(0, paletteSize).map(([k]) => {
      const [r, g, b] = k.split(',').map(Number);
      return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
    }));
  }
  function pickColor(e: React.MouseEvent<HTMLImageElement>) {
    const target = e.currentTarget;
    const canvas = document.createElement('canvas');
    canvas.width = target.naturalWidth; canvas.height = target.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(target, 0, 0);
    const rect = target.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (target.naturalWidth / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (target.naturalHeight / rect.height));
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    setPicked('#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''));
  }

  return (
    <div>
      <MyUploadArea lang={lang} onFile={handleFile} />
      {img && preview && (
        <div style={{ ...cardStyle }}>
          <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Click image to pick a color')}</p>
            <img src={preview} alt="uploaded" loading="lazy" onClick={pickColor} style={{ maxWidth: '100%', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', cursor: 'crosshair' }} />
            {picked && (
              <div style={{ display: 'grid', gridTemplateColumns: '48px 1fr', gap: 'var(--spacing-md)', alignItems: 'center', padding: 'var(--spacing-sm)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', background: picked, border: '1px solid var(--color-border)' }} />
                <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap', fontSize: '0.875rem', fontFamily: 'monospace' }}>
                  <code style={{ cursor: 'pointer' }} onClick={() => navigator.clipboard.writeText(picked)}>{picked}</code>
                  {(() => { const rgb = hexToRgb(picked); if (!rgb) return null; const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b); return (<><code>rgb({rgb.r},{rgb.g},{rgb.b})</code><code>hsl({hsl.h},{hsl.s}%,{hsl.l}%)</code></>); })()}
                </div>
              </div>
            )}
            <div><label style={labelStyle}>{_(lang, 'Palette Size')}: {paletteSize}</label><input type="range" min="4" max="16" value={paletteSize} onChange={e => { setPaletteSize(+e.target.value); if (img) generatePalette(img); }} style={{ width: '100%' }} /></div>
            {palette.length > 0 && (
              <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                {palette.map((c, i) => (
                  <div key={i} onClick={() => navigator.clipboard.writeText(c)} style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', background: c, border: '1px solid var(--color-border)', cursor: 'pointer', position: 'relative' }} title={c}>
                    <span style={{ position: 'absolute', bottom: -18, left: '50%', transform: 'translateX(-50%)', fontSize: '0.65rem', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{c}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   2048 GAME  — fixed: correct direction mapping + animations
   ═══════════════════════════════════════════════════════════════ */
type Grid2048 = number[][];

function emptyGrid2048(): Grid2048 { return Array.from({ length: 4 }, () => Array(4).fill(0)); }

function spawnTile2048(grid: Grid2048): Grid2048 {
  const empty: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (grid[r][c] === 0) empty.push([r, c]);
  if (empty.length === 0) return grid;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const g = grid.map(row => [...row]);
  g[r][c] = Math.random() < 0.9 ? 2 : 4;
  return g;
}

// Slide a single row LEFT (remove zeros, merge adjacent equals, pad right)
function slideRowLeft(row: number[]): { row: number[]; score: number } {
  const r = row.filter(v => v !== 0);
  let s = 0;
  for (let i = 0; i < r.length - 1; i++) {
    if (r[i] === r[i + 1]) { r[i] *= 2; s += r[i]; r.splice(i + 1, 1); }
  }
  while (r.length < 4) r.push(0);
  return { row: r, score: s };
}

// Slide a single row RIGHT (reverse, slide left, reverse back)
function slideRowRight(row: number[]): { row: number[]; score: number } {
  const reversed = [...row].reverse();
  const res = slideRowLeft(reversed);
  return { row: res.row.reverse(), score: res.score };
}

// Extract column from grid
function getCol(grid: Grid2048, c: number): number[] {
  return [grid[0][c], grid[1][c], grid[2][c], grid[3][c]];
}

// Set column in grid
function setCol(grid: Grid2048, c: number, col: number[]): Grid2048 {
  const g = grid.map(r => [...r]);
  for (let r = 0; r < 4; r++) g[r][c] = col[r];
  return g;
}

// Slide UP: each column slides up (toward row 0)
function moveUp(grid: Grid2048): { grid: Grid2048; score: number; moved: boolean } {
  let g = grid.map(r => [...r]);
  let score = 0, moved = false;
  for (let c = 0; c < 4; c++) {
    const col = getCol(grid, c);
    const before = col.join(',');
    const res = slideRowLeft(col);
    if (before !== res.row.join(',')) moved = true;
    score += res.score;
    g = setCol(g, c, res.row);
  }
  return { grid: g, score, moved };
}

// Slide DOWN: each column slides down (toward row 3)
function moveDown(grid: Grid2048): { grid: Grid2048; score: number; moved: boolean } {
  let g = grid.map(r => [...r]);
  let score = 0, moved = false;
  for (let c = 0; c < 4; c++) {
    const col = getCol(grid, c);
    const before = col.join(',');
    const res = slideRowRight(col);
    if (before !== res.row.join(',')) moved = true;
    score += res.score;
    g = setCol(g, c, res.row);
  }
  return { grid: g, score, moved };
}

// Slide LEFT: each row slides left
function moveLeft(grid: Grid2048): { grid: Grid2048; score: number; moved: boolean } {
  let g = grid.map(r => [...r]);
  let score = 0, moved = false;
  for (let r = 0; r < 4; r++) {
    const before = grid[r].join(',');
    const res = slideRowLeft(grid[r]);
    g[r] = res.row;
    score += res.score;
    if (before !== g[r].join(',')) moved = true;
  }
  return { grid: g, score, moved };
}

// Slide RIGHT: each row slides right
function moveRight(grid: Grid2048): { grid: Grid2048; score: number; moved: boolean } {
  let g = grid.map(r => [...r]);
  let score = 0, moved = false;
  for (let r = 0; r < 4; r++) {
    const before = grid[r].join(',');
    const res = slideRowRight(grid[r]);
    g[r] = res.row;
    score += res.score;
    if (before !== g[r].join(',')) moved = true;
  }
  return { grid: g, score, moved };
}

function moveDir2048(grid: Grid2048, dir: 'up' | 'down' | 'left' | 'right'): { grid: Grid2048; score: number; moved: boolean } {
  switch (dir) {
    case 'up': return moveUp(grid);
    case 'down': return moveDown(grid);
    case 'left': return moveLeft(grid);
    case 'right': return moveRight(grid);
  }
}

function canMove2048(grid: Grid2048): boolean {
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    if (grid[r][c] === 0) return true;
    if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
    if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
  }
  return false;
}

const tileColors: Record<number, string> = {
  0: '#cdc1b4', 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563',
  32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61',
  512: '#edc850', 1024: '#edc53f', 2048: '#edc22e'
};

function Game2048Inner({ lang }: { lang: string }) {
  // Start empty and spawn the opening tiles after mount: a random board rendered during
  // SSR cannot match the client's first render (React hydration text mismatch).
  const [grid, setGrid] = useState<Grid2048>(emptyGrid2048);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [won, setWon] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => {
    setGrid(g => (g.some(row => row.some(v => v !== 0)) ? g : spawnTile2048(spawnTile2048(emptyGrid2048()))));
  }, []);

  const reset = () => { setGrid(spawnTile2048(spawnTile2048(emptyGrid2048()))); setScore(0); setWon(false); setOver(false); };

  const handleMove = useCallback((dir: 'up' | 'down' | 'left' | 'right') => {
    setGrid(prev => {
      const res = moveDir2048(prev, dir);
      if (!res.moved) return prev;
      const ng = spawnTile2048(res.grid);
      setScore(s => { const ns = s + res.score; if (ns > best) setBest(ns); return ns; });
      if (!won && ng.some(r => r.some(v => v === 2048))) setWon(true);
      if (!canMove2048(ng)) setOver(true);
      return ng;
    });
  }, [won, best]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const map: Record<string, 'up' | 'down' | 'left' | 'right'> = {
        ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
        w: 'up', s: 'down', a: 'left', d: 'right'
      };
      const dir = map[e.key];
      if (dir) { e.preventDefault(); handleMove(dir); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleMove]);

  // Touch: a short drag across the board counts as one move. The board sets
  // touch-action:none, so a gesture that starts on it never scrolls the page.
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const onBoardTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    swipeStart.current = { x: t.clientX, y: t.clientY };
  };
  const onBoardTouchEnd = (e: React.TouchEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? 'right' : 'left');
    else handleMove(dy > 0 ? 'down' : 'up');
  };

  return (
    <div style={{ ...cardStyle, padding: 'var(--spacing-lg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
        <h3 style={{ margin: 0 }}>2048</h3>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <span style={{ background: 'var(--color-primary-light)', padding: '4px 12px', borderRadius: 'var(--radius-sm)', fontWeight: 600, fontSize: '0.875rem' }}>Score: {score}</span>
          <span style={{ background: 'var(--color-bg)', padding: '4px 12px', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>Best: {best}</span>
        </div>
      </div>
      <div
        onTouchStart={onBoardTouchStart}
        onTouchEnd={onBoardTouchEnd}
        data-game-grid="2048"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px', width: '100%', maxWidth: 312, margin: '0 auto var(--spacing-md)', touchAction: 'none', WebkitUserSelect: 'none', userSelect: 'none' }}
      >
        {grid.flat().map((v, i) => (
          <div key={i} style={{
            width: '100%', aspectRatio: '1 / 1', background: tileColors[v] || '#3c3a32',
            borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: v > 100 ? '1.1rem' : '1.4rem',
            color: v <= 2 ? '#776e65' : '#fff',
            transition: 'transform 0.12s ease',
          }}>{v || ''}</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', justifyContent: 'center', flexWrap: 'wrap' }} data-game-pad="2048">
        <button onClick={() => handleMove('up')} aria-label={_(lang, 'Move up')} style={{ ...btnPrimary, minWidth: 44, minHeight: 44 }}>↑</button>
        <button onClick={() => handleMove('left')} aria-label={_(lang, 'Move left')} style={{ ...btnPrimary, minWidth: 44, minHeight: 44 }}>←</button>
        <button onClick={() => handleMove('down')} aria-label={_(lang, 'Move down')} style={{ ...btnPrimary, minWidth: 44, minHeight: 44 }}>↓</button>
        <button onClick={() => handleMove('right')} aria-label={_(lang, 'Move right')} style={{ ...btnPrimary, minWidth: 44, minHeight: 44 }}>→</button>
        <button onClick={reset} style={{ ...btnPrimary, background: 'var(--color-secondary)' }}>{_(lang, 'Reset')}</button>
      </div>
      {(won || over) && (
        <p style={{ marginTop: 'var(--spacing-md)', color: over ? 'var(--color-error)' : 'var(--color-success)', fontWeight: 600, textAlign: 'center' }}>
          {won ? (_(lang, '🎉 You Won!')) : (_(lang, 'Game Over'))}
        </p>
      )}
      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-sm)', textAlign: 'center' }}>
        {_(lang, 'Arrow keys / WASD / Tap buttons')}
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MINESWEEPER  — fixed: proper flag display + timer
   ═══════════════════════════════════════════════════════════════ */
type Diff = 'easy' | 'medium' | 'hard';
const diffs: Record<Diff, { rows: number; cols: number; mines: number }> = {
  easy: { rows: 9, cols: 9, mines: 10 }, medium: { rows: 12, cols: 12, mines: 30 }, hard: { rows: 16, cols: 16, mines: 60 },
};
interface MSCell { mine: boolean; revealed: boolean; flagged: boolean; adj: number; }

function createBoard(rows: number, cols: number, mines: number): MSCell[][] {
  const b = Array.from({ length: rows }, () => Array.from({ length: cols }, (): MSCell => ({ mine: false, revealed: false, flagged: false, adj: 0 })));
  let placed = 0;
  while (placed < mines) { const r = Math.floor(Math.random() * rows), c = Math.floor(Math.random() * cols); if (!b[r][c].mine) { b[r][c].mine = true; placed++; } }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (b[r][c].mine) continue;
    let n = 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && b[nr][nc].mine) n++; }
    b[r][c].adj = n;
  }
  return b;
}
function revealAllM(b: MSCell[][]): MSCell[][] { return b.map(row => row.map(c => ({ ...c, revealed: true }))); }
function emptyBoard(rows: number, cols: number): MSCell[][] {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, (): MSCell => ({ mine: false, revealed: false, flagged: false, adj: 0 })));
}
function floodM(b: MSCell[][], r: number, c: number): MSCell[][] {
  const rows = b.length, cols = b[0].length;
  const nb = b.map(row => row.map(c2 => ({ ...c2 })));
  const stack: [number, number][] = [[r, c]];
  while (stack.length > 0) { const [cr, cc] = stack.pop()!; if (cr < 0 || cr >= rows || cc < 0 || cc >= cols || nb[cr][cc].revealed || nb[cr][cc].flagged) continue; nb[cr][cc].revealed = true; if (nb[cr][cc].adj === 0 && !nb[cr][cc].mine) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) stack.push([cr + dr, cc + dc]); }
  return nb;
}

function MinesweeperInner({ lang }: { lang: string }) {
  const [diff, setDiff] = useState<Diff>('easy');
  const d = diffs[diff];
  // Start from a deterministic empty board and lay the mines after mount: a random
  // board rendered during SSR cannot match the client's first render. Mines are
  // still fixed before the first click, so there is no first-click protection.
  const [board, setBoard] = useState<MSCell[][]>(() => emptyBoard(d.rows, d.cols));
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const [flags, setFlags] = useState(0);
  const [time, setTime] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    setBoard(b => (b.some(row => row.some(c => c.mine)) ? b : createBoard(diffs.easy.rows, diffs.easy.cols, diffs.easy.mines)));
  }, []);

  useEffect(() => { if (!started || over || won) return; const id = setInterval(() => setTime(t => t + 1), 1000); return () => clearInterval(id); }, [started, over, won]);

  const newGame = (df: Diff) => {
    const cfg = diffs[df]; setDiff(df); setBoard(createBoard(cfg.rows, cfg.cols, cfg.mines));
    setOver(false); setWon(false); setFlags(0); setTime(0); setStarted(false);
  };

  // Long press (~450ms) flags a cell on touch and pen; a short tap still reveals.
  // The flag is placed from a timer, and the click that follows the release is
  // swallowed by longPressed, so one gesture never does both.
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);
  const touchActive = useRef(false);
  const touchEndTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearPressTimer = () => { if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null; } };

  const leftClick = useCallback((r: number, c: number) => {
    if (over || won || !board.length || board[r][c].revealed || board[r][c].flagged) return;
    if (!started) setStarted(true);
    if (board[r][c].mine) { setBoard(revealAllM(board)); setOver(true); return; }
    const nb = floodM(board, r, c); setBoard(nb);
    if (nb.every(row => row.every(c2 => c2.revealed || c2.mine))) setWon(true);
  }, [board, over, won, started]);
  const toggleFlag = useCallback((r: number, c: number) => {
    if (over || won || !board.length || board[r][c].revealed) return;
    const nb = board.map(row => row.map(c2 => ({ ...c2 })));
    nb[r][c].flagged = !nb[r][c].flagged; setBoard(nb);
    setFlags(nb.flat().filter(c2 => c2.flagged).length);
  }, [board, over, won]);
  const rightClick = useCallback((e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault(); e.stopPropagation();
    // A long press on a touch screen also fires contextmenu; the pointer handler
    // already placed the flag, so ignore this one instead of toggling it back.
    if (touchActive.current) return;
    toggleFlag(r, c);
  }, [toggleFlag]);

  const onCellPointerDown = (e: React.PointerEvent, r: number, c: number) => {
    if (e.pointerType === 'mouse') return;
    touchActive.current = true;
    if (touchEndTimer.current) clearTimeout(touchEndTimer.current);
    longPressed.current = false;
    clearPressTimer();
    pressTimer.current = setTimeout(() => { longPressed.current = true; toggleFlag(r, c); }, 450);
  };
  const endTouch = () => {
    clearPressTimer();
    touchActive.current = false;
    if (touchEndTimer.current) clearTimeout(touchEndTimer.current);
    touchEndTimer.current = setTimeout(() => { longPressed.current = false; }, 700);
  };
  const onCellClick = (r: number, c: number) => {
    if (longPressed.current) { longPressed.current = false; return; }
    leftClick(r, c);
  };

  const numColors = ['', '#1976d2', '#388e3c', '#d32f2f', '#7b1fa2', '#ff8f00', '#00796b', '#455a64', '#212121'];
  const cellSize = diff === 'hard' ? 22 : 28;
  return (
    <div style={{ ...cardStyle, padding: 'var(--spacing-lg)' }}>
      <h3 style={{ marginTop: 0 }}>{ _(lang, 'Minesweeper') }</h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
        {(['easy', 'medium', 'hard'] as Diff[]).map(df => (
          <button key={df} onClick={() => newGame(df)} style={{ padding: 'var(--spacing-xs) var(--spacing-md)', border: diff === df ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: diff === df ? 'var(--color-primary-light)' : 'var(--color-bg)', cursor: 'pointer', fontSize: '0.875rem' }}>
            {df === 'easy' ? ( _(lang, 'Easy') ) : df === 'medium' ? ( _(lang, 'Medium') ) : ( _(lang, 'Hard') )}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-sm)', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
        <span>💣 {d.mines - flags}</span><span>⏱ {time}s</span>
      </div>
      <div data-game-grid="minesweeper" style={{ display: 'grid', gridTemplateColumns: `repeat(${d.cols}, minmax(0, 1fr))`, gap: '1px', width: '100%', maxWidth: d.cols * cellSize + d.cols - 1, margin: '0 auto var(--spacing-md)' }}>
        {board.map((row, r) => row.map((c, ci) => (
          <div key={`${r}-${ci}`}
            onClick={() => onCellClick(r, ci)}
            onContextMenu={(e: React.MouseEvent) => rightClick(e, r, ci)}
            onPointerDown={(e: React.PointerEvent) => onCellPointerDown(e, r, ci)}
            onPointerUp={endTouch}
            onPointerCancel={endTouch}
            data-ms-cell={`${r}-${ci}`}
            style={{
              width: '100%', aspectRatio: '1 / 1',
              background: c.revealed ? (c.mine ? 'var(--color-error)' : '#e0e0e0') : '#9e9e9e',
              border: c.revealed ? '1px solid #ccc' : '2px outset #ccc',
              borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.85rem',
              color: c.flagged ? '#d32f2f' : c.revealed && c.adj > 0 ? numColors[c.adj] : '#333',
              cursor: c.revealed ? 'default' : 'pointer',
              userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'manipulation',
            }}>
            {c.flagged ? '🚩' : c.revealed && c.mine ? '💣' : c.revealed && c.adj > 0 ? c.adj : ''}
          </div>
        )))}
      </div>
      {(over || won) && (
        <p style={{ textAlign: 'center', fontWeight: 600, color: won ? 'var(--color-success)' : 'var(--color-error)' }}>
          {won ? ( _(lang, '🎉 Cleared!') ) : ( _(lang, '💥 Game Over') )}
        </p>
      )}
      <button onClick={() => newGame(diff)} style={btnPrimary}>{ _(lang, 'New Game') }</button>
      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-sm)' }}>{ _(lang, 'Left-click reveal, right-click flag') }</p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DISPATCHER
   ═══════════════════════════════════════════════════════════════ */
const TOOLS: Record<string, React.FC<{ lang: string }>> = {
  'image-compressor': Compressor,
  'image-resizer': Resizer,
  'image-cropper': Cropper,
  'image-converter': Converter,
  'image-watermark': Watermarker,
  'image-color-palette': ColorPalette,
  '2048-game': Game2048Inner,
  'minesweeper': MinesweeperInner,
};

export default function ImageTool({ lang, toolSlug }: Props) {
  const Component = TOOLS[toolSlug];
  if (!Component) {
    return (
      <div style={cardStyle}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{toolSlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</h3>
        <p style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'This tool is under development.')}</p>
      </div>
    );
  }
  return <Component lang={lang} />;
}
