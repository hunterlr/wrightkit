'use client';
import { _ } from '@/lib/i18n';
import { useState, useEffect, useRef, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }
const SIZE = 20;
const CELL = 18;

// On-screen direction pad, shown under the board so touch screens can steer.
const padBtn = {
  width: 48, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
  fontSize: '1.15rem', lineHeight: 1, cursor: 'pointer', touchAction: 'manipulation',
} as const;

type Point = { x:number; y:number };
type Dir = 'up'|'down'|'left'|'right';

function randomFood(snake: Point[]): Point {
  let p: Point;
  do { p = { x:Math.floor(Math.random()*SIZE), y:Math.floor(Math.random()*SIZE) }; }
  while (snake.some(s=>s.x===p.x&&s.y===p.y));
  return p;
}

export default function SnakeGame({ lang }: Props) {
  const [snake, setSnake] = useState<Point[]>([{x:10,y:10},{x:9,y:10},{x:8,y:10}]);
  const [food, setFood] = useState<Point>({x:15,y:10});
  const [dir, setDir] = useState<Dir>('right');
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  // Distinguishes "not started yet" from "paused": both have running === false,
  // but the first needs a Start button and the second a Resume button. Without
  // this the only way out of a pause was Restart, which threw the run away.
  const [started, setStarted] = useState(false);
  const dirRef = useRef(dir);
  dirRef.current = dir;

  const reset = () => {
    setSnake([{x:10,y:10},{x:9,y:10},{x:8,y:10}]); setFood({x:15,y:10});
    setDir('right'); setScore(0); setGameOver(false); setRunning(true); setStarted(true);
  };

  const togglePause = () => { if (!gameOver) setRunning(r=>!r); };

  // Same guard for the keyboard and the on-screen arrows: a straight 180° turn
  // would drive the head into its own neck, so it is dropped.
  const turn = useCallback((nd: Dir) => {
    const opp: Record<Dir,Dir> = { up:'down', down:'up', left:'right', right:'left' };
    if (opp[nd]!==dirRef.current) setDir(nd);
  }, []);

  // Swipe across the board on touch screens, with the same left/up/down/right map.
  const swipeStart = useRef<{ x:number; y:number } | null>(null);
  const onBoardTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    swipeStart.current = { x:t.clientX, y:t.clientY };
  };
  const onBoardTouchEnd = (e: React.TouchEvent) => {
    const s = swipeStart.current;
    swipeStart.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 'right' : 'left');
    else turn(dy > 0 ? 'down' : 'up');
  };

  const step = useCallback(() => {
    setSnake(prev => {
      const head = { ...prev[0] };
      const d = dirRef.current;
      if (d==='up') head.y--; else if (d==='down') head.y++;
      else if (d==='left') head.x--; else head.x++;
      if (head.x<0||head.x>=SIZE||head.y<0||head.y>=SIZE) { setGameOver(true); setRunning(false); return prev; }
      if (prev.some(s=>s.x===head.x&&s.y===head.y)) { setGameOver(true); setRunning(false); return prev; }
      const ate = head.x===food.x&&head.y===food.y;
      const ns = [head, ...prev];
      if (ate) { setScore(s=>{const ns2=s+10; if (ns2>best) setBest(ns2); return ns2;}); setFood(randomFood(ns)); }
      else ns.pop();
      return ns;
    });
  }, [food, best]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const map: Record<string,Dir> = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', w:'up', s:'down', a:'left', d:'right' };
      const nd = map[e.key];
      if (nd) { e.preventDefault(); turn(nd); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [turn]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(step, 120);
    return () => clearInterval(id);
  }, [running, step]);

  return (
    <div style={{ background:'var(--color-card-bg)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-lg)', padding:'var(--spacing-lg)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--spacing-md)', flexWrap:'wrap', gap:'var(--spacing-sm)' }}>
        <h3 style={{ margin:0 }}>{_(lang, 'Snake Game')}</h3>
        <div style={{ display:'flex', gap:'var(--spacing-sm)' }}>
          <span style={{ background:'var(--color-primary-light)', padding:'4px 12px', borderRadius:'var(--radius-sm)', fontWeight:600 }}>{_(lang, 'Score')}: {score}</span>
          <span style={{ background:'var(--color-bg)', padding:'4px 12px', borderRadius:'var(--radius-sm)' }}>{_(lang, 'Best')}: {best}</span>
        </div>
      </div>
      {/* The board shrinks on narrow screens, so the cells are laid out in
          percentages: pixel offsets would leave the snake in the old 18px grid
          once the board got narrower than SIZE*CELL. */}
      <div
        onTouchStart={onBoardTouchStart}
        onTouchEnd={onBoardTouchEnd}
        data-snake-board=""
        style={{ position:'relative', width:'100%', maxWidth:SIZE*CELL, aspectRatio:'1 / 1', background:'var(--color-bg)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-sm)', margin:'0 auto', overflow:'hidden', touchAction:'none', WebkitUserSelect:'none', userSelect:'none' }}
      >
        {snake.map((s,i)=>(
          <div key={i} style={{ position:'absolute', width:`calc(${100/SIZE}% - 1px)`, height:`calc(${100/SIZE}% - 1px)`, left:`${(s.x*100)/SIZE}%`, top:`${(s.y*100)/SIZE}%`, background:i===0?'var(--color-primary)':'var(--color-success)', borderRadius:'3px' }} />
        ))}
        <div style={{ position:'absolute', width:`calc(${100/SIZE}% - 1px)`, height:`calc(${100/SIZE}% - 1px)`, left:`${(food.x*100)/SIZE}%`, top:`${(food.y*100)/SIZE}%`, background:'var(--color-error)', borderRadius:'50%' }} />
      </div>
      <div style={{ display:'flex', gap:'var(--spacing-sm)', marginTop:'var(--spacing-md)' }}>
        {!started ? (
          <button onClick={reset} style={{ padding:'var(--spacing-sm) var(--spacing-md)', background:'var(--color-primary)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', cursor:'pointer', fontWeight:600 }}>{_(lang, 'Start')}</button>
        ) : gameOver ? (
          <button onClick={reset} style={{ padding:'var(--spacing-sm) var(--spacing-md)', background:'var(--color-primary)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', cursor:'pointer', fontWeight:600 }}>{_(lang, 'Restart')}</button>
        ) : running ? (
          <button onClick={togglePause} style={{ padding:'var(--spacing-sm) var(--spacing-md)', background:'var(--color-primary)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', cursor:'pointer', fontWeight:600 }}>{_(lang, 'Pause')}</button>
        ) : (
          <>
            <button onClick={togglePause} style={{ padding:'var(--spacing-sm) var(--spacing-md)', background:'var(--color-primary)', color:'#fff', border:'none', borderRadius:'var(--radius-sm)', cursor:'pointer', fontWeight:600 }}>{_(lang, 'Resume')}</button>
            <button onClick={reset} style={{ padding:'var(--spacing-sm) var(--spacing-md)', background:'var(--color-bg)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-sm)', cursor:'pointer' }}>{_(lang, 'Restart')}</button>
          </>
        )}
      </div>
      <div data-game-grid="pad" data-game-pad="snake" style={{ display:'grid', gridTemplateColumns:'repeat(3, 48px)', gap:'6px', justifyContent:'center', marginTop:'var(--spacing-md)' }}>
        <span />
        <button onClick={()=>turn('up')} aria-label={_(lang, 'Move up')} style={padBtn}>↑</button>
        <span />
        <button onClick={()=>turn('left')} aria-label={_(lang, 'Move left')} style={padBtn}>←</button>
        <button onClick={()=>turn('down')} aria-label={_(lang, 'Move down')} style={padBtn}>↓</button>
        <button onClick={()=>turn('right')} aria-label={_(lang, 'Move right')} style={padBtn}>→</button>
      </div>
      <p style={{ fontSize:'0.8rem', color:'var(--color-text-secondary)', marginTop:'var(--spacing-sm)' }}>{_(lang, 'Use arrow keys or WASD to steer')}</p>
    </div>
  );
}
