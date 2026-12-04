import { _ } from '@/lib/i18n';
import Link from 'next/link'
import { PageSchema } from './PageSchema'

interface GuidesHubProps {
  lang: string
  guides: Array<{
    slug: string
    title: string
    description: string
    keywords: string[]
    toolSlug: string
    category: string
  }>
  dataPages?: Array<{
    slug: string
    title: string
    description: string
  }>
}

export function GuidesHub({ lang, guides, dataPages }: GuidesHubProps) {
  const prefix = lang === 'en' ? '' : '/' + lang

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)' }}>
      <PageSchema lang={lang} path="/guides" name={_(lang, 'Tool Guides and Tutorials')} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: _(lang, 'Tool Guides and Tutorials'),
            description: _(lang, 'Learn how to use WrightKit tools effectively with our free guides'),
            numberOfItem: guides.length,
          }),
        }}
      ></script>
      <h1 style={{ textAlign: 'center', marginBottom: 'var(--spacing-sm)' }}>
        { _(lang, '📚 Tool Guides and Tutorials') }
      </h1>
      <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', maxWidth: '640px', margin: '0 auto var(--spacing-2xl)' }}>
        { _(lang, 'In-depth guides covering formulas, use cases, and practical tips for our most popular tools') }
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--spacing-lg)' }}>
        {guides.map(function(g) {
          return (
            <Link key={g.slug} href={prefix + '/guides/' + g.slug + '/'} style={{ textDecoration: 'none' }}>
              <article style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', transition: 'box-shadow 0.2s, transform 0.2s', cursor: 'pointer', height: '100%' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-sm)', color: 'var(--color-primary)' }}>{g.title}</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)', lineHeight: 1.5 }}>{g.description}</p>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                  { _(lang, 'Read More →') }
                </span>
              </article>
            </Link>
          )
        })}
      </div>
      {dataPages && dataPages.length > 0 && (
        <section style={{ marginTop: 'var(--spacing-2xl)' }}>
          <h2 style={{ marginBottom: 'var(--spacing-sm)' }}>Data and comparisons</h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
            Worked tables with exact figures, assumptions stated, and links to the calculators used to produce them.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--spacing-lg)' }}>
            {dataPages.map(function(page) {
              return (
                <Link key={page.slug} href={prefix + '/data/' + page.slug + '/'} style={{ textDecoration: 'none' }}>
                  <article style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', height: '100%' }}>
                    <h3 style={{ fontSize: '1.05rem', marginBottom: 'var(--spacing-sm)', color: 'var(--color-primary)' }}>{page.title}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{page.description}</p>
                  </article>
                </Link>
              )
            })}
          </div>
        </section>
      )}
      <div style={{ marginTop: 'var(--spacing-2xl)', padding: 'var(--spacing-lg)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
        <h2 style={{ marginBottom: 'var(--spacing-sm)' }}>{ _(lang, 'Cannot Find What You Need?') }</h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)' }}>
          { _(lang, 'Browse all our tools or use the search function') }
        </p>
        <Link href={prefix + '/all-tools/'} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          { _(lang, 'View All Tools →') }
        </Link>
      </div>
    </div>
  )
}
