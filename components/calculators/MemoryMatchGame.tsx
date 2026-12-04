'use client';
import { _ } from '@/lib/i18n';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface Props { lang: string; toolSlug: string; }

// One distinct symbol per possible pair. Hard deals 18 pairs, so the deck
// must hold at least 18 entries: reusing a symbol would put two unrelated
// cards with the same face on the board, and a player matching one of them
// would be marked wrong for a pair they had no way to tell apart.
const SYMBOLS = [
  '\u{1F680}', '\u{1F984}', '\u{1F33F}', '\u{1F4A1}', '\u{1F30D}',
  '\u{1F3AF}', '\u{1F451}', '\u{1F525}', '\u{1F4A9}', '\u{1F41B}',
  '\u{1F338}', '\u{1F577}', '\u{1F3B2}', '\u{1F9E9}', '\u{1F4B0}',
  '\u{1F48E}', '\u{1F9F0}', '\u{1F321}', '\u{1F331}', '\u{1F4DA}',
];
// Only the pair count differs by difficulty. The column count is not fixed:
// the grid sizes itself to the viewport so cards stay tappable on a phone.
const DIFFICULTY: Record<string, { pairs: number }> = {
  easy: { pairs: 8 },
  medium: { pairs: 12 },
  hard: { pairs: 18 },
};

type Card = { id: number; symbol: string; flipped: boolean; matched: boolean };

export default function MemoryMatchGame({ lang, toolSlug: _toolSlug }: Props) {
  const [difficulty, setDifficulty] = useState('easy');
  const [cards, setCards] = useState<Card[]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const [lock, setLock] = useState(false);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [best, setBest] = useState<Record<string, number>>({});
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const config = DIFFICULTY[difficulty];

  const deal = useCallback((level: string) => {
    const { pairs } = DIFFICULTY[level];
    if (pairs > SYMBOLS.length) {
      // Guards against a difficulty being added without extending SYMBOLS,
      // which would silently produce indistinguishable duplicate cards.
      throw new Error(`DIFFICULTY[${level}].pairs exceeds SYMBOLS.length`);
    }
    const deck: Card[] = [];
    for (let i = 0; i < pairs; i++) {
      const symbol = SYMBOLS[i];
      deck.push({ id: i * 2, symbol, flipped: false, matched: false });
      deck.push({ id: i * 2 + 1, symbol, flipped: false, matched: false });
    }
    // Fisher-Yates with Math.random: this is a game, not a security context.
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    setCards(deck);
    setFirst(null);
    setLock(false);
    setMoves(0);
    setMatchedPairs(0);
    setSeconds(0);
    setRunning(true);
  }, []);

  useEffect(() => { deal(difficulty); }, [deal, difficulty]);

  useEffect(() => {
    if (!running) return;
    timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [running]);

  const finished = matchedPairs === config.pairs && cards.length > 0;

  useEffect(() => {
    if (!finished) return;
    setRunning(false);
    if (timer.current) clearInterval(timer.current);
    setBest((b) => (b[difficulty] === undefined || seconds < b[difficulty] ? { ...b, [difficulty]: seconds } : b));
    // seconds is the value at the moment the last pair was matched.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  function flip(id: number) {
    if (lock || finished) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.matched || card.flipped) return;

    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, flipped: true } : c)));

    if (first === null) {
      setFirst(id);
      return;
    }

    setMoves((m) => m + 1);
    const a = cards.find((c) => c.id === first);
    const b = card;

    if (a && a.symbol === b.symbol) {
      setCards((prev) => prev.map((c) => (c.id === a.id || c.id === b.id ? { ...c, matched: true, flipped: true } : c)));
      setMatchedPairs((p) => p + 1);
      setFirst(null);
    } else {
      setLock(true);
      setTimeout(() => {
        setCards((prev) => prev.map((c) => (c.id === a?.id || c.id === b.id ? { ...c, flipped: false } : c)));
        setFirst(null);
        setLock(false);
      }, 750);
    }
  }

  const accuracy = useMemo(() => {
    // Perfect play needs exactly one move per pair.
    if (moves === 0) return 0;
    return Math.min(100, Math.round((config.pairs / moves) * 100));
  }, [moves, config.pairs]);

  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' };
  const cardStyle: React.CSSProperties = { background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' };

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div>
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-md)', flexWrap: 'wrap', marginBottom: 'var(--spacing-md)' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{_(lang, 'Memory Match Game')}</h2>
          <div>
            <label htmlFor="mm-diff" style={labelStyle}>{_(lang, 'Difficulty')}</label>
            <select id="mm-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} style={{
              padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)',
            }}>
              <option value="easy">{_(lang, 'Easy (8 pairs)')}</option>
              <option value="medium">{_(lang, 'Medium (12 pairs)')}</option>
              <option value="hard">{_(lang, 'Hard (18 pairs)')}</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap', fontSize: '0.95rem' }}>
          <span>{_(lang, 'Moves')}: <strong>{moves}</strong></span>
          <span>{_(lang, 'Pairs')}: <strong>{matchedPairs}/{config.pairs}</strong></span>
          <span>{_(lang, 'Time')}: <strong>{mm}:{ss}</strong></span>
          <span>{_(lang, 'Accuracy')}: <strong>{accuracy}%</strong></span>
          {best[difficulty] !== undefined && <span>{_(lang, 'Best on this level')}: <strong>{best[difficulty]}s</strong></span>}
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => deal(difficulty)} style={{
            padding: '0.45rem 1.1rem', cursor: 'pointer', border: 'none', borderRadius: 'var(--radius-sm)',
            background: 'var(--color-primary)', color: '#fff', fontWeight: 600,
          }}>{_(lang, 'New game')}</button>
        </div>

        {finished && (
          <p style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--spacing-md)' }}>
            {_(lang, 'Solved in')} {moves} {_(lang, 'moves and')} {mm}:{ss}. {_(lang, 'Perfect play needs exactly')} {config.pairs} {_(lang, 'moves.')}
          </p>
        )}

        {/*
          Six columns on a 320px screen leaves cards around 40px wide, which is
          below a comfortable tap target. The column count is therefore capped
          by the available width rather than fixed to the difficulty setting,
          and the grid stays centred when it uses fewer columns than the
          difficulty implies.
        */}
        <div role="grid" aria-label={_(lang, 'Memory card grid')} style={{
          display: 'grid',
          gridTemplateColumns: `repeat(auto-fit, minmax(min(58px, 100%), 1fr))`,
          gap: 'var(--spacing-sm)',
          maxWidth: 560,
          margin: '0 auto',
        }}>
          {cards.map((c) => {
            const shown = c.flipped || c.matched;
            return (
              <button
                key={c.id}
                type="button"
                role="gridcell"
                onClick={() => flip(c.id)}
                aria-label={shown ? c.symbol : _(lang, 'Hidden card')}
                style={{
                  aspectRatio: '1 / 1', cursor: c.matched ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 'clamp(1.1rem, 4vw, 1.75rem)', borderRadius: 'var(--radius-sm)',
                  border: '2px solid var(--color-border)',
                  background: c.matched ? 'var(--color-primary-light)' : shown ? 'var(--color-bg-secondary)' : 'var(--color-primary)',
                  color: shown ? 'var(--color-text)' : '#fff',
                  transition: 'background 120ms ease',
                  opacity: c.matched ? 0.75 : 1,
                  minWidth: 0,
                }}
              >
                <span aria-hidden="true">{shown ? c.symbol : '?'}</span>
              </button>
            );
          })}
        </div>

        <p style={{ marginTop: 'var(--spacing-lg)', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
          {_(lang, 'A card remembers where it is only after it has been revealed at least once, so the puzzle tests recall rather than matching. Perfect play is one move per pair, which is the floor the accuracy percentage is measured against.')}
        </p>
      </div>
    </div>
  );
}