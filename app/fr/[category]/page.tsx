import { CategoryContent } from '@/components/page/CategoryContent'
import type { CategoryEditorial } from '@/components/page/CategoryContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, t } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import frCommon from '@/locales/fr/common.json'
import frConverters from '@/locales/fr/converters/index'
import frDeveloperTools from '@/locales/fr/developer-tools/index'
import frCalculators from '@/locales/fr/calculators/index'
import frFinance from '@/locales/fr/finance/index'
import frHealth from '@/locales/fr/health/index'
import frOther from '@/locales/fr/other/index'
import frTextTools from '@/locales/fr/text-tools/index'
import frCategoryPages from '@/locales/fr/category-pages.json'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  preloadLocalesSync('fr', {
    common: frCommon as Record<string, unknown>,
    'converters': frConverters as Record<string, unknown>,
    'developer-tools': frDeveloperTools as Record<string, unknown>,
    'finance': frFinance as Record<string, unknown>,
    'health': frHealth as Record<string, unknown>,
    'other': frOther as Record<string, unknown>,
    'text-tools': frTextTools as Record<string, unknown>,
    'calculators': frCalculators as Record<string, unknown>,
  })
  const catTitle = t('fr', 'common', `categories.${params.category}`) || params.category
  const totalTools = t('fr', 'common', 'home.totalTools')
  const catDesc = t('fr', 'common', `${params.category}.desc`) || t('fr', 'common', 'home.totalTools')
  const editorial = (frCategoryPages as Record<string, CategoryEditorial | undefined>)[params.category]
  const metaTitle = editorial?.metaTitle || catTitle
  const metaDescription = editorial?.metaDescription || catDesc
  const path = `/${params.category}`
  return {
    title: metaTitle,
    description: metaDescription,
    robots: { index: true, follow: true },
    alternates: makeAlternates('fr', path),
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: `${SITE_URL}/fr${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'fr_FR',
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

const frCommonData = frCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (frCommonData.cookie as Record<string, string>)?.title ?? 'We Value Your Privacy',
  description: (frCommonData.cookie as Record<string, string>)?.description ?? 'We use cookies to improve your experience.',
  necessary: (frCommonData.cookie as Record<string, string>)?.necessary ?? 'Necessary',
  analytics: (frCommonData.cookie as Record<string, string>)?.analytics ?? 'Analytics',
  marketing: (frCommonData.cookie as Record<string, string>)?.marketing ?? 'Marketing',
  acceptAll: (frCommonData.cookie as Record<string, string>)?.acceptAll ?? 'Accept All',
  rejectAll: (frCommonData.cookie as Record<string, string>)?.rejectAll ?? 'Reject All',
  savePreferences: (frCommonData.cookie as Record<string, string>)?.savePreferences ?? 'Save Preferences',
}

export function generateStaticParams() {
  return allCategorySlugs.map((category) => ({ category }))
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  const category = params.category
  const toolKeys = categoryToolMap[category] || []
  const editorial = (frCategoryPages as Record<string, CategoryEditorial | undefined>)[category]

  preloadLocalesSync('fr', {
    common: frCommon as Record<string, unknown>,
    'converters': frConverters as Record<string, unknown>,
    'developer-tools': frDeveloperTools as Record<string, unknown>,
    'finance': frFinance as Record<string, unknown>,
    'health': frHealth as Record<string, unknown>,
    'other': frOther as Record<string, unknown>,
    'text-tools': frTextTools as Record<string, unknown>,
    'calculators': frCalculators as Record<string, unknown>,
  })

  return (
    <LayoutShell lang='fr' category={category} cookieTexts={cookieTexts}>
      <CategoryContent lang='fr' category={category} toolKeys={toolKeys} editorial={editorial} />
    </LayoutShell>
  )
}