import Link from 'next/link'
import { t } from '@/lib/i18n'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import { getToolCardData } from '@/lib/toolCardData'
import { PageSchema } from './PageSchema'

const catIcons: Record<string, string> = {
  finance: '💰', health: '❤️',
  'text-tools': '✏️', 'developer-tools': '💻', converters: '🔄', other: '🧰', calculators: '🧪',
  'hash-tools': '🔒', 'image-tools': '🖼️', 'pdf-tools': '📄', charts: '📊', games: '🎮',
}

export function AllToolsContent({ lang }: { lang: string }) {
  const prefix = lang === 'en' ? '' : '/' + lang

  return (
    <>
      <PageSchema lang={lang} path="/all-tools" name={t(lang, 'common', 'nav.tools')} />
      <style>{`
        .all-tools-card { padding: var(--spacing-md) var(--spacing-lg); background: var(--color-card-bg); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: box-shadow 0.2s, transform 0.2s; height: 100%; display: flex; flex-direction: column; box-sizing: border-box; }
        .all-tools-card:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }
        .all-tools-card h3 { font-size: 0.9rem; margin: 0 0 var(--spacing-xs); color: var(--color-text); }
        .all-tools-card p { font-size: 0.78rem; margin: 0; color: var(--color-text-secondary); line-height: 1.4; }
      `}</style>
      <div className="container" style={{ paddingTop: 'var(--spacing-2xl)', paddingBottom: 'var(--spacing-2xl)' }}>
        <nav style={{ fontSize: '0.875rem', marginBottom: 'var(--spacing-lg)', color: 'var(--color-text-muted)' }}>
          <Link href={prefix + '/'} style={{ color: 'var(--color-text-muted)' }}>{t(lang, 'common', 'nav.home')}</Link>
          <span style={{ margin: '0 var(--spacing-xs)' }}>/</span>
          <span>{t(lang, 'common', 'nav.tools')}</span>
        </nav>

        <h1 style={{ marginBottom: 'var(--spacing-sm)' }}>{t(lang, 'common', 'nav.tools')}</h1>
        <p style={{ fontSize: '1.05rem', maxWidth: '700px', marginBottom: 'var(--spacing-xl)', color: 'var(--color-text-secondary)' }}>
          {t(lang, 'common', 'tool.browseAllTools')}
        </p>

        {allCategorySlugs.map((cat: string) => {
          const tools = categoryToolMap[cat] || []
          const catTitle = t(lang, 'common', 'categories.' + cat)
          if (tools.length === 0) return null
          return (
            <section key={cat} style={{ marginBottom: 'var(--spacing-2xl)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
                <span style={{ fontSize: '1.5rem' }}>{catIcons[cat] || '🔧'}</span>
                <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                  <Link href={prefix + '/' + cat + '/'} style={{ color: 'var(--color-text)', textDecoration: 'none' }}>
                    {catTitle}
                  </Link>
                </h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--spacing-sm)' }}>
                {tools.map((slug: string) => {
                  const card = getToolCardData(slug)
                  const fallbackTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())
                  const title = t(lang, 'common', 'tools.' + slug) || (card ? (card.shortTitleEn || fallbackTitle) : fallbackTitle)
                  // Empty fallback, not the default: t() echoes the key when a
                  // translation is missing, so "toolDesc.some-slug" would render
                  // as the card text. Fall back to the English blurb instead.
                  const desc = t(lang, 'common', 'toolDesc.' + slug, '') || (card ? card.descEn : '')
                  return (
                    <Link key={slug} href={prefix + '/' + cat + '/' + slug + '/'} style={{ textDecoration: 'none' }}>
                      <div className="all-tools-card">
                        <h3>{title}</h3>
                        {desc && <p>{desc}</p>}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
