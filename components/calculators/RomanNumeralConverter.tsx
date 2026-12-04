'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function RomanNumeralConverter({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState('2024');
  const [mode, setMode] = useState('to-roman');
  const [output, setOutput] = useState('');

  function convert() {
    if (mode === 'to-roman') {
      const n = parseInt(input);
      if (isNaN(n) || n < 1 || n > 3999) { setOutput(_(lang, 'Enter a number between 1-3999')); return; }
      const vals: [number,string][] = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
      let result = '';
      let num = n;
      for (const [v,s] of vals) { while (num >= v) { result += s; num -= v; } }
      setOutput(result);
    } else {
      const roman = input.toUpperCase();
      const vals: Record<string,number> = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 };
      let total = 0;
      for (let i = 0; i < roman.length; i++) {
        const cur = vals[roman[i]];
        const next = vals[roman[i+1]];
        if (!cur) { setOutput(_(lang, 'Invalid Roman numeral')); return; }
        if (next && cur < next) total -= cur; else total += cur;
      }
      setOutput(total.toString());
    }
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Roman Numeral Converter')}</h3>
      <div style={{ display:'grid',gap:'var(--spacing-md)',gridTemplateColumns:'1fr 1fr',marginBottom:'var(--spacing-md)' }}>
        <div><label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Direction')}</label>
          <select value={mode} onChange={e=>setMode(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }}>
            <option value="to-roman">{_(lang, 'Number ➔ Roman')}</option><option value="to-number">{_(lang, 'Roman ➔ Number')}</option>
          </select>
        </div>
        <div style={{ display:'flex',alignItems:'flex-end' }}><button onClick={convert} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'1rem',cursor:'pointer',fontWeight:600 }}>{_(lang, 'Convert')}</button></div>
      </div>
      <div style={{ marginBottom:'var(--spacing-md)' }}>
        <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Input')}</label>
        <input type="text" value={input} onChange={e=>setInput(e.target.value)} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} />
      </div>
      {output && (
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)',textAlign:'center' }}>
          <div style={{ fontSize:'0.75rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Result')}</div>
          <div style={{ fontSize:'1.5rem',fontWeight:700,color:'var(--color-primary)' }}>{output}</div>
        </div>
      )}
    </div>
  );
}
