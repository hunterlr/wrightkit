'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const fancyStyles: { name: string; transform: (s: string) => string }[] = [
  { name: 'Bold', transform: s => s.split('').map(c => c >= 'a' && c <= 'z' ? String.fromCharCode(c.charCodeAt(0) - 97 + 0x1D41A) : c >= 'A' && c <= 'Z' ? String.fromCharCode(c.charCodeAt(0) - 65 + 0x1D400) : c).join('') },
  { name: 'Italic', transform: s => s.split('').map(c => c >= 'a' && c <= 'z' ? String.fromCharCode(c.charCodeAt(0) - 97 + 0x1D44E) : c >= 'A' && c <= 'Z' ? String.fromCharCode(c.charCodeAt(0) - 65 + 0x1D434) : c).join('') },
  { name: 'Bold Italic', transform: s => s.split('').map(c => c >= 'a' && c <= 'z' ? String.fromCharCode(c.charCodeAt(0) - 97 + 0x1D482) : c >= 'A' && c <= 'Z' ? String.fromCharCode(c.charCodeAt(0) - 65 + 0x1D468) : c).join('') },
  { name: 'Script', transform: s => s.split('').map(c => c >= 'a' && c <= 'z' ? String.fromCharCode(c.charCodeAt(0) - 97 + 0x1D4B6) : c >= 'A' && c <= 'Z' ? String.fromCharCode(c.charCodeAt(0) - 65 + 0x1D49C) : c).join('') },
  { name: 'Sans Serif', transform: s => s.split('').map(c => c >= 'a' && c <= 'z' ? String.fromCharCode(c.charCodeAt(0) - 97 + 0x1D5BA) : c >= 'A' && c <= 'Z' ? String.fromCharCode(c.charCodeAt(0) - 65 + 0x1D5A0) : c).join('') },
  { name: 'Double Struck', transform: s => ['0','1','2','3','4','5','6','7','8','9'].includes(s) ? String.fromCharCode(parseInt(s) + 0x1D7D8) : s },
  { name: 'Fullwidth', transform: s => s.split('').map(c => c >= '!' && c <= '~' ? String.fromCharCode(c.charCodeAt(0) + 0xFEE0) : c === ' ' ? '\u3000' : c).join('') },
  { name: 'Strikethrough', transform: s => s.split('').map(c => c + '\u0336').join('') },
  { name: 'Underline', transform: s => s.split('').map(c => c + '\u0332').join('') },
  { name: 'Bubble', transform: s => s.split('').map(c => c >= 'a' && c <= 'z' ? String.fromCharCode(c.charCodeAt(0) - 97 + 0x24D0) : c >= 'A' && c <= 'Z' ? String.fromCharCode(c.charCodeAt(0) - 65 + 0x24B6) : ['0','1','2','3','4','5','6','7','8','9'].includes(c) ? String.fromCharCode(parseInt(c) + 0x2460 - 1) : c).join('') },
  { name: 'Upside Down', transform: s => s.split('').reverse().map(c => ({a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'ן',m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʍ',z:'z',A:'∀',B:'𐐒',C:'Ɔ',D:'ᗡ',E:'Ǝ',F:'Ⅎ',G:'⅁',H:'H',I:'I',J:'ſ',K:'ʞ',L:'˥',M:'W',N:'N',O:'O',P:'Ԁ',Q:'Ό',R:'ᴚ',S:'S',T:'⊥',U:'∩',V:'Λ',W:'M',X:'X',Y:'⅄',Z:'Z','?':'¿','!':'¡','.':"'",',':"'","'":',','(':')',')':'(','<':'>','>':'<','{':'}','}':'{','[':']',']':'['})[c] || c).join('') },
  { name: 'Zalgo', transform: s => s.split('').map(c => c + '\u0300\u0301\u0302\u0303\u0308\u030A'.split('')[Math.floor(Math.random()*7)] + '\u030B\u030E\u0334\u035C'[Math.floor(Math.random()*4)]).join('') },
];

export default function FancyTextGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [input, setInput] = useState('');
  const generated = useMemo(() => {
    if (!input.trim()) return [];
    return fancyStyles.map(s => ({ name: s.name, result: s.transform(input) }));
  }, [input]);

  function copyToClipboard(text: string) {
    navigator.clipboard?.writeText(text);
  }

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Fancy Text Generator') }</h3>
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{ _(lang, 'Text Input') }</label>
          <input type="text" value={input} onChange={e=>setInput(e.target.value)} placeholder={ _(lang, 'Type text to stylize...') } style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem' }} />
        </div>
        {generated.length > 0 && (
          <div style={{ display:'grid',gap:'var(--spacing-sm)' }}>
            {generated.map((g, i) => (
              <div key={i} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-bg)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)' }}>
                <div>
                  <span style={{ fontSize:'0.75rem',color:'var(--color-text-muted)',marginRight:8 }}>{g.name}</span>
                  <span style={{ fontSize:'1.1rem',color:'var(--color-text)',wordBreak:'break-all' }}>{g.result}</span>
                </div>
                <button onClick={()=>copyToClipboard(g.result)} style={{ padding:'var(--spacing-xs) var(--spacing-sm)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.75rem',cursor:'pointer',flexShrink:0 }}>{ _(lang, 'Copy') }</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
