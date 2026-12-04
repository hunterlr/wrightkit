'use client';
import { _ } from '@/lib/i18n';
import { useState, useEffect, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }

type Size = 3|4|5;

function solved(n: Size): number[] { return [...Array(n*n-1).keys()].map(i=>i+1).concat(0); }

function isSolvable(arr: number[]): boolean {
  let inv=0;
  const flat = arr.filter(v=>v!==0);
  for (let i=0;i<flat.length;i++) for (let j=i+1;j<flat.length;j++) if (flat[i]>flat[j]) inv++;
  const n = Math.round(Math.sqrt(arr.length));
  if (n%2===1) return inv%2===0;
  const blankRow = Math.floor(arr.indexOf(0)/n);
  return (inv + n - 1 - blankRow)%2===0;
}

function shuffle(n: Size): number[] {
  let arr: number[];
  do {
    arr = solved(n);
    for (let i=arr.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [arr[i],arr[j]]=[arr[j],arr[i]];
    }
  } while (!isSolvable(arr) || arr.every((v,i)=>v===solved(n)[i]));
  return arr;
}

function isSolved(arr: number[]): boolean {
  for (let i=0;i<arr.length-1;i++) if (arr[i]!==i+1) return false;
  return arr[arr.length-1]===0;
}

export default function SlidingPuzzle({ lang }: Props) {
  const [size, setSize] = useState<Size>(3);
  // Shuffle after mount only: a shuffled board rendered on the server cannot match the client.
  const [tiles, setTiles] = useState<number[]>(()=>Array.from({length:9},(_,i)=>(i+1)%9));
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => { setTiles(shuffle(3)); }, []);

  const newGame = (n: Size) => { setSize(n); setTiles(shuffle(n)); setMoves(0); setWon(false); };

  const click = useCallback((i: number) => {
    if (won) return;
    const empty = tiles.indexOf(0);
    const row = Math.floor(i/size), col = i%size;
    const er = Math.floor(empty/size), ec = empty%size;
    const adj = (Math.abs(row-er)+Math.abs(col-ec))===1;
    if (!adj) return;
    const nt = [...tiles];
    [nt[i],nt[empty]]=[nt[empty],nt[i]];
    setTiles(nt); setMoves(m=>m+1);
    if (isSolved(nt)) setWon(true);
  }, [tiles, size, won]);

  // keyboard
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const empty = tiles.indexOf(0);
      const er = Math.floor(empty/size), ec = empty%size;
      let target = -1;
      if (e.key==='ArrowUp'||e.key==='w') target = er<size-1 ? (er+1)*size+ec : -1;
      else if (e.key==='ArrowDown'||e.key==='s') target = er>0 ? (er-1)*size+ec : -1;
      else if (e.key==='ArrowLeft'||e.key==='a') target = ec<size-1 ? er*size+ec+1 : -1;
      else if (e.key==='ArrowRight'||e.key==='d') target = ec>0 ? er*size+ec-1 : -1;
      if (target>=0) { e.preventDefault(); click(target); }
    }
    window.addEventListener('keydown',onKey);
    return ()=>window.removeEventListener('keydown',onKey);
  }, [tiles, size, click]);

  const cellSize = size===3?90:size===4?72:58;

  return (
    <div style={{ background:'var(--color-card-bg)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-lg)', padding:'var(--spacing-lg)' }}>
      <h3 style={{ marginTop:0 }}>{_(lang, 'Sliding Puzzle')}</h3>
      <div style={{ display:'flex', gap:'var(--spacing-sm)', marginBottom:'var(--spacing-md)' }}>
        {([3,4,5] as Size[]).map(n=>(
          <button key={n} onClick={()=>newGame(n)} style={{ padding:'var(--spacing-xs) var(--spacing-md)', border:size===n?'2px solid var(--color-primary)':'1px solid var(--color-border)', borderRadius:'var(--radius-sm)', background:size===n?'var(--color-primary-light)':'var(--color-bg)', cursor:'pointer', fontWeight:600 }}>{n}x{n}</button>
        ))}
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'var(--spacing-sm)', color:'var(--color-text-secondary)', fontSize:'0.9rem' }}>
        <span>{_(lang, 'Moves')}: {moves}</span>
        <span>{ "\u{1F3AF}" } {size}x{size}</span>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat('+size+','+cellSize+'px)', gap:'4px', justifyContent:'center', marginBottom:'var(--spacing-md)' }}>
        {tiles.map((v,i)=>v===0 ? (
          <div key={i} style={{ width:cellSize, height:cellSize, background:'transparent' }} />
        ) : (
          <button key={i} onClick={()=>click(i)} style={{ width:cellSize, height:cellSize, background:'var(--color-primary)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', fontSize:'1.4rem', fontWeight:700, cursor:'pointer' }}>{v}</button>
        ))}
      </div>
      <button onClick={()=>newGame(size)} style={{ padding:'var(--spacing-sm) var(--spacing-md)', background:'var(--color-primary)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', cursor:'pointer', fontWeight:600 }}>{_(lang, 'Shuffle')}</button>
      {won && <p style={{ marginTop: 'var(--spacing-md)', textAlign: 'center', fontWeight: 600, color: 'var(--color-success)' }}>{_(lang, '🎉 Solved in {moves} moves!').replace('{moves}', String(moves))}</p>}
      <p style={{ fontSize:'0.8rem', color:'var(--color-text-secondary)', marginTop:'var(--spacing-sm)' }}>{_(lang, 'Click or use arrow keys to slide')}</p>
    </div>
  );
}
