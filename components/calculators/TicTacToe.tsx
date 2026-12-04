'use client';
import { _ } from '@/lib/i18n';
import { useState, useEffect } from 'react';

interface Props { lang: string; toolSlug: string; }
type Cell = 'X'|'O'|null;
type Board = Cell[];

const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

function checkWin(b: Board, p: Cell): boolean {
  return wins.some(w => w.every(i => b[i]===p));
}

function getWinLine(b: Board): number[]|null {
  for (const w of wins) if (w.every(i=>b[i]===b[w[0]]) && b[w[0]]!==null) return w;
  return null;
}

function aiMove(b: Board): number {
  // Try to win
  for (let i=0;i<9;i++) if (!b[i]) { const t=[...b]; t[i]='O'; if (checkWin(t,'O')) return i; }
  // Block player
  for (let i=0;i<9;i++) if (!b[i]) { const t=[...b]; t[i]='X'; if (checkWin(t,'X')) return i; }
  // Center
  if (!b[4]) return 4;
  // Corners
  const corners=[0,2,6,8].filter(i=>!b[i]);
  if (corners.length>0) return corners[Math.floor(Math.random()*corners.length)];
  // Edges
  const edges=[1,3,5,7].filter(i=>!b[i]);
  if (edges.length>0) return edges[Math.floor(Math.random()*edges.length)];
  return -1;
}

export default function TicTacToe({ lang }: Props) {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X'|'O'>('X');
  const [score, setScore] = useState({ X:0, O:0, draw:0 });
  const [status, setStatus] = useState<'play'|'win'|'lose'|'draw'>('play');

  useEffect(() => {
    if (turn==='O' && status==='play') {
      const timer = setTimeout(() => {
        const idx = aiMove(board);
        if (idx>=0) {
          const nb = [...board]; nb[idx]='O';
          setBoard(nb);
          if (checkWin(nb,'O')) { setStatus('lose'); setScore(s=>({...s,O:s.O+1})); }
          else if (nb.every(Boolean)) { setStatus('draw'); setScore(s=>({...s,draw:s.draw+1})); }
          else setTurn('X');
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [turn, board, status]);

  function click(i: number) {
    if (board[i]||turn!=='X'||status!=='play') return;
    const nb = [...board]; nb[i]='X';
    setBoard(nb);
    if (checkWin(nb,'X')) { setStatus('win'); setScore(s=>({...s,X:s.X+1})); }
    else if (nb.every(Boolean)) { setStatus('draw'); setScore(s=>({...s,draw:s.draw+1})); }
    else setTurn('O');
  }

  function reset() { setBoard(Array(9).fill(null)); setTurn('X'); setStatus('play'); }

  const winLine = status!=='play' ? getWinLine(board) : null;
  const stext = status==='win'?(_(lang, 'You Win!')):status==='lose'?(_(lang, 'AI Wins')):status==='draw'?(_(lang, 'Draw')):(_(lang, 'Your Turn'));
  const scolor = status==='win'?'var(--color-success)':status==='lose'?'var(--color-error)':'var(--color-text-secondary)';

  return (
    <div style={{ background:'var(--color-card-bg)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-lg)', padding:'var(--spacing-lg)' }}>
      <h3 style={{ marginTop:0 }}>{_(lang, 'Tic Tac Toe')}</h3>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'var(--spacing-md)', flexWrap:'wrap', gap:'var(--spacing-sm)' }}>
        <span style={{ fontWeight:600 }}>{_(lang, 'W/L/D')}: {score.X}/{score.O}/{score.draw}</span>
        <span style={{ color:scolor, fontWeight:600 }}>{stext}</span>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,80px)', gap:'6px', marginBottom:'var(--spacing-md)', justifyContent:'center' }}>
        {board.map((v,i)=>(
          <button key={i} onClick={()=>click(i)} style={{ width:80, height:80, background:winLine?.includes(i)?'var(--color-success)':'var(--color-bg)', border:'2px solid var(--color-border)', borderRadius:'var(--radius-sm)', fontSize:'2rem', fontWeight:700, color:v==='X'?'var(--color-primary)':'var(--color-error)', cursor:v||status!=='play'?'default':'pointer' }}>{v||''}</button>
        ))}
      </div>
      <button onClick={reset} style={{ padding:'var(--spacing-sm) var(--spacing-md)', background:'var(--color-primary)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', cursor:'pointer', fontWeight:600 }}>{_(lang, 'Restart')}</button>
    </div>
  );
}
