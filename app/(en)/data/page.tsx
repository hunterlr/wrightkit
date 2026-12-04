import Link from 'next/link'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { SITE_URL, OGP_IMAGE } from '@/lib/site'
import type { Metadata } from 'next'

import enCommon from '@/locales/en/common.json'
import enConverters from '@/locales/en/converters/index'
import enDeveloperTools from '@/locales/en/developer-tools/index'
import enFinance from '@/locales/en/finance/index'
import enHealth from '@/locales/en/health/index'
import enOther from '@/locales/en/other/index'
import enTextTools from '@/locales/en/text-tools/index'
import enCalculators from '@/locales/en/calculators/index'
import enDataPages from '@/locales/en/data-pages.json'

interface DataPageMeta {
  title: string
  seoDescription: string
}

const pages = Object.entries(enDataPages as Record<string, DataPageMeta>)

export const metadata: Metadata = {
  title: 'Data and Comparisons',
  description:
    'Worked tables with exact figures for SIP, loans, compound interest, and inflation. Each page states its assumptions and links to the calculator used.',
  robots: { index: true, follow: true },
  alternates: {
    canonical: `${SITE_URL}/data/`,
    languages: { en: `${SITE_URL}/data/`, 'x-default': `${SITE_URL}/data/` },
  },
  openGraph: {
    title: 'Data and Comparisons',
    description:
      'Worked tables with exact figures for SIP, loans, compound interest, and inflation.',
    url: `${SITE_URL}/data/`,
    siteName: 'WrightKit',
    type: 'website',
    locale: 'en_US',
    images: [{ url: OGP_IMAGE, width: 1200, height: 630, alt: 'WrightKit data and comparisons' }],
  },
}

const enCommonData = enCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (enCommonData.cookie as Record<string, string>)?.title ?? 'We Value Your Privacy',
  description: (enCommonData.cookie as Record<string, string>)?.description ?? 'We use cookies to improve your experience.',
  necessary: (enCommonData.cookie as Record<string, string>)?.necessary ?? 'Necessary',
  analytics: (enCommonData.cookie as Record<string, string>)?.analytics ?? 'Analytics',
  marketing: (enCommonData.cookie as Record<string, string>)?.marketing ?? 'Marketing',
  acceptAll: (enCommonData.cookie as Record<string, string>)?.acceptAll ?? 'Accept All',
  rejectAll: (enCommonData.cookie as Record<string, string>)?.rejectAll ?? 'Reject All',
  savePreferences: (enCommonData.cookie as Record<string, string>)?.savePreferences ?? 'Save Preferences',
}

const localeModules = { common: enCommon, converters: enConverters, 'developer-tools': enDeveloperTools, finance: enFinance, health: enHealth, other: enOther, 'text-tools': enTextTools, calculators: enCalculators }
preloadLocalesSync('en', localeModules)

export default function DataIndexPage() {
  return (
    <LayoutShell lang="en" cookieTexts={cookieTexts}>
      <div className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)' }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              name: 'Data and Comparisons',
              description:
                'Worked tables with exact figures for SIP, loans, compound interest, and inflation.',
              hasPart: pages.map(([slug, page]) => ({
                '@type': 'Article',
                headline: page.title,
                url: `${SITE_URL}/data/${slug}/`,
              })),
            }),
          }}
        />
        <h1 style={{ textAlign: 'center', marginBottom: 'var(--spacing-sm)' }}>Data and comparisons</h1>
        <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', maxWidth: '680px', margin: '0 auto var(--spacing-2xl)' }}>
          Worked tables with exact figures, the assumptions behind them, and a link to the calculator that produced each result.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--spacing-lg)' }}>
          {pages.map(([slug, page]) => (
            <Link key={slug} href={`/data/${slug}/`} style={{ textDecoration: 'none' }}>
              <article style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', height: '100%' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: 'var(--spacing-sm)', color: 'var(--color-primary)' }}>{page.title}</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{page.seoDescription}</p>
              </article>
            </Link>
          ))}
        </div>
        <div style={{ marginTop: 'var(--spacing-2xl)', textAlign: 'center' }}>
          <Link href="/all-tools/" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            Browse all tools →
          </Link>
        </div>
      </div>
    </LayoutShell>
  )
}
