'use client';
import { _ } from '@/lib/i18n';
import { useState, useRef, useCallback } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function TextToSpeech({ lang, toolSlug: _toolSlug }: Props) {
  const [text, setText] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  const loadVoices = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    synthRef.current = window.speechSynthesis;
    const v = synthRef.current.getVoices();
    setVoices(v);
    if (v.length > 0 && !selectedVoice) {
      const preferred = v.find(vv => lang === 'zh' ? /zh|cmn|chinese/i.test(vv.lang) : /en/i.test(vv.lang));
      setSelectedVoice(preferred ? preferred.voiceURI : v[0].voiceURI);
    }
  }, [lang, selectedVoice]);

  function speak() {
    if (!text.trim() || !synthRef.current) return;
    synthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    const voice = voices.find(vv => vv.voiceURI === selectedVoice);
    if (voice) utterance.voice = voice;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synthRef.current.speak(utterance);
    if (voices.length === 0) loadVoices();
  }

  function stop() {
    if (synthRef.current) synthRef.current.cancel();
    setSpeaking(false);
  }

  function pauseSpeech() { if (synthRef.current) synthRef.current.pause(); }
  function resumeSpeech() { if (synthRef.current) synthRef.current.resume(); }

  const charCount = text.length;

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Text to Speech')}</h3>
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={{ display:'block',marginBottom:'var(--spacing-xs)',color:'var(--color-text-secondary)',fontSize:'0.875rem' }}>{_(lang, 'Text to Speak')}</label>
          <textarea value={text} onChange={e=>setText(e.target.value)} rows={5} placeholder={_(lang, 'Enter text to speak...')} style={{ width:'100%',padding:'var(--spacing-sm) var(--spacing-md)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'1rem',resize:'vertical' }} />
          <div style={{ fontSize:'0.75rem',color:'var(--color-text-muted)',marginTop:4 }}>{_(lang, 'Characters: ') + charCount}</div>
        </div>
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(150px, 1fr))',gap:'var(--spacing-md)',marginBottom:'var(--spacing-md)' }}>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Rate')}: {rate.toFixed(1)}</label>
            <input type="range" min="0.5" max="2" step="0.1" value={rate} onChange={e=>setRate(parseFloat(e.target.value))} style={{ width:'100%' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Pitch')}: {pitch.toFixed(1)}</label>
            <input type="range" min="0" max="2" step="0.1" value={pitch} onChange={e=>setPitch(parseFloat(e.target.value))} style={{ width:'100%' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Volume')}: {volume.toFixed(1)}</label>
            <input type="range" min="0" max="1" step="0.1" value={volume} onChange={e=>setVolume(parseFloat(e.target.value))} style={{ width:'100%' }} />
          </div>
        </div>
        <div style={{ marginBottom:'var(--spacing-md)' }}>
          <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>{_(lang, 'Voice')}</label>
          <select value={selectedVoice} onChange={e=>setSelectedVoice(e.target.value)} onFocus={loadVoices} style={{ padding:'var(--spacing-xs) var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.875rem',width:'100%' }}>
            {voices.length === 0 && <option value="">{_(lang, 'Click to load voices...')}</option>}
            {voices.map(vv => <option key={vv.voiceURI} value={vv.voiceURI}>{vv.name} ({vv.lang})</option>)}
          </select>
        </div>
        <div style={{ display:'flex',gap:'var(--spacing-sm)',flexWrap:'wrap' }}>
          <button onClick={speak} disabled={!text.trim() || speaking} style={{ padding:'var(--spacing-sm) var(--spacing-md)',background:speaking?'var(--color-text-muted)':'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.9rem',cursor:text.trim()?'pointer':'not-allowed',fontWeight:600 }}>
            {speaking ? (_(lang, 'Speaking...')) : (_(lang, '▶ Speak'))}
          </button>
          <button onClick={pauseSpeech} disabled={!speaking} style={{ padding:'var(--spacing-sm) var(--spacing-md)',background:'#f59e0b',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.9rem',cursor:'pointer',fontWeight:600,opacity:speaking?1:0.5 }}>
            {_(lang, '\u23F8 Pause')}
          </button>
          <button onClick={resumeSpeech} style={{ padding:'var(--spacing-sm) var(--spacing-md)',background:'#22c55e',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.9rem',cursor:'pointer',fontWeight:600 }}>
            {_(lang, '\u23EF Resume')}
          </button>
          <button onClick={stop} style={{ padding:'var(--spacing-sm) var(--spacing-md)',background:'#ef4444',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.9rem',cursor:'pointer',fontWeight:600 }}>
            {_(lang, '\u23F9 Stop')}
          </button>
        </div>
      </div>
    </div>
  );
}
