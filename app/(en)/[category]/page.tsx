import { CategoryContent } from '@/components/page/CategoryContent'
import type { CategoryEditorial } from '@/components/page/CategoryContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, t } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import enCommon from '@/locales/en/common.json'
import enConverters from '@/locales/en/converters/index'
import enDeveloperTools from '@/locales/en/developer-tools/index'
import enCalculators from '@/locales/en/calculators/index'
import enFinance from '@/locales/en/finance/index'
import enHealth from '@/locales/en/health/index'
import enOther from '@/locales/en/other/index'
import enTextTools from '@/locales/en/text-tools/index'
import enCategoryPages from '@/locales/en/category-pages.json'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  preloadLocalesSync('en', {
    common: enCommon as Record<string, unknown>,
    'converters': enConverters as Record<string, unknown>,
    'developer-tools': enDeveloperTools as Record<string, unknown>,
    'finance': enFinance as Record<string, unknown>,
    'health': enHealth as Record<string, unknown>,
    'other': enOther as Record<string, unknown>,
    'text-tools': enTextTools as Record<string, unknown>,
    'calculators': enCalculators as Record<string, unknown>,
  })
  const catTitle = t('en', 'common', `categories.${params.category}`) || params.category
  const catDesc = t('en', 'common', `${params.category}.desc`) || 'Browse all WrightKit free online tools by category.'
  const editorial = (enCategoryPages as Record<string, CategoryEditorial | undefined>)[params.category]
  const metaTitle = editorial?.metaTitle || `${catTitle} - Free Online Tools`
  const metaDescription = editorial?.metaDescription || catDesc
  const path = `/${params.category}`
  return {
    title: metaTitle,
    description: metaDescription,
    robots: { index: true, follow: true },
    alternates: makeAlternates('en', path),
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: `${SITE_URL}${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'en_US',
      images: [
        {
          url: OGP_IMAGE,
          width: 1200,
          height: 630,
          alt: 'WrightKit - Free Online Tools',
        },
      ],
    },
  }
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

export function generateStaticParams() {
  return allCategorySlugs.map((category) => ({ category }))
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  const category = params.category
  const toolKeys = categoryToolMap[category] || []
  const editorial = (enCategoryPages as Record<string, CategoryEditorial | undefined>)[category]

  preloadLocalesSync('en', {
    common: enCommon as Record<string, unknown>,
    'converters': enConverters as Record<string, unknown>,
    'developer-tools': enDeveloperTools as Record<string, unknown>,
    'finance': enFinance as Record<string, unknown>,
    'health': enHealth as Record<string, unknown>,
    'other': enOther as Record<string, unknown>,
    'text-tools': enTextTools as Record<string, unknown>,
    'calculators': enCalculators as Record<string, unknown>,
  })

  return (
    <LayoutShell lang='en' category={category} cookieTexts={cookieTexts}>
      <CategoryContent lang='en' category={category} toolKeys={toolKeys} editorial={editorial} />
    </LayoutShell>
  )
}