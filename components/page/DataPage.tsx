import Link from 'next/link'
import { SITE_URL, OGP_IMAGE } from '@/lib/site'

export interface DataPageSection {
  heading: string
  paragraphs: string[]
  table?: {
    caption?: string
    headers: string[]
    rows: string[][]
  }
}

export interface DataPageContent {
  title: string
  seoTitle: string
  seoDescription: string
  updated: string
  intro: string
  sections: DataPageSection[]
  faq: Array<{ question: string; answer: string }>
  relatedTools: Array<{ slug: string; category: string; label: string }>
  guide?: { slug: string; label: string }
}

export function DataPage({ slug, page, siblings }: { slug: string; page: DataPageContent; siblings?: Array<{ slug: string; title: string }> }) {
  const url = `${SITE_URL}/data/${slug}/`

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)', maxWidth: '860px' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: page.title,
            description: page.seoDescription,
            inLanguage: 'en',
            datePublished: `${page.updated}T00:00:00Z`,
            dateModified: `${page.updated}T00:00:00Z`,
            image: [OGP_IMAGE],
            author: { '@type': 'Organization', name: 'WrightKit', url: SITE_URL },
            publisher: {
              '@type': 'Organization',
              name: 'WrightKit',
              logo: { '@type': 'ImageObject', url: OGP_IMAGE },
            },
            mainEntityOfPage: { '@type': 'WebPage', '@id': url },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Data and comparisons', item: `${SITE_URL}/data/` },
              { '@type': 'ListItem', position: 3, name: page.title, item: url },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: page.faq.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          }),
        }}
      />

      <nav style={{ fontSize: '0.875rem', marginBottom: 'var(--spacing-lg)', color: 'var(--color-text-muted)' }}>
        <Link href="/" style={{ color: 'var(--color-text-muted)' }}>Home</Link>
        <span style={{ margin: '0 var(--spacing-xs)' }}>/</span>
        <Link href="/data/" style={{ color: 'var(--color-text-muted)' }}>Data</Link>
        <span style={{ margin: '0 var(--spacing-xs)' }}>/</span>
        <span>{page.title}</span>
      </nav>

      <article>
        <h1 style={{ marginBottom: 'var(--spacing-sm)' }}>{page.title}</h1>
        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-lg)' }}>
          Last updated: {page.updated}
        </p>
        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, fontSize: '1.05rem' }}>{page.intro}</p>
        {page.guide && (
          <p style={{ marginTop: 'var(--spacing-sm)', fontSize: '0.9rem' }}>
            Background: <Link href={`/guides/${page.guide.slug}/`} style={{ color: 'var(--color-primary)' }}>{page.guide.label}</Link>
          </p>
        )}

        {page.sections.map((section) => (
          <section key={section.heading} style={{ marginTop: 'var(--spacing-xl)' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-sm)' }}>{section.heading}</h2>
            {section.paragraphs.map((paragraph, i) => (
              <p key={i} style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: 'var(--spacing-sm)' }}>
                {paragraph}
              </p>
            ))}
            {section.table && (
              <div style={{ overflowX: 'auto', marginTop: 'var(--spacing-md)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  {section.table.caption && (
                    <caption style={{ captionSide: 'top', textAlign: 'left', fontSize: '0.8rem', color: 'var(--color-text-muted)', paddingBottom: 'var(--spacing-xs)' }}>
                      {section.table.caption}
                    </caption>
                  )}
                  <thead>
                    <tr>
                      {section.table.headers.map((header) => (
                        <th
                          key={header}
                          style={{
                            textAlign: header === section.table!.headers[0] ? 'left' : 'right',
                            padding: '10px 12px',
                            borderBottom: '2px solid var(--color-border)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row) => (
                      <tr key={row.join('|')}>
                        {row.map((cell, i) => (
                          <td
                            key={i}
                            style={{
                              textAlign: i === 0 ? 'left' : 'right',
                              padding: '10px 12px',
                              borderBottom: '1px solid var(--color-border)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        <section style={{ marginTop: 'var(--spacing-2xl)' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--spacing-sm)' }}>Frequently asked questions</h2>
          {page.faq.map((item) => (
            <div key={item.question} style={{ marginTop: 'var(--spacing-md)' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 'var(--spacing-xs)' }}>{item.question}</h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>{item.answer}</p>
            </div>
          ))}
        </section>

        <section style={{ marginTop: 'var(--spacing-2xl)', padding: 'var(--spacing-lg)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-md)' }}>Related tools</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 'var(--spacing-sm)' }}>
            {page.relatedTools.map((tool) => (
              <Link key={tool.slug} href={`/${tool.category}/${tool.slug}/`} style={{ textDecoration: 'none' }}>
                <div style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', color: 'var(--color-primary)', textAlign: 'center' }}>
                  {tool.label}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {siblings && siblings.length > 0 && (
          <section style={{ marginTop: 'var(--spacing-2xl)' }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-md)' }}>More data pages</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 'var(--spacing-xs)' }}>
              {siblings.map((item) => (
                <li key={item.slug}>
                  <Link href={`/data/${item.slug}/`} style={{ color: 'var(--color-primary)', fontSize: '0.9rem' }}>
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  )
}
