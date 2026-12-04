import Link from 'next/link'
import { t } from '@/lib/i18n'
import type { ToolMeta } from '@/lib/types'
import CalculatorRegistry from '@/components/CalculatorRegistry'
import { getRelatedSlugs } from '@/lib/relatedTools'
import { adsConfig } from '@/lib/ads'
import { SITE_URL } from '@/lib/site'
import { getToolCardData } from '@/lib/toolCardData'
import RecentToolsTracker from '@/components/RecentTools'
import CollapsibleText from '@/components/CollapsibleText'
import EmbedBlock from '@/components/EmbedBlock'

const catIcons: Record<string, string> = {
  finance: '💰', health: '❤️',
  'text-tools': '✏️', 'developer-tools': '💻', converters: '🔄', other: '🧰', calculators: '🧪',
  'hash-tools': '🔒', 'image-tools': '🖼️', 'pdf-tools': '📄', charts: '📊', games: '🎮',
}

const healthAndFinance = new Set(['finance', 'health'])

// Split long "What Is" prose into 2-3 paragraphs at sentence boundaries.
function splitParagraphs(text: string): string[] {
  const sentences = text.split(/(?<=[.!?。！？])\s+/).filter(Boolean)
  if (sentences.length <= 2) return [text]
  const total = sentences.length
  // Aim for 3 paragraphs when there are enough sentences, else 2.
  const count = total >= 6 ? 3 : 2
  const per = Math.ceil(total / count)
  const paras: string[] = []
  for (let i = 0; i < total; i += per) {
    paras.push(sentences.slice(i, i + per).join(' '))
  }
  return paras
}

interface ToolContentProps {
  lang: string
  category: string
  tool: string
  meta: ToolMeta | null
  relatedMetas: Record<string, ToolMeta>
  dateLabel?: string
}

export function ToolContent({ lang, category, tool, meta, relatedMetas, dateLabel }: ToolContentProps) {
  const prefix = lang === 'en' ? '' : `/${lang}`
  const catTitle = t(lang, 'common', `categories.${category}`)
  const relatedTools = getRelatedSlugs(category, tool, 12)

  // Fallback title from common.tools
  const fallbackTitle = t(lang, 'common', 'tools.' + tool) || tool.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())

  if (!meta) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
        <h1>{fallbackTitle}</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
          {t(lang, 'common', 'tool.toolContentPreparing')}
        </p>
        <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href={`${prefix}/${category}/`} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            &larr; {catTitle}
          </Link>
          <Link href={`${prefix}/`} style={{ color: 'var(--color-text-muted)' }}>
            {t(lang, 'common', 'nav.home')}
          </Link>
        </div>
      </div>
    )
  }

  const toolMeta = meta
  const faq = toolMeta.faq || []
  const howToUse = toolMeta.howToUse || []
  const keywords = toolMeta.keywords || []

  // Build a natural language paragraph from top keywords for SEO content
  const topKeywords = keywords.slice(0, 6)
  const keywordPhrase = t(lang, 'common', 'tool.peopleAlsoSearchFor').replace('{keywords}', topKeywords.join(', '))

  return (
    <div className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)' }}>
      <nav data-noembed style={{ fontSize: '0.875rem', marginBottom: 'var(--spacing-lg)', color: 'var(--color-text-muted)' }}>
        <Link href={`${prefix}/`} style={{ color: 'var(--color-text-muted)' }}>{t(lang, 'common', 'nav.home')}</Link>
        <span style={{ margin: '0 var(--spacing-xs)' }}>/</span>
        <Link href={`${prefix}/${category}/`} style={{ color: 'var(--color-text-muted)' }}>{catTitle}</Link>
        <span style={{ margin: '0 var(--spacing-xs)' }}>/</span>
        <span>{toolMeta.title}</span>
      </nav>
      <RecentToolsTracker lang={lang} category={category} tool={tool} />

      {adsConfig.top.enabled && (
        <div data-noembed style={{ background: 'var(--color-ad-bg)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', textAlign: 'center', marginBottom: 'var(--spacing-xl)', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          {t(lang, 'common', 'ads.placeholder')}
        </div>
      )}

      <h1 style={{ marginBottom: 'var(--spacing-sm)' }}>{toolMeta.title}</h1>
      {/* In embed view the widget must be the first thing in a 620px iframe:
          hide the intro and the quick answer, keep only the h1. */}
      <div data-noembed>
        <CollapsibleText text={toolMeta.intro} lang={lang} lines={2} />
      </div>

      {toolMeta.quickAnswer && (
        <aside data-noembed style={{ marginTop: 'var(--spacing-md)', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderLeft: '3px solid var(--color-primary)', borderRadius: 'var(--radius-sm)', fontSize: '0.95rem', lineHeight: 1.6 }}>
          <strong>{t(lang, 'common', 'tool.quickAnswer')}:</strong> {toolMeta.quickAnswer}
          {toolMeta.seeAlso && toolMeta.seeAlso.length > 0 && (
            <p style={{ margin: 'var(--spacing-xs) 0 0', fontSize: '0.85rem' }}>
              {toolMeta.seeAlso.map((link, i) => (
                <span key={link.href}>
                  {i > 0 ? ' · ' : ''}
                  <Link href={link.href} style={{ color: 'var(--color-primary)' }}>{link.label}</Link>
                </span>
              ))}
            </p>
          )}
        </aside>
      )}

      {/* Interactive Calculator — kept close to top so it fits in the first viewport */}
      <section data-calc-enhanced id="calculator" style={{ marginTop: 'var(--spacing-md)' }}>
        <CalculatorRegistry lang={lang} category={category} toolSlug={tool} dateLabel={dateLabel} />
      </section>

      {/* Visible answer blocks: for tools whose top queries ask for a number
          that used to be buried in a collapsed FAQ. Rendered before "What Is"
          so the answer is on screen without opening anything. */}
      {toolMeta.sections?.map((block, i) => (
        <section key={i} style={{ marginTop: 'var(--spacing-xl)' }}>
          <h2>{block.heading}</h2>
          {block.body && <p style={{ marginBottom: 'var(--spacing-md)' }}>{block.body}</p>}
          {block.table && (
            <div style={{ overflowX: 'auto', marginBottom: 'var(--spacing-md)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr>
                    {block.table.head.map((cell, j) => (
                      <th key={j} style={{ textAlign: 'left', padding: 'var(--spacing-sm)', borderBottom: '2px solid var(--color-border)', color: 'var(--color-text)', whiteSpace: 'nowrap' }}>{cell}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.table.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        <td key={c} style={{ padding: 'var(--spacing-sm)', borderBottom: '1px solid var(--color-border)', color: c === 0 ? 'var(--color-text)' : 'var(--color-text-secondary)', fontWeight: c === 0 ? 600 : 400, verticalAlign: 'top' }}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}

      <section style={{ marginTop: 'var(--spacing-xl)' }}>
        <h2>{t(lang, 'common', 'tool.whatIs')}</h2>
        {splitParagraphs(toolMeta.whatIs).map((para, i) => (
          <p key={i} style={{ marginBottom: 'var(--spacing-md)' }}>{para}</p>
        ))}
      </section>

      {(toolMeta.formula?.length ?? 0) > 0 && (
        <section style={{ marginTop: 'var(--spacing-xl)' }}>
          <h2>{t(lang, 'common', 'tool.formula')}</h2>
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderLeft: '3px solid var(--color-primary)', borderRadius: 'var(--radius-sm)' }}>
            {toolMeta.formula!.map((line: string) => (
              <code key={line} style={{ display: 'block', fontFamily: 'var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)', fontSize: '0.9rem', lineHeight: 1.9, color: 'var(--color-text)', wordBreak: 'break-word' }}>{line}</code>
            ))}
          </div>
        </section>
      )}

      {howToUse.length > 0 && (
        <section style={{ marginTop: 'var(--spacing-xl)' }}>
          <h2>{t(lang, 'common', 'tool.howToUse')}</h2>
          <ol style={{ paddingLeft: 'var(--spacing-lg)', color: 'var(--color-text-secondary)' }}>
            {howToUse.map((step: string, i: number) => (
              <li key={i} style={{ marginBottom: 'var(--spacing-sm)' }}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      {/* Examples Section */}
      {(toolMeta.examples?.length ?? 0) > 0 && (
        <section style={{ marginTop: 'var(--spacing-xl)' }}>
          <h2>{t(lang, 'common', 'tool.examples')}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {toolMeta.examples!.map((ex: {input: string; calculation: string; result: string}, i: number) => (
              <div key={i} style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                <p style={{ marginBottom: 'var(--spacing-sm)' }}><strong>{t(lang, 'common', 'tool.input')}:</strong> {ex.input}</p>
                <p style={{ marginBottom: 'var(--spacing-sm)' }}><strong>{t(lang, 'common', 'tool.process')}:</strong></p>
                <code style={{ display: 'block', fontFamily: 'var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)', background: 'var(--color-bg-tertiary)', padding: 'var(--spacing-sm) var(--spacing-md)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', color: 'var(--color-text)', marginBottom: 'var(--spacing-sm)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{ex.calculation}</code>
                <p style={{ marginBottom: 0 }}><strong>{t(lang, 'common', 'tool.resultLbl')}:</strong> <code style={{ fontFamily: 'var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)', background: 'var(--color-bg-tertiary)', padding: '2px 6px', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', color: 'var(--color-text)', overflowWrap: 'anywhere' }}>{ex.result}</code></p>
              </div>
            ))}
          </div>
        </section>
      )}


      {/* BreadcrumbList structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: t(lang, 'common', 'nav.home'),
                item: `${SITE_URL}${prefix}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: catTitle,
                item: `${SITE_URL}${prefix}/${category}/`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: toolMeta.title,
                item: `${SITE_URL}${prefix}/${category}/${tool}/`,
              },
            ],
          }),
        }}
      />

      {/* SoftwareApplication structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: toolMeta.title,
            description: toolMeta.intro,
            url: `${SITE_URL}${prefix}/${category}/${tool}/`,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            inLanguage: lang,
            isPartOf: { '@id': `${SITE_URL}/#website` },
          }),
        }}
      />

      {/* HowTo structured data */}
      {howToUse.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'HowTo',
              name: toolMeta.title,
              description: toolMeta.intro,
              step: howToUse.map((step: string, i: number) => ({
                '@type': 'HowToStep',
                position: i + 1,
                text: step,
              })),
              inLanguage: lang,
            }),
          }}
        />
      )}

      {/* SEO-friendly keyword content section */}
      {keywords.length > 0 && (
        <section data-noembed style={{ marginTop: 'var(--spacing-xl)' }}>
          <h2>{t(lang, 'common', 'tool.relatedSearches')}</h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: 'var(--spacing-md)' }}>
            {keywordPhrase}
          </p>
          <p style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-sm)', margin: 0 }}>
            {keywords.map((kw: string, i: number) => (
              <span
                key={i}
                style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.875rem', border: '1px solid var(--color-border)', textDecoration: 'none', display: 'inline-block' }}
              >
                {kw}
              </span>
            ))}
          </p>
        </section>
      )}

      {faq.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faq.map((item: { q: string; a: string }) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: item.a,
                },
              })),
            }),
          }}
        />
      )}

      {/* SEO WebPage structured data with keywords */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: toolMeta.title,
            description: toolMeta.intro,
            keywords: keywords.join(', '),
            inLanguage: lang,
            isPartOf: { '@id': `${SITE_URL}/#website` },
          }),
        }}
      />

      {faq.length > 0 && (
        <section style={{ marginTop: 'var(--spacing-xl)' }}>
          <h2>{t(lang, 'common', 'tool.faq')}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {faq.map((item: { q: string; a: string }, i: number) => (
              <details key={i} style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)' }}>
                <summary style={{ fontWeight: 600, cursor: 'pointer', color: 'var(--color-text)' }}>{item.q}</summary>
                <p style={{ marginTop: 'var(--spacing-sm)', marginBottom: 0, color: 'var(--color-text-secondary)' }}>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {toolMeta.disclaimer && (
        <section style={{ marginTop: 'var(--spacing-xl)', padding: 'var(--spacing-md)', background: 'var(--color-warning)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', color: '#0f172a' }}>
          <strong>{t(lang, 'common', 'tool.disclaimer')}: </strong>{toolMeta.disclaimer}
        </section>
      )}

      {healthAndFinance.has(category) && (
        <section style={{ marginTop: 'var(--spacing-md)', padding: 'var(--spacing-md)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          <strong>{t(lang, 'common', 'tool.privacy')}: </strong>{t(lang, 'common', 'footer.dataPrivacy')}
        </section>
      )}

      <EmbedBlock lang={lang} path={`${prefix}/${category}/${tool}/`} title={toolMeta.title} />

      {relatedTools.length > 0 && (
        <section data-noembed style={{ marginTop: 'var(--spacing-xl)' }}>
          <h2 style={{ marginBottom: 'var(--spacing-md)' }}>{t(lang, 'common', 'tool.related')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--spacing-md)' }}>
            {relatedTools.map(slug => {
              const tMeta = relatedMetas[slug]
              const tTitle = tMeta?.title || t(lang, 'common', 'tools.' + slug) || slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
              const tIntr = tMeta?.intro || ''
              return (
                <Link key={slug} href={`${prefix}/${category}/${slug}/`} style={{ textDecoration: 'none' }}>
                  <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', transition: 'box-shadow 0.2s, transform 0.2s', cursor: 'pointer' }}>
                    <h3 style={{ fontSize: '0.95rem', margin: '0 0 var(--spacing-xs)', color: 'var(--color-primary)' }}>{tTitle}</h3>
                    <p style={{ fontSize: '0.8rem', margin: 0, color: 'var(--color-text-secondary)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'break-word' }}>{tIntr}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Cross-category popular tools for better internal linking */}
      <section data-noembed style={{ marginTop: 'var(--spacing-xl)' }}>
        <h2 style={{ marginBottom: 'var(--spacing-md)' }}>{t(lang, 'common', 'tool.popularTools')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--spacing-md)' }}>
          {(() => {
            const popularSlugs = ['emi-calculator', 'bmi-calculator', 'body-fat-calculator', 'cagr-calculator', 'unit-converter', 'age-calculator', 'json-formatter', 'qr-code-generator', 'salary-calculator', 'tip-calculator', 'word-counter', 'color-code-converter'].filter(function(s) { return s !== tool && !relatedTools.includes(s); });
            return popularSlugs.map(function(slug) {
              const card = getToolCardData(slug);
              if (!card) return null;
              const pTitle = t(lang, 'common', 'tools.' + slug) || card.shortTitleEn || slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
              const pIntr = t(lang, 'common', 'toolDesc.' + slug) || (card ? card.descEn : '');
              return (
                <Link key={slug} href={prefix + '/' + card.category + '/' + slug + '/'} style={{ textDecoration: 'none' }}>
                  <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', transition: 'box-shadow 0.2s, transform 0.2s', cursor: 'pointer' }}>
                    <h3 style={{ fontSize: '0.95rem', margin: '0 0 var(--spacing-xs)', color: 'var(--color-primary)' }}>{pTitle}</h3>
                    <p style={{ fontSize: '0.8rem', margin: 0, color: 'var(--color-text-secondary)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'break-word' }}>{pIntr}</p>
                  </div>
                </Link>
              );
            });
          })()}
        </div>
      </section>

      {adsConfig.bottom.enabled && (
        <div data-noembed style={{ background: 'var(--color-ad-bg)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', textAlign: 'center', marginTop: 'var(--spacing-xl)', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          {t(lang, 'common', 'ads.placeholder')}
        </div>
      )}

    </div>
  )
}