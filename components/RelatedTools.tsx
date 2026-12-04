import Link from 'next/link'
import { t } from '@/lib/i18n'
import { getRelatedSlugs } from '@/lib/relatedTools'

interface RelatedToolsProps {
  lang: string
  category: string
  currentSlug: string
}

const relatedStyles = `
  .related-link {
    font-size: 0.875rem;
    color: var(--color-text-secondary);
    text-decoration: none;
    padding: var(--spacing-xs) var(--spacing-sm);
    border-radius: var(--radius-sm);
    transition: background 0.15s, color 0.15s;
  }
  .related-link:hover {
    background: var(--color-bg-tertiary);
    color: var(--color-primary);
  }
`

export default function RelatedTools({ lang, category, currentSlug }: RelatedToolsProps) {
  const prefix = lang === 'en' ? '' : `/${lang}`
  const tools = getRelatedSlugs(category, currentSlug, 5)

  if (tools.length === 0) return null

  return (
    <>
      <style>{relatedStyles}</style>
      <section
        style={{
          marginTop: 'var(--spacing-xl)',
          padding: 'var(--spacing-md)',
          background: 'var(--color-bg-secondary)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
        }}
      >
        <h2
          style={{
            fontSize: '1.125rem',
            fontWeight: 600,
            marginBottom: 'var(--spacing-sm)',
            color: 'var(--color-text)',
          }}
        >
          {t(lang, 'common', 'tool.related')}
        </h2>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--spacing-xs)',
          }}
        >
          {tools.map((slug) => (
            <Link
              key={slug}
              href={`${prefix}/${category}/${slug}/`}
              className="related-link"
            >
              {t(lang, 'common', 'tools.' + slug, slug.replace(/-/g, ' '))}
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
