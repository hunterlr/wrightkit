import { CategoryContent } from '@/components/page/CategoryContent'
import type { CategoryEditorial } from '@/components/page/CategoryContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, t } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import deCommon from '@/locales/de/common.json'
import deConverters from '@/locales/de/converters/index'
import deDeveloperTools from '@/locales/de/developer-tools/index'
import deCalculators from '@/locales/de/calculators/index'
import deFinance from '@/locales/de/finance/index'
import deHealth from '@/locales/de/health/index'
import deOther from '@/locales/de/other/index'
import deTextTools from '@/locales/de/text-tools/index'
import deCategoryPages from '@/locales/de/category-pages.json'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  preloadLocalesSync('de', {
    common: deCommon as Record<string, unknown>,
    'converters': deConverters as Record<string, unknown>,
    'developer-tools': deDeveloperTools as Record<string, unknown>,
    'finance': deFinance as Record<string, unknown>,
    'health': deHealth as Record<string, unknown>,
    'other': deOther as Record<string, unknown>,
    'text-tools': deTextTools as Record<string, unknown>,
    'calculators': deCalculators as Record<string, unknown>,
  })
  const catTitle = t('de', 'common', `categories.${params.category}`) || params.category
  const totalTools = t('de', 'common', 'home.totalTools')
  const catDesc = t('de', 'common', `${params.category}.desc`) || t('de', 'common', 'home.totalTools')
  const editorial = (deCategoryPages as Record<string, CategoryEditorial | undefined>)[params.category]
  const metaTitle = editorial?.metaTitle || catTitle
  const metaDescription = editorial?.metaDescription || catDesc
  const path = `/${params.category}`
  return {
    title: metaTitle,
    description: metaDescription,
    robots: { index: true, follow: true },
    alternates: makeAlternates('de', path),
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: `${SITE_URL}/de${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'de_DE',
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

const deCommonData = deCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (deCommonData.cookie as Record<string, string>)?.title ?? 'We Value Your Privacy',
  description: (deCommonData.cookie as Record<string, string>)?.description ?? 'We use cookies to improve your experience.',
  necessary: (deCommonData.cookie as Record<string, string>)?.necessary ?? 'Necessary',
  analytics: (deCommonData.cookie as Record<string, string>)?.analytics ?? 'Analytics',
  marketing: (deCommonData.cookie as Record<string, string>)?.marketing ?? 'Marketing',
  acceptAll: (deCommonData.cookie as Record<string, string>)?.acceptAll ?? 'Accept All',
  rejectAll: (deCommonData.cookie as Record<string, string>)?.rejectAll ?? 'Reject All',
  savePreferences: (deCommonData.cookie as Record<string, string>)?.savePreferences ?? 'Save Preferences',
}

export function generateStaticParams() {
  return allCategorySlugs.map((category) => ({ category }))
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  const category = params.category
  const toolKeys = categoryToolMap[category] || []
  const editorial = (deCategoryPages as Record<string, CategoryEditorial | undefined>)[category]

  preloadLocalesSync('de', {
    common: deCommon as Record<string, unknown>,
    'converters': deConverters as Record<string, unknown>,
    'developer-tools': deDeveloperTools as Record<string, unknown>,
    'finance': deFinance as Record<string, unknown>,
    'health': deHealth as Record<string, unknown>,
    'other': deOther as Record<string, unknown>,
    'text-tools': deTextTools as Record<string, unknown>,
    'calculators': deCalculators as Record<string, unknown>,
  })

  return (
    <LayoutShell lang='de' category={category} cookieTexts={cookieTexts}>
      <CategoryContent lang='de' category={category} toolKeys={toolKeys} editorial={editorial} />
    </LayoutShell>
  )
}