'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

type LetterType = 'formal' | 'cover' | 'thankyou' | 'complaint' | 'resignation' | 'recommendation';

interface LetterData {
  type: LetterType;
  senderName: string;
  recipientName: string;
  date: string;
  subject: string;
  body: string;
  company: string;
  position: string;
}

function generateLetter(data: LetterData, isZh: boolean, lang: string): string {
  const { type, senderName, recipientName, date, subject, body, company, position } = data;
  const s = senderName || '[Your Name]';
  const r = recipientName || '[Recipient]';
  const localeMap: Record<string, string> = {
    zh: 'zh-CN', es: 'es-ES', hi: 'hi-IN', fr: 'fr-FR', de: 'de-DE', en: 'en-US'
  };
  const d = date || new Date().toLocaleDateString(localeMap[lang] || 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  switch (type) {
    case 'formal':
      return s + '\n' + (company ? company + '\n' : '') + d + '\n\n' + r + '\n\n' + (isZh ? '\u5C0A\u656C\u7684' + r + '\uFF1A' : 'Dear ' + r + ',\n\n') + (body || ( _(lang, 'I am writing to...') )) + '\n\n' + ( _(lang, 'Sincerely,') ) + '\n' + s;

    case 'cover':
      return s + '\n' + d + '\n\n' + r + '\n' + (company ? company + '\n\n' : '\n') + (isZh ? '\u5173\u4E8E\uFF1A' + (position || _(lang, 'Job Application') ) : 'Re: Application for ' + (position || 'Position')) + '\n\n' + (isZh ? '\u5C0A\u656C\u7684' + r + '\uFF1A' : 'Dear ' + r + ',\n\n') + (isZh ? '\u6211\u5174\u594B\u5730\u7533\u8BF7' + (position || '\u8BE5\u5C97\u4F4D') + '\u3002' : 'I am writing to express my interest in the ' + (position || 'position') + ' role at ' + (company || 'your company') + '.') + '\n\n' + (body || ( _(lang, 'My background and skills make me an ideal candidate for this role.') )) + '\n\n' + ( _(lang, 'I look forward to hearing from you.') ) + '\n\n' + ( _(lang, 'Sincerely,') ) + '\n' + s;

    case 'thankyou':
      return s + '\n' + d + '\n\n' + r + '\n\n' + (isZh ? '\u4EB2\u7231\u7684' + r + '\uFF1A' : 'Dear ' + r + ',\n\n') + ( _(lang, 'I wanted to express my sincere gratitude ') ) + (body || ( _(lang, 'for your support and assistance.') )) + '\n\n' + ( _(lang, 'With appreciation,') ) + '\n' + s;

    case 'complaint':
      return s + '\n' + d + '\n\n' + r + '\n' + (company ? company + '\n\n' : '\n') + (isZh ? '\u5173\u4E8E\uFF1A' + (subject || '\u6295\u8BC9') : 'Re: ' + (subject || 'Formal Complaint')) + '\n\n' + (isZh ? '\u5C0A\u656C\u7684' + r + '\uFF1A' : 'Dear ' + r + ',\n\n') + ( _(lang, 'I am writing to formally lodge a complaint regarding ') ) + (body || ( _(lang, 'the following issue...') )) + '\n\n' + ( _(lang, 'I expect prompt resolution of this matter.') ) + '\n\n' + ( _(lang, 'Sincerely,') ) + '\n' + s;

    case 'resignation':
      return s + '\n' + d + '\n\n' + r + '\n' + (company ? company + '\n\n' : '\n') + ( _(lang, 'Re: Resignation') ) + '\n\n' + (isZh ? '\u5C0A\u656C\u7684' + r + '\uFF1A' : 'Dear ' + r + ',\n\n') + ( _(lang, 'Please accept this letter as formal notification that I am resigning from my position at ') ) + (company || ( _(lang, 'the company') )) + ( _(lang, '.') ) + '\n\n' + (body || ( _(lang, 'Thank you for the opportunity and support.') )) + '\n\n' + ( _(lang, 'Sincerely,') ) + '\n' + s;

    case 'recommendation':
      return s + '\n' + d + '\n\n' + r + '\n\n' + ( _(lang, 'Re: Letter of Recommendation') ) + '\n\n' + (isZh ? '\u5C0A\u656C\u7684' + r + '\uFF1A' : 'Dear ' + r + ',\n\n') + ( _(lang, 'I am pleased to recommend ') ) + (recipientName || ( _(lang, 'this individual') )) + ( _(lang, ' for this opportunity.') ) + '\n\n' + (body || ( _(lang, 'I highly recommend them based on their professional abilities and work ethic.') )) + '\n\n' + ( _(lang, 'Sincerely,') ) + '\n' + s;

    default:
      return '';
  }
}

export default function LetterGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [data, setData] = useState<LetterData>({
    type: 'formal', senderName: '', recipientName: '', date: '', subject: '', body: '', company: '', position: ''
  });
  function update(field: keyof LetterData, value: string) {
    setData(prev => ({ ...prev, [field]: value }));
  }

  const letter = useMemo(() => {
    return generateLetter(data, lang === 'zh', lang);
  }, [data, lang]);

  const types: { key: LetterType; label: string; icon: string }[] = [
    { key: 'formal', label: _(lang, 'Formal Letter') , icon: '\uD83D\uDCDC' },
    { key: 'cover', label: _(lang, 'Cover Letter') , icon: '\uD83D\uDCBC' },
    { key: 'thankyou', label: _(lang, 'Thank You') , icon: '\u2764\uFE0F' },
    { key: 'complaint', label: _(lang, 'Complaint') , icon: '\u26A0\uFE0F' },
    { key: 'resignation', label: _(lang, 'Resignation') , icon: '\uD83D\uDEAA' },
    { key: 'recommendation', label: _(lang, 'Recommendation') , icon: '\u2B50' },
  ];

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Letter Generator') }</h3>
        <div style={{ display:'flex',flexWrap:'wrap',gap:'var(--spacing-xs)',marginBottom:'var(--spacing-md)' }}>
          {types.map(t => (
            <button key={t.key} onClick={() => update('type', t.key)} style={{ padding:'var(--spacing-xs) var(--spacing-sm)',background:data.type===t.key?'var(--color-primary)':'var(--color-bg)',color:data.type===t.key?'#fff':'var(--color-text)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',fontSize:'0.8rem',cursor:'pointer',fontWeight:data.type===t.key?600:400 }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))',gap:'var(--spacing-md)',marginBottom:'var(--spacing-md)' }}>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.8rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Sender') }</label>
            <input type="text" value={data.senderName} onChange={e=>update('senderName', e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.8rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Recipient') }</label>
            <input type="text" value={data.recipientName} onChange={e=>update('recipientName', e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.8rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Date') }</label>
            <input type="text" value={data.date} onChange={e=>update('date', e.target.value)} placeholder="2026-06-30" style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.8rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Company') }</label>
            <input type="text" value={data.company} onChange={e=>update('company', e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
          {data.type === 'cover' && (
            <div>
              <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.8rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Position') }</label>
              <input type="text" value={data.position} onChange={e=>update('position', e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
            </div>
          )}
          {data.type === 'complaint' && (
            <div>
              <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.8rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Subject') }</label>
              <input type="text" value={data.subject} onChange={e=>update('subject', e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
            </div>
          )}
        </div>
        <div style={{ marginBottom:'var(--spacing-md)' }}>
          <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.8rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Additional Details (optional)') }</label>
          <textarea value={data.body} onChange={e=>update('body', e.target.value)} rows={3} placeholder={ _(lang, 'Add specific details...') } style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem',resize:'vertical' }} />
        </div>
        {letter && (
          <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)',border:'1px solid var(--color-border)' }}>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'var(--spacing-sm)' }}>
              <span style={{ fontSize:'0.75rem',color:'var(--color-text-muted)' }}>{ _(lang, 'Preview') }</span>
              <button onClick={()=>navigator.clipboard?.writeText(letter)} style={{ padding:'var(--spacing-xs) var(--spacing-sm)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.75rem',cursor:'pointer' }}>{ _(lang, 'Copy') }</button>
            </div>
            <pre style={{ whiteSpace:'pre-wrap',fontFamily:'Georgia, serif',fontSize:'0.9rem',lineHeight:1.7,color:'var(--color-text)',margin:0 }}>{letter}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
