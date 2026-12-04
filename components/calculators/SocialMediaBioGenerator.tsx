'use client';
import { _ } from '@/lib/i18n';
import { useState, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }

const BIOS_TEMPLATES = {
  professional: {
    zh: [
      '{name} | {profession} | {interests}',
      '专业{profession}，专注{interests}领域 | {name}',
      '{name} — {profession} · 致力于{interests}'
    ],
    en: [
      '{name} | {profession} | {interests}',
      'Professional {profession} | Focused on {interests}',
      '{name} — {profession} · Bringing expertise in {interests}'
    ]
  },
  casual: {
    zh: [
      '嗨，我是{name} 👋 {profession} / {interests}',
      '{name} · 一个热爱{interests}的{profession}',
      'Hey~ {name} here! {professsion} who loves {interests}'
    ],
    en: [
      'Hey, I\'m {name} 👋 {profession} / {interests}',
      '{name} · A {profession} who loves {interests}',
      'Hi there~ {name} here! {profession} life + {interests}'
    ]
  },
  creative: {
    zh: [
      '✨ {name} ✨ | 用{profession}的方式诠释{interests}',
      '🎨 {name} — {profession} × {interests}',
      '{name} ⟹ {profession} who breathes {interests}'
    ],
    en: [
      '✨ {name} ✨ | {profession} reimagining {interests}',
      '🎨 {name} — {profession} × {interests}',
      '{name} ⟹ {profession} who breathes {interests}'
    ]
  },
  humorous: {
    zh: [
      '{name}，一个自称{profession}的{interests}爱好者',
      '⚠️ 警告：此人满嘴{interests} — {name}, {profession}',
      '{name} | 职业{profession}，副业摸鱼，兴趣{interests}'
    ],
    en: [
      '{name}, self-proclaimed {profession} & {interests} expert',
      '⚠️ Warning: Excessive talk about {interests} — {name}',
      '{name} | {profession} by day, {interests} enthusiast by night'
    ]
  }
};

const PLATFORM_LIMITS: Record<string, number> = {
  Instagram: 150,
  Twitter: 160,
  LinkedIn: 300,
  Facebook: 101
};

export default function SocialMediaBioGenerator({ lang, toolSlug: _t }: Props) {
  const [name, setName] = useState('');
  const [profession, setProfession] = useState('');
  const [interests, setInterests] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [style, setStyle] = useState<'professional' | 'casual' | 'creative' | 'humorous'>('professional');
  const [bios, setBios] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const charLimit = PLATFORM_LIMITS[platform] || 150;

  const generateBios = useCallback(() => {
    const t = (BIOS_TEMPLATES[style] as any)[lang] || BIOS_TEMPLATES[style].en;
    const interestArr = interests.split(/[,，、]+/).map(s => s.trim()).filter(Boolean);
    const interestStr = interestArr.join(_(lang, ' · '));
    const result = t.map((template: string) =>
      template
        .replace('{name}', name || (_(lang, 'YourName')))
        .replace('{profession}', profession || (_(lang, 'YourJob')))
        .replace('{interests}', interestStr || (_(lang, 'life')))
        .replace('{professsion}', profession || (_(lang, 'YourJob')))
    );
    setBios(result);
  }, [name, profession, interests, style, lang]);

  const copyBio = (idx: number) => {
    navigator.clipboard.writeText(bios[idx]);
    setCopied(idx);
    setTimeout(() => setCopied(null), 2000);
  };

  const inputStyle = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const btnStyle = { width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 };
  const labelStyle = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' };

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Social Media Bio Generator')}</h3>

      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={labelStyle}>{_(lang, 'Name/Nickname')}</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={_(lang, 'Your name')} style={inputStyle} />
      </div>

      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={labelStyle}>{_(lang, 'Profession')}</label>
        <input type="text" value={profession} onChange={e => setProfession(e.target.value)} placeholder={_(lang, 'Your job title')} style={inputStyle} />
      </div>

      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={labelStyle}>{_(lang, 'Interests (comma-separated)')}</label>
        <input type="text" value={interests} onChange={e => setInterests(e.target.value)} placeholder={_(lang, 'Travel,Photography,Food')} style={inputStyle} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={labelStyle}>{_(lang, 'Platform')}</label>
          <select value={platform} onChange={e => setPlatform(e.target.value)} style={inputStyle}>
            <option value="Instagram">Instagram</option>
            <option value="Twitter">Twitter/X</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Facebook">Facebook</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>{_(lang, 'Style')}</label>
          <select value={style} onChange={e => setStyle(e.target.value as typeof style)} style={inputStyle}>
            <option value="professional">{_(lang, 'Professional')}</option>
            <option value="casual">{_(lang, 'Casual')}</option>
            <option value="creative">{_(lang, 'Creative')}</option>
            <option value="humorous">{_(lang, 'Humorous')}</option>
          </select>
        </div>
      </div>

      <div style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
        {_(lang, 'Platform character limit')}: {charLimit} {_(lang, 'chars')}
      </div>

      <button onClick={generateBios} style={btnStyle}>{_(lang, 'Generate Bios')}</button>

      {bios.length > 0 && (
        <div style={{ marginTop: 'var(--spacing-md)', display: 'grid', gap: 'var(--spacing-sm)' }}>
          {bios.map((bio, idx) => (
            <div key={idx} style={{ padding: 'var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)' }}>
              <div style={{ fontSize: '0.95rem', marginBottom: 'var(--spacing-sm)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{bio}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: bio.length > charLimit ? '#e53e3e' : 'var(--color-text-secondary)' }}>
                  {bio.length}/{charLimit}
                </span>
                <button onClick={() => copyBio(idx)} style={{ padding: '4px 12px', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                  {copied === idx ? (_(lang, 'Copied ✓')) : (_(lang, 'Copy'))}
                </button>
              </div>
            </div>
          ))}
          <button onClick={generateBios} style={{ ...btnStyle, background: 'var(--color-text-secondary)' }}>
            {_(lang, '🔄 Regenerate')}
          </button>
        </div>
      )}
    </div>
  );
}
