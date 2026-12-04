'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function YoutubeTitleGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('clickbait');
  const [titles, setTitles] = useState<string[]>([]);

  const generate = () => {
    if (!topic.trim()) return;
    const t = topic.trim();
    const templates: Record<string, string[]> = {
      clickbait: [
        `You Won't Believe What Happened When I ${t}...`,
        `${t} (GONE WRONG) - How I Finally Succeeded`,
        `The Truth About ${t} Nobody Talks About`,
        `I Tried ${t} for 30 Days - Here's What Happened`,
        `${t}: The Secret That Changed Everything`,
      ],
      informational: [
        `Complete Guide to ${t} - Everything You Need to Know`,
        `How to Master ${t} in 2026`,
        `${t} Explained: A Beginner's Guide`,
        `Top 10 Tips for ${t}`,
        `Understanding ${t}: Step by Step Tutorial`,
      ],
      question: [
        `Is ${t} Worth It in 2026?`,
        `Why is ${t} So Popular Right Now?`,
        `Can ${t} Really Change Your Life?`,
        `What Nobody Tells You About ${t}?`,
        `How Does ${t} Actually Work?`,
      ],
      emotional: [
        `${t} Made Me Cry - An Emotional Journey`,
        `The Inspiring Story Behind ${t}`,
        `How ${t} Changed My Life Forever`,
        `${t}: A Story of Failure and Redemption`,
        `From Zero to Hero: My ${t} Journey`,
      ],
    };
    setTitles(templates[style] || templates.clickbait);
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'YouTube Title Generator')}</h3>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Video Topic')}</label>
        <input type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder={_(lang, 'Enter your video topic...')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.95rem', fontFamily: 'inherit' }} />
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Style')}</label>
        <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap' }}>
          {[{ value: 'clickbait', label:_(lang, 'Clickbait') }, { value: 'informational', label:_(lang, 'Informational') }, { value: 'question', label:_(lang, 'Question') }, { value: 'emotional', label:_(lang, 'Emotional') }].map(s => (
            <button key={s.value} onClick={() => setStyle(s.value)} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', border: style === s.value ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: style === s.value ? 'var(--color-primary-light)' : 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.8rem', cursor: 'pointer' }}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <button onClick={generate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer', marginBottom: 'var(--spacing-md)' }}>
        {_(lang, 'Generate Titles')}
      </button>
      {titles.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
          {titles.map((title, i) => (
            <div key={i} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', color: 'var(--color-text)', cursor: 'pointer' }}>
              {title}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}