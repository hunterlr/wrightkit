'use client';
import { _ } from '@/lib/i18n';
import { useState, useEffect, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }
type Grid = number[][];

function emptyGrid(): Grid { return Array.from({length:4},()=>Array(4).fill(0)); }

function spawnTile(grid: Grid): Grid {
  const empty: [number,number][] = [];
  for (let r=0;r<4;r++) for (let c=0;c<4;c++) if (grid[r][c]===0) empty.push([r,c]);
  if (empty.length===0) return grid;
  const [r,c] = empty[Math.floor(Math.random()*empty.length)];
  const g = grid.map(row=>[...row]);
  g[r][c] = Math.random()<0.9 ? 2 : 4;
  return g;
}

function initGrid(): Grid { return spawnTile(spawnTile(emptyGrid())); }

function slide(row: number[]): { row:number[]; score:number } {
  let r = row.filter(v=>v!==0);
  let s = 0;
  for (let i=0;i<r.length-1;i++) {
    if (r[i]===r[i+1]) { r[i]*=2; s+=r[i]; r.splice(i+1,1); }
  }
  while (r.length<4) r.push(0);
  return { row:r, score:s };
}

function rotate(g: Grid): Grid {
  const n = Array.from({length:4},()=>Array(4).fill(0));
  for (let r=0;r<4;r++) for (let c=0;c<4;c++) n[c][3-r]=g[r][c];
  return n;
}

function moveDir(grid: Grid, dir: number): { grid:Grid; score:number; moved:boolean } {
  let g = grid.map(r=>[...r]);
  let totalScore = 0;
  let moved = false;
  for (let rot=0; rot<dir; rot++) g = rotate(g);
  for (let r=0;r<4;r++) {
    const before = g[r].join(',');
    const res = slide(g[r]);
    g[r] = res.row;
    totalScore += res.score;
    if (before!==g[r].join(',')) moved = true;
  }
  for (let rot=0; rot<(4-dir)%4; rot++) g = rotate(g);
  return { grid:g, score:totalScore, moved };
}

function canMove(grid: Grid): boolean {
  for (let r=0;r<4;r++) for (let c=0;c<4;c++) {
    if (grid[r][c]===0) return true;
    if (c<3 && grid[r][c]===grid[r][c+1]) return true;
    if (r<3 && grid[r][c]===grid[r+1][c]) return true;
  }
  return false;
}

const tileColors: Record<number,string> = {
  0:'#cdc1b4',2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',
  32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',
  512:'#edc850',1024:'#edc53f',2048:'#edc22e'
};

export default function Game2048({ lang }: Props) {
  const [grid, setGrid] = useState<Grid>(emptyGrid);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [won, setWon] = useState(false);
  const [over, setOver] = useState(false);

  // Spawn the two opening tiles after hydration: a random board on the server
  // would not match the client's first render (React hydration text mismatch).
  useEffect(() => { setGrid(g => (g.some(row => row.some(v => v !== 0)) ? g : initGrid())); }, []);

  const reset = () => { setGrid(initGrid()); setScore(0); setWon(false); setOver(false); };

  const handleMove = useCallback((dir: number) => {
    setGrid(prev => {
      const res = moveDir(prev, dir);
      if (!res.moved) return prev;
      const ng = spawnTile(res.grid);
      setScore(s => { const ns=s+res.score; if (ns>best) setBest(ns); return ns; });
      if (!won && ng.some(r=>r.some(v=>v===2048))) setWon(true);
      if (!canMove(ng)) setOver(true);
      return ng;
    });
  }, [won, best]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const map: Record<string,number> = { ArrowUp:0, ArrowDown:2, ArrowLeft:3, ArrowRight:1, w:0, s:2, a:3, d:1 };
      const dir = map[e.key];
      if (dir!==undefined) { e.preventDefault(); handleMove(dir); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleMove]);

  return (
    <div style={{ background:'var(--color-card-bg)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-lg)', padding:'var(--spacing-lg)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--spacing-md)' }}>
        <h3 style={{ margin:0 }}>{_(lang, '2048 Game')}</h3>
        <div style={{ display:'flex', gap:'var(--spacing-sm)' }}>
          <span style={{ background:'var(--color-primary-light)', padding:'4px 12px', borderRadius:'var(--radius-sm)', fontWeight:600 }}>{_(lang, 'Score')}: {score}</span>
          <span style={{ background:'var(--color-bg)', padding:'4px 12px', borderRadius:'var(--radius-sm)' }}>{_(lang, 'Best')}: {best}</span>
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,72px)', gap:'8px', marginBottom:'var(--spacing-md)' }}>
        {grid.flat().map((v,i)=>(
          <div key={i} style={{ width:72, height:72, background:tileColors[v]||'#3c3a32', borderRadius:'var(--radius-sm)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:v>100?'1.2rem':'1.5rem', color:v<=2?'#776e65':'#fff' }}>{v||''}</div>
        ))}
      </div>
      <button onClick={reset} style={{ padding:'var(--spacing-sm) var(--spacing-md)', background:'var(--color-primary)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', cursor:'pointer', fontWeight:600 }}>{_(lang, 'Restart')}</button>
      {(won||over) && <p style={{ marginTop:'var(--spacing-md)', color:over?'var(--color-error)':'var(--color-success)', fontWeight:600 }}>{won?(_(lang, '🎉 You Won!')):(_(lang, 'Game Over'))}</p>}
      <p style={{ fontSize:'0.8rem', color:'var(--color-text-secondary)', marginTop:'var(--spacing-sm)' }}>{_(lang, 'Use arrow keys or WASD to move tiles')}</p>
    </div>
  );
}
