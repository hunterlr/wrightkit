'use client';

import { _ } from '@/lib/i18n';
import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';

interface Props { lang: string; toolSlug: string; }

type CertStyle = 'classic' | 'modern' | 'minimal';

const STYLE_CONFIG: Record<CertStyle, { bg: string; border: string; text: string; accent: string; titleFont: string; bodyFont: string }> = {
  classic: { bg: '#FFF8E7', border: '#B8860B', text: '#3E2723', accent: '#DAA520', titleFont: 'bold 48px "Times New Roman", serif', bodyFont: '22px "Times New Roman", serif' },
  modern: { bg: '#FFFFFF', border: '#1A237E', text: '#212121', accent: '#3F51B5', titleFont: 'bold 48px Arial, sans-serif', bodyFont: '22px Arial, sans-serif' },
  minimal: { bg: '#FAFAFA', border: '#424242', text: '#212121', accent: '#757575', titleFont: 'bold 44px Helvetica, sans-serif', bodyFont: '20px Helvetica, sans-serif' },
};

const styleOptions: CertStyle[] = ['classic', 'modern', 'minimal'];

export default function CertificateMaker({ lang, toolSlug: _t }: Props) {
  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [style, setStyle] = useState<CertStyle>('classic');
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawCertificate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1000, H = 700;
    canvas.width = W;
    canvas.height = H;

    const s = STYLE_CONFIG[style];

    ctx.fillStyle = s.bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = s.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(25, 25, W - 50, H - 50);
    ctx.strokeStyle = s.accent;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(38, 38, W - 76, H - 76);

    ctx.fillStyle = s.text;
    ctx.textAlign = 'center';

    ctx.font = s.titleFont;
    ctx.fillText(title || (_(lang, 'Certificate of Achievement')), W / 2, 130);

    ctx.beginPath();
    ctx.strokeStyle = s.accent;
    ctx.lineWidth = 2;
    ctx.moveTo(W / 2 - 150, 155);
    ctx.lineTo(W / 2 + 150, 155);
    ctx.stroke();

    ctx.font = s.bodyFont;
    ctx.fillStyle = s.text;
    ctx.fillText(_(lang, 'This is to certify that'), W / 2, 210);

    ctx.font = `bold 52px ${style === 'classic' ? '"Times New Roman", serif' : 'Arial, sans-serif'}`;
    ctx.fillStyle = s.border;
    ctx.fillText(name || (_(lang, 'Recipient Name')), W / 2, 310);

    ctx.font = s.bodyFont;
    ctx.fillStyle = s.text;
    ctx.fillText(_(lang, 'has successfully completed the program with excellence.'), W / 2, 375);

    ctx.fillText(_(lang, 'Awarded in recognition of outstanding performance.'), W / 2, 415);

    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = s.accent;
    ctx.fillText((_(lang, 'Issued by')) + ': ' + (org || (_(lang, 'Organization'))), W / 2, 500);

    ctx.fillText((_(lang, 'Date')) + ': ' + (date || new Date().toLocaleDateString()), W / 2, 535);

    ctx.lineWidth = 1;
    ctx.strokeStyle = s.text;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 200, 610);
    ctx.lineTo(W / 2 - 50, 610);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(W / 2 + 50, 610);
    ctx.lineTo(W / 2 + 200, 610);
    ctx.stroke();

    ctx.font = '14px Arial, sans-serif';
    ctx.fillStyle = s.text;
    ctx.fillText(_(lang, 'Signature'), W / 2 - 125, 635);
    ctx.fillText(_(lang, 'Official Seal'), W / 2 + 125, 635);

    setPngUrl(canvas.toDataURL('image/png'));
  }, [name, org, title, date, style, lang]);

  useEffect(() => { drawCertificate(); }, [drawCertificate]);

  const downloadPng = () => {
    if (!pngUrl) return;
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = 'certificate.png';
    a.click();
  };

  const styleLabels: Record<CertStyle, string> = {
    classic:_(lang, 'Classic'),
    modern:_(lang, 'Modern'),
    minimal:_(lang, 'Minimal'),
  };

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginTop: 0, marginBottom: 'var(--spacing-md)', fontSize: '1.25rem', fontWeight: 700 }}>
        {_(lang, 'Certificate Maker')}
      </h3>
      <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
        {_(lang, 'Recipient Name')}
      </label>
      <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={_(lang, 'Enter name')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", marginBottom: 'var(--spacing-md)', boxSizing: 'border-box' }} />
      <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
        {_(lang, 'Issuing Organization')}
      </label>
      <input type="text" value={org} onChange={(e) => setOrg(e.target.value)} placeholder={_(lang, 'Enter organization')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", marginBottom: 'var(--spacing-md)', boxSizing: 'border-box' }} />
      <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
        {_(lang, 'Certificate Title')}
      </label>
      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={_(lang, 'Enter title')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", marginBottom: 'var(--spacing-md)', boxSizing: 'border-box' }} />
      <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
        {_(lang, 'Date')}
      </label>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", marginBottom: 'var(--spacing-md)', boxSizing: 'border-box' }} />
      <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
        {_(lang, 'Style')}
      </label>
      <select value={style} onChange={(e) => setStyle(e.target.value as CertStyle)} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", marginBottom: 'var(--spacing-md)', boxSizing: 'border-box' }}>
        {styleOptions.map(s => <option key={s} value={s}>{styleLabels[s]}</option>)}
      </select>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      {pngUrl && (
        <>
          <div style={{ marginBottom: 'var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            <Image src={pngUrl} alt="Certificate preview" width={1000} height={700} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>
          <button onClick={downloadPng} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
            {_(lang, 'Download Certificate PNG')}
          </button>
        </>
      )}
    </div>
  );
}
