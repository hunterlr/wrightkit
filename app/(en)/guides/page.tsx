import { GuidesHub } from '@/components/page/GuidesHub'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import type { Metadata } from 'next'

import enCommon from '@/locales/en/common.json'
import enConverters from '@/locales/en/converters/index'
import enDeveloperTools from '@/locales/en/developer-tools/index'
import enFinance from '@/locales/en/finance/index'
import enHealth from '@/locales/en/health/index'
import enOther from '@/locales/en/other/index'
import enTextTools from '@/locales/en/text-tools/index'
import enCalculators from '@/locales/en/calculators/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';

import enGuides from '@/locales/en/guides.json'
import enDataPages from '@/locales/en/data-pages.json'

export const metadata: Metadata = {
  title: 'Tool Guides & Tutorials',
  description: 'In-depth guides for finance calculators, health tools, and developer utilities. Learn CAGR, BMI, EMI, ROI and more.',
  robots: { index: true, follow: true },
  alternates: makeAlternates('en', '/guides'),
  openGraph: {
    title: 'Tool Guides & Tutorials',
    description: 'Free guides covering CAGR, BMI, EMI, ROI, body fat percentage and more.',
    url: `${SITE_URL}/guides`,
    siteName: 'WrightKit',
    type: 'website',
    locale: 'en_US',
    images: [{
      url: OGP_IMAGE,
      width: 1200,
      height: 630,
      alt: 'WrightKit - Tool Guides',
    }],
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

const dataPages = Object.entries(enDataPages).map(([slug, page]) => ({
  slug,
  title: page.title,
  description: page.seoDescription,
}))

export default function GuidesPage() {
  return (
    <LayoutShell lang="en" cookieTexts={cookieTexts}>
      <GuidesHub lang="en" guides={enGuides.guides} dataPages={dataPages} />
    </LayoutShell>
  )
}
