'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function ScientificCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [display, setDisplay] = useState('0');
  const [memory, setMemory] = useState<number>(0);

  function append(val: string) { setDisplay(d => d === '0' ? val : d + val); }
  function clear() { setDisplay('0'); }
  function backspace() { setDisplay(d => d.length > 1 ? d.slice(0, -1) : '0'); }
  function calculate() {
    try {
      const result = Function('"use strict"; return (' + display + ')')();
      setDisplay(String(result));
    } catch { setDisplay('Error'); }
  }
  function sqrt() { setDisplay(String(Math.sqrt(parseFloat(display)))); }
  function square() { setDisplay(String(Math.pow(parseFloat(display), 2))); }
  function reciprocal() { setDisplay(String(1 / parseFloat(display))); }
  function percent() { setDisplay(String(parseFloat(display) / 100)); }

  const baseBtn = { border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-card-bg)',color:'var(--color-text)',fontSize:'0.875rem',cursor:'pointer',textAlign:'center' as const,padding:'8px 0',minWidth:0 };
  const btnStyle = { ...baseBtn };
  const opStyle = { ...baseBtn, background:'var(--color-primary)',color:'#fff',borderColor:'var(--color-primary)' };
  const eqStyle = { ...baseBtn, background:'var(--color-secondary)',color:'#fff',borderColor:'var(--color-secondary)' };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)', maxWidth:'380px',margin:'0 auto' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)',textAlign:'center' }}>{_(lang, 'Scientific Calculator')}</h3>
      <div style={{ padding:'var(--spacing-sm) var(--spacing-md)',background:'var(--color-bg)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',textAlign:'right',fontSize:'1.4rem',fontFamily:'monospace',marginBottom:'var(--spacing-md)',minHeight:'40px',overflow:'hidden',wordBreak:'break-all' }}>{display}</div>
      <div style={{ display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'6px' }}>
        <button style={btnStyle} onClick={clear}>C</button><button style={btnStyle} onClick={backspace}>&larr;</button>
        <button style={btnStyle} onClick={sqrt}>&radic;</button><button style={opStyle} onClick={() => append('+')}>+</button>
        <button style={btnStyle} onClick={() => append('7')}>7</button><button style={btnStyle} onClick={() => append('8')}>8</button>
        <button style={btnStyle} onClick={() => append('9')}>9</button><button style={opStyle} onClick={() => append('-')}>-</button>
        <button style={btnStyle} onClick={() => append('4')}>4</button><button style={btnStyle} onClick={() => append('5')}>5</button>
        <button style={btnStyle} onClick={() => append('6')}>6</button><button style={opStyle} onClick={() => append('*')}>&times;</button>
        <button style={btnStyle} onClick={() => append('1')}>1</button><button style={btnStyle} onClick={() => append('2')}>2</button>
        <button style={btnStyle} onClick={() => append('3')}>3</button><button style={opStyle} onClick={() => append('/')}>&divide;</button>
        <button style={btnStyle} onClick={square}>x&sup2;</button><button style={btnStyle} onClick={() => append('0')}>0</button>
        <button style={btnStyle} onClick={() => append('.')}>.</button><button style={btnStyle} onClick={reciprocal}>1/x</button>
        <button style={btnStyle} onClick={percent}>%</button><button style={btnStyle} onClick={() => append('(')}>(</button>
        <button style={btnStyle} onClick={() => append(')')}>)</button><button style={eqStyle} onClick={calculate}>=</button>
      </div>
    </div>
  );
}
