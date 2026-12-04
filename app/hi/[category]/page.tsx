import { CategoryContent } from '@/components/page/CategoryContent'
import type { CategoryEditorial } from '@/components/page/CategoryContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, t } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import hiCommon from '@/locales/hi/common.json'
import hiConverters from '@/locales/hi/converters/index'
import hiDeveloperTools from '@/locales/hi/developer-tools/index'
import hiCalculators from '@/locales/hi/calculators/index'
import hiFinance from '@/locales/hi/finance/index'
import hiHealth from '@/locales/hi/health/index'
import hiOther from '@/locales/hi/other/index'
import hiTextTools from '@/locales/hi/text-tools/index'
import hiCategoryPages from '@/locales/hi/category-pages.json'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  preloadLocalesSync('hi', {
    common: hiCommon as Record<string, unknown>,
    'converters': hiConverters as Record<string, unknown>,
    'developer-tools': hiDeveloperTools as Record<string, unknown>,
    'finance': hiFinance as Record<string, unknown>,
    'health': hiHealth as Record<string, unknown>,
    'other': hiOther as Record<string, unknown>,
    'text-tools': hiTextTools as Record<string, unknown>,
    'calculators': hiCalculators as Record<string, unknown>,
  })
  const catTitle = t('hi', 'common', `categories.${params.category}`) || params.category
  const totalTools = t('hi', 'common', 'home.totalTools')
  const catDesc = t('hi', 'common', `${params.category}.desc`) || t('hi', 'common', 'home.totalTools')
  const editorial = (hiCategoryPages as Record<string, CategoryEditorial | undefined>)[params.category]
  const metaTitle = editorial?.metaTitle || catTitle
  const metaDescription = editorial?.metaDescription || catDesc
  const path = `/${params.category}`
  return {
    title: metaTitle,
    description: metaDescription,
    robots: { index: true, follow: true },
    alternates: makeAlternates('hi', path),
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: `${SITE_URL}/hi${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'hi_IN',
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

const hiCommonData = hiCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (hiCommonData.cookie as Record<string, string>)?.title ?? 'We Value Your Privacy',
  description: (hiCommonData.cookie as Record<string, string>)?.description ?? 'We use cookies to improve your experience.',
  necessary: (hiCommonData.cookie as Record<string, string>)?.necessary ?? 'Necessary',
  analytics: (hiCommonData.cookie as Record<string, string>)?.analytics ?? 'Analytics',
  marketing: (hiCommonData.cookie as Record<string, string>)?.marketing ?? 'Marketing',
  acceptAll: (hiCommonData.cookie as Record<string, string>)?.acceptAll ?? 'Accept All',
  rejectAll: (hiCommonData.cookie as Record<string, string>)?.rejectAll ?? 'Reject All',
  savePreferences: (hiCommonData.cookie as Record<string, string>)?.savePreferences ?? 'Save Preferences',
}

export function generateStaticParams() {
  return allCategorySlugs.map((category) => ({ category }))
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  const category = params.category
  const toolKeys = categoryToolMap[category] || []
  const editorial = (hiCategoryPages as Record<string, CategoryEditorial | undefined>)[category]

  preloadLocalesSync('hi', {
    common: hiCommon as Record<string, unknown>,
    'converters': hiConverters as Record<string, unknown>,
    'developer-tools': hiDeveloperTools as Record<string, unknown>,
    'finance': hiFinance as Record<string, unknown>,
    'health': hiHealth as Record<string, unknown>,
    'other': hiOther as Record<string, unknown>,
    'text-tools': hiTextTools as Record<string, unknown>,
    'calculators': hiCalculators as Record<string, unknown>,
  })

  return (
    <LayoutShell lang='hi' category={category} cookieTexts={cookieTexts}>
      <CategoryContent lang='hi' category={category} toolKeys={toolKeys} editorial={editorial} />
    </LayoutShell>
  )
}