import { _ } from '@/lib/i18n';
import Link from 'next/link'

import { SITE_URL, OGP_IMAGE } from '@/lib/site';

interface GuidesDetailProps {
  lang: string
  slug: string
  guideData: {
    title: string
    description?: string
    body: Array<{ heading: string; content: string }>
    relatedTools: Array<{ slug: string; category: string; label: string }>
  } | null
}

export function GuidesDetail({ lang, slug, guideData }: GuidesDetailProps) {
  if (!guideData) return null
  
  const prefix = lang === 'en' ? '' : '/' + lang

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)', maxWidth: '800px' }}>
      <nav style={{ fontSize: '0.875rem', marginBottom: 'var(--spacing-lg)', color: 'var(--color-text-muted)' }}>
        <Link href={prefix + '/'} style={{ color: 'var(--color-text-muted)' }}>{ _(lang, 'Home') }</Link>
        <span style={{ margin: '0 var(--spacing-xs)' }}>/</span>
        <Link href={prefix + '/guides/'} style={{ color: 'var(--color-text-muted)' }}>{ _(lang, 'Guides') }</Link>
        <span style={{ margin: '0 var(--spacing-xs)' }}>/</span>
        <span>{guideData.title}</span>
      </nav>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: guideData.title,
            description: guideData.description || guideData.body?.[0]?.content || '',
            inLanguage: lang,
            datePublished: '2026-07-09T00:00:00Z',
            dateModified: '2026-07-09T00:00:00Z',
            image: [OGP_IMAGE],
            author: { '@type': 'Organization', name: 'WrightKit', url: SITE_URL },
            publisher: {
              '@type': 'Organization',
              name: 'WrightKit',
              logo: { '@type': 'ImageObject', url: OGP_IMAGE },
            },
            mainEntityOfPage: { '@type': 'WebPage', '@id': SITE_URL + prefix + '/guides/' + slug + '/' },
          }),
        }}
      ></script>

      {/* The visible breadcrumb above states the same trail in the markup, but
          a crawler that only reads structured data had no way to learn that a
          guide sits under Home > Guides. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: _(lang, 'Home'), item: `${SITE_URL}${prefix}/` },
              { '@type': 'ListItem', position: 2, name: _(lang, 'Guides'), item: `${SITE_URL}${prefix}/guides/` },
              { '@type': 'ListItem', position: 3, name: guideData.title, item: `${SITE_URL}${prefix}/guides/${slug}/` },
            ],
          }),
        }}
      ></script>

      <article>
        <h1 style={{ marginBottom: 'var(--spacing-lg)' }}>{guideData.title}</h1>

        {guideData.body?.map(function(section, i) {
          return (
            <section key={i} style={{ marginTop: 'var(--spacing-xl)' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-sm)' }}>{section.heading}</h2>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>{section.content}</p>
            </section>
          )
        })}

        <section style={{ marginTop: 'var(--spacing-2xl)', padding: 'var(--spacing-lg)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Related Tools') }</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 'var(--spacing-sm)' }}>
            {guideData.relatedTools?.map(function(tool) {
              return (
                <Link key={tool.slug} href={prefix + '/' + tool.category + '/' + tool.slug + '/'} style={{ textDecoration: 'none' }}>
                  <div style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', color: 'var(--color-primary)', textAlign: 'center' }}>
                    {tool.label}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      </article>
    </div>
  )
}

export function getGuideSlugs(): string[] {
  try {
    const guideContent = require('@/locales/en/guide-content.json')
    return Object.keys(guideContent)
  } catch {
    return []
  }
}
