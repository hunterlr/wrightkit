'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { readRecentTools, type RecentTool } from '@/components/RecentTools';

function prettify(slug: string): string {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function RecentToolsBar({
  lang,
  label,
  toolTitles,
}: {
  lang: string;
  label: string;
  toolTitles: Record<string, string>;
}) {
  const prefix = lang === 'en' ? '' : '/' + lang;
  const [recent, setRecent] = useState<RecentTool[]>([]);

  useEffect(() => {
    setRecent(readRecentTools(lang));
  }, [lang]);

  if (recent.length === 0) return null;

  return (
    <section className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 0 }}>
      <h2 style={{ textAlign: 'center', marginBottom: 'var(--spacing-md)', fontSize: '1.25rem' }}>
        {label}
      </h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 'var(--spacing-sm)', maxWidth: '900px', margin: '0 auto' }}>
        {recent.slice(0, 8).map((r) => {
          const title = toolTitles[r.slug] || prettify(r.slug);
          return (
            <Link
              key={r.cat + '-' + r.slug}
              href={prefix + '/' + r.cat + '/' + r.slug + '/'}
              style={{
                display: 'inline-block',
                padding: '8px 16px',
                background: 'var(--color-card-bg)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                color: 'var(--color-text)',
                fontSize: '0.875rem',
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-primary)'; (e.currentTarget as HTMLElement).style.color = 'var(--color-primary)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text)'; }}
            >
              🕘 {title}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
