import Link from 'next/link'
import { t } from '@/lib/i18n'
import { getToolCardData } from '@/lib/toolCardData'

import { SITE_URL, SITE_NAME } from '@/lib/site';
const catIcons: Record<string, string> = {
  finance: '💰', health: '❤️',
  'text-tools': '✏️', 'developer-tools': '💻', converters: '🔄', other: '🧰', calculators: '🧪',
  'hash-tools': '🔒', 'image-tools': '🖼️', 'pdf-tools': '📄', charts: '📊', games: '🎮',
}

const catPageStyles = `
  .cat-tool-card { padding: var(--spacing-lg); background: var(--color-card-bg); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); transition: box-shadow 0.2s, transform 0.2s; height: 100%; }
  .cat-tool-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
  .cat-tool-card p { font-size: 0.85rem; color: var(--color-text-secondary); margin: 0; line-height: 1.4; }
  .cat-chips { display: flex; flex-wrap: wrap; gap: var(--spacing-xs); margin: 0 0 var(--spacing-xl); }
  .cat-chip { display: inline-block; padding: 0.35rem 0.75rem; font-size: 0.875rem; color: var(--color-primary); background: var(--color-bg-secondary); border: 1px solid var(--color-border); border-radius: 999px; text-decoration: none; }
  .cat-chip:hover { border-color: var(--color-primary); }
  .cat-highlight { padding: var(--spacing-lg); background: var(--color-bg-secondary); border-left: 3px solid var(--color-primary); border-radius: var(--radius-sm); }
  .cat-highlight h3 { margin: 0 0 var(--spacing-xs); font-size: 1rem; }
  .cat-highlight p { margin: 0; font-size: 0.9rem; line-height: 1.6; color: var(--color-text-secondary); }
  .cat-faq-item { margin-bottom: var(--spacing-md); }
  .cat-faq-item h3 { margin: 0 0 var(--spacing-2xs); font-size: 1rem; }
  .cat-faq-item p { margin: 0; font-size: 0.92rem; line-height: 1.65; color: var(--color-text-secondary); }
`

export type CategoryEditorial = {
  metaTitle: string
  metaDescription: string
  intro: string[]
  popularLabel: string
  popular: { slug: string; label: string }[]
  highlightsTitle: string
  highlights: { title: string; body: string }[]
  faqTitle: string
  faq: { q: string; a: string }[]
}

export function CategoryContent({ lang, category, toolKeys, editorial }: { lang: string; category: string; toolKeys: string[]; editorial?: CategoryEditorial }) {
  const prefix = lang === 'en' ? '' : '/' + lang
  const title = t(lang, 'common', `categories.${category}`)
  const desc = t(lang, 'common', `${category}.desc`)
  return (
    <>
      <style>{catPageStyles}</style>
      <div className="container" style={{ paddingTop: 'var(--spacing-2xl)', paddingBottom: 'var(--spacing-2xl)' }}>
        <nav style={{ fontSize: '0.875rem', marginBottom: 'var(--spacing-lg)', color: 'var(--color-text-muted)' }}>
          <Link href={`${prefix}/`} style={{ color: 'var(--color-text-muted)' }}>{t(lang, 'common', 'nav.home')}</Link>
          <span style={{ margin: '0 var(--spacing-xs)' }}>/</span>
          <span>{title}</span>
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-sm)' }}>
          <span style={{ fontSize: '2.5rem' }}>{catIcons[category] || '🔧'}</span>
          <h1 style={{ margin: 0 }}>{title}</h1>
        </div>
        <p style={{ fontSize: '1.05rem', maxWidth: '700px', marginBottom: 'var(--spacing-lg)' }}>{desc}</p>
        {editorial && (
          <div style={{ maxWidth: '760px', marginBottom: 'var(--spacing-lg)' }}>
            {editorial.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} style={{ fontSize: '0.95rem', lineHeight: 1.7, color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-sm)' }}>{paragraph}</p>
            ))}
          </div>
        )}
        {editorial && editorial.popular.length > 0 && (
          <>
            <h2 style={{ fontSize: '1rem', marginBottom: 'var(--spacing-sm)' }}>{editorial.popularLabel}</h2>
            <div className="cat-chips">
              {editorial.popular.map((item) => (
                <Link key={item.slug} href={`${prefix}/${category}/${item.slug}/`} className="cat-chip">
                  {t(lang, 'common', 'tools.' + item.slug) || item.label}
                </Link>
              ))}
            </div>
          </>
        )}
        <h2 style={{ fontSize: '1.25rem', marginTop: 'var(--spacing-xl)', marginBottom: 'var(--spacing-sm)' }}>{t(lang, 'common', 'categoryTools')}</h2>
        {!editorial && (
          <p style={{ fontSize: '0.95rem', maxWidth: '700px', marginBottom: 'var(--spacing-xl)', color: 'var(--color-text-secondary)' }}>{t(lang, 'common', `${category}.intro`) || desc}</p>
        )}
        {toolKeys.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl)', color: 'var(--color-text-muted)' }}>
            <p>{t(lang, 'common', 'tool.noToolsInCategory')}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--spacing-md)' }}>
            {toolKeys.map((slug) => {
              const card = getToolCardData(slug)
              const fallbackTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
              const toolTitle = t(lang, 'common', 'tools.' + slug) || (card ? (card.shortTitleEn || fallbackTitle) : fallbackTitle)
              // Empty fallback, not the default: t() echoes the key when a
              // translation is missing, and "toolDesc.some-slug" then renders
              // as the card text. Fall back to the English blurb instead.
              const toolDesc = t(lang, 'common', 'toolDesc.' + slug, '') || (card ? card.descEn : '')
              return (
                <Link key={slug} href={`${prefix}/${category}/${slug}/`} style={{ textDecoration: 'none' }}>
                  <div className="cat-tool-card">
                    <h3 style={{ fontSize: '1rem', marginBottom: 'var(--spacing-xs)' }}>{toolTitle}</h3>
                    <p>{toolDesc}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
        {editorial && editorial.highlights.length > 0 && (
          <section style={{ marginTop: 'var(--spacing-2xl)' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-md)' }}>{editorial.highlightsTitle}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--spacing-md)' }}>
              {editorial.highlights.map((item) => (
                <div key={item.title} className="cat-highlight">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        {editorial && editorial.faq.length > 0 && (
          <section style={{ marginTop: 'var(--spacing-2xl)', maxWidth: '760px' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-md)' }}>{editorial.faqTitle}</h2>
            {editorial.faq.map((item) => (
              <div key={item.q} className="cat-faq-item">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    
      {editorial && editorial.faq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": editorial.faq.map((item) => ({
                "@type": "Question",
                "name": item.q,
                "acceptedAnswer": { "@type": "Answer", "text": item.a },
              })),
            }),
          }}
        ></script>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": title,
            "description": desc,
            "url": `${SITE_URL}${prefix}/${category}/`,
            "isPartOf": { "@id": `${SITE_URL}/#website` },
          }),
        }}
      ></script>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": t(lang, 'common', 'nav.home'),
                "item": `${SITE_URL}${prefix}/`,
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": title,
                "item": `${SITE_URL}${prefix}/${category}/`,
              },
            ],
          }),
        }}
      ></script>
    </>
  )
}

