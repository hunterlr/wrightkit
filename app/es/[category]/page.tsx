import { CategoryContent } from '@/components/page/CategoryContent'
import type { CategoryEditorial } from '@/components/page/CategoryContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, t } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import esCommon from '@/locales/es/common.json'
import esConverters from '@/locales/es/converters/index'
import esDeveloperTools from '@/locales/es/developer-tools/index'
import esCalculators from '@/locales/es/calculators/index'
import esFinance from '@/locales/es/finance/index'
import esHealth from '@/locales/es/health/index'
import esOther from '@/locales/es/other/index'
import esTextTools from '@/locales/es/text-tools/index'
import esCategoryPages from '@/locales/es/category-pages.json'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  preloadLocalesSync('es', {
    common: esCommon as Record<string, unknown>,
    'converters': esConverters as Record<string, unknown>,
    'developer-tools': esDeveloperTools as Record<string, unknown>,
    'finance': esFinance as Record<string, unknown>,
    'health': esHealth as Record<string, unknown>,
    'other': esOther as Record<string, unknown>,
    'text-tools': esTextTools as Record<string, unknown>,
    'calculators': esCalculators as Record<string, unknown>,
  })
  const catTitle = t('es', 'common', `categories.${params.category}`) || params.category
  const totalTools = t('es', 'common', 'home.totalTools')
  const catDesc = t('es', 'common', `${params.category}.desc`) || totalTools
  const editorial = (esCategoryPages as Record<string, CategoryEditorial | undefined>)[params.category]
  const metaTitle = editorial?.metaTitle || catTitle
  const metaDescription = editorial?.metaDescription || catDesc
  const path = `/${params.category}`
  return {
    title: metaTitle,
    description: metaDescription,
    robots: { index: true, follow: true },
    alternates: makeAlternates('es', path),
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: `${SITE_URL}/es${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'es_ES',
      images: [
        {
          url: OGP_IMAGE,
          width: 1200,
          height: 630,
          alt: `WrightKit - ${totalTools}`,
        },
      ],
    },
  }
}

const esCommonData = esCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (esCommonData.cookie as Record<string, string>)?.title ?? 'We Value Your Privacy',
  description: (esCommonData.cookie as Record<string, string>)?.description ?? 'We use cookies to improve your experience.',
  necessary: (esCommonData.cookie as Record<string, string>)?.necessary ?? 'Necessary',
  analytics: (esCommonData.cookie as Record<string, string>)?.analytics ?? 'Analytics',
  marketing: (esCommonData.cookie as Record<string, string>)?.marketing ?? 'Marketing',
  acceptAll: (esCommonData.cookie as Record<string, string>)?.acceptAll ?? 'Accept All',
  rejectAll: (esCommonData.cookie as Record<string, string>)?.rejectAll ?? 'Reject All',
  savePreferences: (esCommonData.cookie as Record<string, string>)?.savePreferences ?? 'Save Preferences',
}

export function generateStaticParams() {
  return allCategorySlugs.map((category) => ({ category }))
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  const category = params.category
  const toolKeys = categoryToolMap[category] || []
  const editorial = (esCategoryPages as Record<string, CategoryEditorial | undefined>)[category]

  preloadLocalesSync('es', {
    common: esCommon as Record<string, unknown>,
    'converters': esConverters as Record<string, unknown>,
    'developer-tools': esDeveloperTools as Record<string, unknown>,
    'finance': esFinance as Record<string, unknown>,
    'health': esHealth as Record<string, unknown>,
    'other': esOther as Record<string, unknown>,
    'text-tools': esTextTools as Record<string, unknown>,
    'calculators': esCalculators as Record<string, unknown>,
  })

  return (
    <LayoutShell lang='es' category={category} cookieTexts={cookieTexts}>
      <CategoryContent lang='es' category={category} toolKeys={toolKeys} editorial={editorial} />
    </LayoutShell>
  )
}
