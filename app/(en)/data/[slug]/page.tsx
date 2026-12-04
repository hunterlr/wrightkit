import { DataPage } from '@/components/page/DataPage'
import type { DataPageContent } from '@/components/page/DataPage'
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

const dataPages = enDataPages as Record<string, DataPageContent>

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

export function generateStaticParams() {
  return Object.keys(dataPages).map((slug) => ({ slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const page = dataPages[params.slug]
  if (!page) return {}
  const path = `/data/${params.slug}`
  return {
    title: page.seoTitle,
    description: page.seoDescription,
    robots: { index: true, follow: true },
    // These comparison pages are English-only; pointing hreflang at the other
    // locales would advertise URLs that are never generated.
    alternates: {
      canonical: `${SITE_URL}${path}/`,
      languages: { en: `${SITE_URL}${path}/`, 'x-default': `${SITE_URL}${path}/` },
    },
    openGraph: {
      title: page.seoTitle,
      description: page.seoDescription,
      url: `${SITE_URL}${path}/`,
      siteName: 'WrightKit',
      type: 'article',
      locale: 'en_US',
      images: [{ url: OGP_IMAGE, width: 1200, height: 630, alt: page.title }],
    },
  }
}

export default function DataDetailPage({ params }: { params: { slug: string } }) {
  const page = dataPages[params.slug]
  const siblings = Object.entries(dataPages)
    .filter(([slug]) => slug !== params.slug)
    .map(([slug, item]) => ({ slug, title: item.title }))

  return (
    <LayoutShell lang="en" cookieTexts={cookieTexts}>
      {page ? <DataPage slug={params.slug} page={page} siblings={siblings} /> : null}
    </LayoutShell>
  )
}
