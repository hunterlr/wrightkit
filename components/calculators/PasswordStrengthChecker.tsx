'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function PasswordStrengthChecker({ lang, toolSlug: _toolSlug }: Props) {
  const [password, setPassword] = useState('');
  const [strength, setStrength] = useState<{ score: number; label: string; color: string; feedback: string[] } | null>(null);

  function check() {
    const pwd = password;
    let score = 0;
    const feedback: string[] = [];
    if (pwd.length >= 8) score += 25; else feedback.push(_(lang, 'At least 8 characters'));
    if (pwd.length >= 12) score += 10;
    if (/[a-z]/.test(pwd)) score += 15; else feedback.push(_(lang, 'Include lowercase letters'));
    if (/[A-Z]/.test(pwd)) score += 15; else feedback.push(_(lang, 'Include uppercase letters'));
    if (/\d/.test(pwd)) score += 15; else feedback.push(_(lang, 'Include numbers'));
    if (/[^a-zA-Z0-9]/.test(pwd)) score += 20; else feedback.push(_(lang, 'Include special characters'));
    const label = score >= 90 ? (_(lang, 'Very Strong')) : score >= 70 ? (_(lang, 'Strong')) : score >= 50 ? (_(lang, 'Fair')) : score >= 30 ? (_(lang, 'Weak')) : (_(lang, 'Very Weak'));
    const color = score >= 70 ? 'var(--color-primary)' : score >= 50 ? 'var(--color-secondary)' : '#dc2626';
    setStrength({ score, label, color, feedback });
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Password Strength Checker')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Enter Password')}</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} />
      </div>
      <button onClick={check} style={{ width:'100%',marginBottom:'var(--spacing-md)',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Check')}</button>
      {strength && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)' }}>
          <div style={{ marginBottom:'var(--spacing-sm)' }}>
            <div style={{ height:'8px',background:'var(--color-border)',borderRadius:'4px',overflow:'hidden' }}>
              <div style={{ height:'100%',width:`${strength.score}%`,background:strength.color,borderRadius:'4px',transition:'width 0.3s' }} />
            </div>
          </div>
          <div style={{ textAlign:'center',marginBottom:'var(--spacing-sm)' }}>
            <span style={{ fontWeight:700,color:strength.color,fontSize:'1.25rem' }}>{strength.label}</span>
            <span style={{ color:'var(--color-text-secondary)',marginLeft:'var(--spacing-sm)' }}>({strength.score}/100)</span>
          </div>
          {strength.feedback.length > 0 && (
            <ul style={{ margin:0,padding:'0 var(--spacing-md)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>
              {strength.feedback.map((f,i)=><li key={i}>{f}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
