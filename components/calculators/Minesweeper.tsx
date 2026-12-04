'use client';
import { _ } from '@/lib/i18n';
import React, { useEffect, useState, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }

type Diff = 'easy'|'medium'|'hard';
const diffs: Record<Diff,{rows:number,cols:number,mines:number}> = { easy:{rows:9,cols:9,mines:10}, medium:{rows:12,cols:12,mines:30}, hard:{rows:16,cols:16,mines:60} };

interface Cell { mine:boolean; revealed:boolean; flagged:boolean; adj:number; }

function createBoard(rows:number, cols:number, mines:number): Cell[][] {
  const b: Cell[][] = Array.from({length:rows},()=>Array.from({length:cols},()=>({mine:false,revealed:false,flagged:false,adj:0})));
  let placed=0;
  while (placed<mines) {
    const r=Math.floor(Math.random()*rows), c=Math.floor(Math.random()*cols);
    if (!b[r][c].mine) { b[r][c].mine=true; placed++; }
  }
  for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) {
    if (b[r][c].mine) continue;
    let n=0;
    for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
      const nr=r+dr, nc=c+dc;
      if (nr>=0&&nr<rows&&nc>=0&&nc<cols&&b[nr][nc].mine) n++;
    }
    b[r][c].adj=n;
  }
  return b;
}

function revealAll(b: Cell[][]): Cell[][] {
  return b.map(row=>row.map(c=>({...c,revealed:true})));
}

function flood(b: Cell[][], r: number, c: number): Cell[][] {
  const rows=b.length, cols=b[0].length;
  const nb = b.map(row=>row.map(c2=>({...c2})));
  const stack:[number,number][] = [[r,c]];
  while (stack.length>0) {
    const [cr,cc] = stack.pop()!;
    if (cr<0||cr>=rows||cc<0||cc>=cols) continue;
    if (nb[cr][cc].revealed||nb[cr][cc].flagged) continue;
    nb[cr][cc].revealed = true;
    if (nb[cr][cc].adj===0&&!nb[cr][cc].mine) {
      for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) stack.push([cr+dr,cc+dc]);
    }
  }
  return nb;
}

export default function Minesweeper({ lang }: Props) {
  const [diff,setDiff] = useState<Diff>('easy');
  const d = diffs[diff];
  const [board, setBoard] = useState<Cell[][]>(()=>createBoard(d.rows,d.cols,d.mines));
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const [flags, setFlags] = useState(0);
  const [time, setTime] = useState(0);
  const [started, setStarted] = useState(false);

  // The counter in the UI says "⏱ {time}s" — without this effect it sat at 0
  // for the whole game. Ticks only between the first reveal and the end.
  useEffect(() => {
    if (!started || over || won) return;
    const id = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [started, over, won]);

  const newGame = (df: Diff) => {
    const cfg = diffs[df]; setDiff(df); setBoard(createBoard(cfg.rows,cfg.cols,cfg.mines));
    setOver(false); setWon(false); setFlags(0); setTime(0); setStarted(false);
  };

  const leftClick = useCallback((r:number,c:number) => {
    if (over||won||board[r][c].revealed||board[r][c].flagged) return;
    if (!started) setStarted(true);
    if (board[r][c].mine) { setBoard(revealAll(board)); setOver(true); return; }
    const nb = flood(board,r,c);
    setBoard(nb);
    if (nb.every(row=>row.every(c2=>c2.revealed||c2.mine))) setWon(true);
  },[board,over,won,started]);

  const rightClick = useCallback((e:React.MouseEvent,r:number,c:number) => {
    e.preventDefault();
    if (over||won||board[r][c].revealed) return;
    const nb = board.map(row=>row.map(c2=>({...c2})));
    nb[r][c].flagged = !nb[r][c].flagged;
    setBoard(nb);
    setFlags(nb.flat().filter(c2=>c2.flagged).length);
  },[board,over,won]);

  const numColors = ['','#1976d2','#388e3c','#d32f2f','#7b1fa2','#ff8f00','#00796b','#455a64','#212121'];
  const cellSize = diff==='hard'?22:28;

  function diffBtn(label:string, dval:Diff) {
    const active = diff===dval;
    return <button onClick={()=>newGame(dval)} style={{ padding:'var(--spacing-xs) var(--spacing-md)', border:active?'2px solid var(--color-primary)':'1px solid var(--color-border)', borderRadius:'var(--radius-sm)', background:active?'var(--color-primary-light)':'var(--color-bg)', cursor:'pointer' }}>{label}</button>;
  }

  return (
    <div style={{ background:'var(--color-card-bg)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-lg)', padding:'var(--spacing-lg)' }}>
      <h3 style={{ marginTop:0 }}>{_(lang, 'Minesweeper')}</h3>
      <div style={{ display:'flex', gap:'var(--spacing-sm)', marginBottom:'var(--spacing-md)', flexWrap:'wrap' }}>
        {diffBtn(_(lang, 'Easy'),'easy')}
        {diffBtn(_(lang, 'Medium'),'medium')}
        {diffBtn(_(lang, 'Hard'),'hard')}
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'var(--spacing-sm)', fontSize:'0.9rem', color:'var(--color-text-secondary)' }}>
        <span>{ "\u{1F4A3}" } {d.mines - flags}</span>
        <span>{ "\u23F1" } {time}s</span>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(' + d.cols + ',' + cellSize + 'px)', gap:'1px', justifyContent:'center', marginBottom:'var(--spacing-md)' }}>
        {board.map((row,r)=>row.map((c,ci)=>(
          <div key={r+'-'+ci} onClick={()=>leftClick(r,ci)} onContextMenu={(e)=>rightClick(e,r,ci)} style={{ width:cellSize, height:cellSize, background:c.revealed?(c.mine?'var(--color-error)':'#e0e0e0'):'#9e9e9e', border:c.revealed?'1px solid #ccc':'2px outset #ccc', borderRadius:'2px', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.85rem', color:c.revealed&&c.adj>0?numColors[c.adj]:'#333', cursor:c.revealed?'default':'pointer', userSelect:'none' }}>{c.flagged?'{ "\u{1F6A9}" }':c.revealed&&c.mine?'{ "\u{1F4A3}" }':c.revealed&&c.adj>0?c.adj:''}</div>
        )))}
      </div>
      {(over||won) && <p style={{ textAlign:'center', fontWeight:600, color:won?'var(--color-success)':'var(--color-error)' }}>{won?_(lang, '🎉 Cleared!'):_(lang, '💥 Game Over')}</p>}
      <button onClick={()=>newGame(diff)} style={{ padding:'var(--spacing-sm) var(--spacing-md)', background:'var(--color-primary)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', cursor:'pointer', fontWeight:600 }}>{_(lang, 'Restart')}</button>
      <p style={{ fontSize:'0.8rem', color:'var(--color-text-secondary)', marginTop:'var(--spacing-sm)' }}>{_(lang, 'Left-click reveal, right-click flag')}</p>
    </div>
  );
}
