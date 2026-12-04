'use client';
import { _ } from '@/lib/i18n';
import React, { useState, useMemo, useRef } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const COLOR_SCHEMES = [
  ['Vibrant','鲜艳',['#e74c3c','#e67e22','#f1c40f','#2ecc71','#1abc9c','#3498db','#9b59b6','#e84393']],
  ['Ocean','海洋',['#0077b6','#00b4d8','#48cae4','#90e0ef','#023e8a','#0096c7','#ade8f4','#caf0f8']],
  ['Sunset','日落',['#ff6b35','#f7931e','#ffc107','#ff5722','#e91e63','#9c27b0','#673ab7','#3f51b5']],
  ['Forest','森林',['#2d6a4f','#40916c','#52b788','#74c69d','#95d5b2','#1b4332','#386641','#6a994e']],
  ['Monochrome','单色',['#212529','#495057','#6c757d','#343a40','#4a4e69','#22223b','#1a1a2e','#0d1b2a']],
  ['Pastel','柔和',['#ffadad','#ffd6a5','#fdffb6','#caffbf','#9bf6ff','#a0c4ff','#bdb2ff','#ffc6ff']],
] as const;

const SHAPES = [
  ['Rectangle','矩形','rect'],
  ['Circle','圆形','circle'],
  ['Diamond','菱形','diamond'],
  ['Heart','心形','heart'],
  ['Star','星形','star'],
] as const;

const FONT_SIZES = [
  ['small','小',0.7],
  ['medium','中',1.0],
  ['large','大',1.4],
] as const;

const BG_COLORS = [
  ['#ffffff','白色'],
  ['#f8f9fa','浅灰'],
  ['#000000','黑色'],
  ['#fff3cd','暖黄'],
  ['#d1ecf1','浅蓝'],
  ['#f8d7da','浅粉'],
] as const;

const STOP_EN = new Set(['the','a','an','is','are','was','were','be','been','being','have','has','had','do','does','did','will','would','could','should','may','might','can','shall','to','of','in','for','on','with','at','by','from','it','its','this','that','and','or','but','not','no','if','then','as','up','out','so','my','your','his','her','our','their','i','you','he','she','we','they','me','him','us','them','what','which','who','where','when','how','all','each','every','both','few','more','most','other','some','than','too','very','just','about','also','into','only','over','such','after','before']);

function extractWords(text: string, customStop: Set<string>): string[] {
  const words: string[] = [];
  const en = (text.toLowerCase().match(/[a-z]+/g) || []) as string[];
  words.push(...en);
  const cn = text.match(/[\u4e00-\u9fff]+/g) as string[] || [] || [];
  cn.forEach(seg => {
    for (let i = 0; i < seg.length; i++) {
      words.push(seg[i]);
      if (i + 1 < seg.length) words.push(seg[i] + seg[i+1]);
    }
  });
  return words.filter(w => !customStop.has(w.toLowerCase()));
}

export default function WordCloudGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');
  const [shape, setShape] = useState<string>('rect');
  const [colorIdx, setColorIdx] = useState(0);
  const [maxWords, setMaxWords] = useState(50);
  const [hideStop, setHideStop] = useState(true);
  const [fontScale, setFontScale] = useState(1);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [customExclude, setCustomExclude] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scheme = COLOR_SCHEMES[colorIdx][2];

  const customStopSet = useMemo(() => {
    const s = new Set<string>();
    customExclude.split(/[,\s，、]+/).forEach(w => { if (w.trim()) s.add(w.trim().toLowerCase()); });
    return s;
  }, [customExclude]);

  const words = useMemo(() => {
    if (!text.trim()) return [];
    const freq: Record<string, number> = {};
    extractWords(text, customStopSet).forEach(w => {
      if (w.length < 2) return;
      if (hideStop && STOP_EN.has(w.toLowerCase())) return;
      freq[w] = (freq[w] || 0) + 1;
    });
    const entries = Object.entries(freq).sort((a,b) => b[1] - a[1]).slice(0, maxWords);
    const mx = entries.length ? entries[0][1] : 1;
    return entries.map(([word, count]) => ({word, count, weight: count / mx}));
  }, [text, maxWords, hideStop, customStopSet]);

  function drawCanvas() {
    const cv = canvasRef.current;
    if (!cv || !words.length) return;
    cv.width = 800;
    cv.height = 500;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 800, 500);
    const cx = 400;
    const cy = 250;
    words.forEach((w, idx) => {
      const fontSize = Math.round((14 + w.weight * 42) * fontScale);
      ctx.font = fontSize + 'px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = scheme[idx % scheme.length];
      const ang = idx * 137.5 * Math.PI / 180;
      const r = 10 + idx * 7;
      let rx = Math.min(r, shape === 'circle' ? 180 : 280);
      let ry = Math.min(r, shape === 'diamond' ? 160 : 180);
      if (shape === 'circle') ry = rx;
      const x = cx + Math.cos(ang) * rx;
      const y = cy + Math.sin(ang) * ry;
      ctx.save();
      ctx.translate(x, y);
      if (shape === 'diamond') ctx.rotate(Math.PI / 4);
      ctx.fillText(w.word, 0, 0);
      ctx.restore();
    });
  }

  function exportPng() {
    drawCanvas();
    setTimeout(() => {
      const lk = document.createElement('a');
      lk.download = 'word-cloud.png';
      lk.href = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
      lk.click();
    }, 100);
  }

  const resetVal = (fn: Function) => (e: any) => { fn(e.target.value); };
  const resetNum = (fn: Function) => (e: any) => { fn(Number(e.target.value)); };

  return (
    <div style={{background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)'}}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{marginBottom: 'var(--spacing-md)'}}>{ _(lang, 'Word Cloud Generator') }</h3>
      <div style={{marginBottom: 'var(--spacing-md)'}}>
        <label style={{display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem'}}>{ _(lang, 'Enter Text') }</label>
        <textarea value={text} onChange={resetVal(setText as any)} rows={4} placeholder={ _(lang, 'Paste text to generate word cloud (EN & CN)...') } style={{width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', resize: 'vertical', fontFamily: 'inherit'}} />
      </div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)'}}>
        <div>
          <label style={{display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem'}}>{ _(lang, 'Shape') }</label>
          <select value={shape} onChange={resetVal(setShape as any)} style={{width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem'}}>
            {SHAPES.map(s => <option key={s[2]} value={s[2]}>{_(lang, s[0])}</option>)}
          </select>
        </div>
        <div>
          <label style={{display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem'}}>{ _(lang, 'Color') }</label>
          <select value={colorIdx} onChange={resetNum(setColorIdx as any)} style={{width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem'}}>
            {COLOR_SCHEMES.map((s, i) => <option key={i} value={i}>{_(lang, s[0])}</option>)}
          </select>
        </div>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)'}}>
        <div>
          <label style={{display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem'}}>{ _(lang, 'Font Size') }</label>
          <select value={fontScale} onChange={(e) => setFontScale(Number(e.target.value))} style={{width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem'}}>
            {FONT_SIZES.map(s => <option key={s[0]} value={s[2]}>{_(lang, s[0])}</option>)}
          </select>
        </div>
        <div>
          <label style={{display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem'}}>{ _(lang, 'Background') }</label>
          <select value={bgColor} onChange={(e) => setBgColor(e.target.value)} style={{width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem'}}>
            {BG_COLORS.map(c => <option key={c[0]} value={c[0]}>{_(lang, c[1])}</option>)}
          </select>
        </div>
      </div>
      <div style={{marginBottom: 'var(--spacing-md)'}}>
        <label style={{display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem'}}>
          <span>{ _(lang, 'Max Words') }</span>
          <span style={{color: 'var(--color-text)'}}>{maxWords}</span>
        </label>
        <input type="range" min={10} max={200} step={5} value={maxWords} onChange={resetNum(setMaxWords as any)} style={{width: '100%'}} />
      </div>
      <label style={{display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)', fontSize: '0.875rem', color: 'var(--color-text-secondary)', cursor: 'pointer'}}>
        <input type="checkbox" checked={hideStop} onChange={(e) => {setHideStop(e.target.checked);}} />
        { _(lang, 'Filter stop words (the, and, is...)') }
      </label>
      <div style={{marginBottom: 'var(--spacing-md)'}}>
        <label style={{display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem'}}>{ _(lang, 'Custom Exclude Words (comma separated)') }</label>
        <input type="text" value={customExclude} onChange={(e) => setCustomExclude(e.target.value)} placeholder={ _(lang, 'e.g. test,ignore,skip') } style={{width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem'}} />
      </div>
      {words.length > 0 && (
        <div style={{marginBottom: 'var(--spacing-md)'}}>
          <div style={{padding: 'var(--spacing-lg)', background: bgColor, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', display: 'flex', flexWrap: 'wrap', gap: '4px 8px', alignItems: 'center', justifyContent: 'center', minHeight: '150px', lineHeight: 1.6}}>
            {words.map((w, i) => (
              <span key={w.word} style={{fontSize: ((0.75 + w.weight * 1.75) * fontScale) + 'rem', fontWeight: w.weight > 0.7 ? 700 : w.weight > 0.4 ? 600 : 400, color: scheme[i % scheme.length], padding: '0 2px'}}>{w.word}</span>
            ))}
          </div>
          <div style={{marginTop: 'var(--spacing-sm)', fontSize: '0.75rem', color: 'var(--color-text-muted)'}}>
            {_(lang, 'Showing {n} top words').replace('{n}', String(words.length))}
          </div>
        </div>
      )}
      {words.length > 0 && (
        <div style={{marginBottom: 'var(--spacing-md)'}}>
          <details style={{fontSize: '0.875rem', color: 'var(--color-text-secondary)'}}>
            <summary style={{cursor: 'pointer', marginBottom: 'var(--spacing-sm)'}}>{ _(lang, '📊 Word Frequency') }</summary>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '4px var(--spacing-sm)', padding: 'var(--spacing-sm)', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', maxHeight: '200px', overflowY: 'auto'}}>
              {words.slice(0, 50).map(w => (
                <div key={w.word+'-stat'} style={{display: 'flex', justifyContent: 'space-between', gap: '4px'}}>
                  <span style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{w.word}</span>
                  <span style={{color: 'var(--color-text-muted)', flexShrink: 0}}>{w.count}</span>
                </div>
              ))}
            </div>
          </details>
        </div>
      )}
      {words.length > 0 && (
        <div style={{display: 'flex', gap: 'var(--spacing-sm)'}}>
          <canvas ref={canvasRef} style={{display: 'none'}} />
          <button onClick={drawCanvas} style={{flex: 1, padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer'}}>{ _(lang, '🎨 Render Image') }</button>
          <button onClick={exportPng} style={{flex: 1, padding: 'var(--spacing-sm) var(--spacing-md)', background: '#22c55e', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer'}}>{ _(lang, '📥 Download PNG') }</button>
        </div>
      )}
      <div style={{marginTop: 'var(--spacing-lg)'}}>
        <AdContainer slot="bottom" lang={lang} />
      </div>
    </div>
  );
}
