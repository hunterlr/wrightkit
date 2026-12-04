import { CategoryContent } from '@/components/page/CategoryContent'
import type { CategoryEditorial } from '@/components/page/CategoryContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, t } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import zhCommon from '@/locales/zh/common.json'
import zhConverters from '@/locales/zh/converters/index'
import zhDeveloperTools from '@/locales/zh/developer-tools/index'
import zhCalculators from '@/locales/zh/calculators/index'
import zhFinance from '@/locales/zh/finance/index'
import zhHealth from '@/locales/zh/health/index'
import zhOther from '@/locales/zh/other/index'
import zhTextTools from '@/locales/zh/text-tools/index'
import zhCategoryPages from '@/locales/zh/category-pages.json'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  preloadLocalesSync('zh', {
    common: zhCommon as Record<string, unknown>,
    'converters': zhConverters as Record<string, unknown>,
    'developer-tools': zhDeveloperTools as Record<string, unknown>,
    'finance': zhFinance as Record<string, unknown>,
    'health': zhHealth as Record<string, unknown>,
    'other': zhOther as Record<string, unknown>,
    'text-tools': zhTextTools as Record<string, unknown>,
    'calculators': zhCalculators as Record<string, unknown>,
  })
  const catTitle = t('zh', 'common', `categories.${params.category}`) || params.category
  const catDesc = t('zh', 'common', `${params.category}.desc`) || '浏览所有WrightKit免费在线工具分类。'
  const editorial = (zhCategoryPages as Record<string, CategoryEditorial | undefined>)[params.category]
  const metaTitle = editorial?.metaTitle || `${catTitle} - 免费在线工具`
  const metaDescription = editorial?.metaDescription || catDesc
  const path = `/${params.category}`
  return {
    title: metaTitle,
    description: metaDescription,
    robots: { index: true, follow: true },
    alternates: makeAlternates('zh', path),
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: `${SITE_URL}/zh${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'zh_CN',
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

const zhCommonData = zhCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (zhCommonData.cookie as Record<string, string>)?.title ?? 'We Value Your Privacy',
  description: (zhCommonData.cookie as Record<string, string>)?.description ?? 'We use cookies to improve your experience.',
  necessary: (zhCommonData.cookie as Record<string, string>)?.necessary ?? 'Necessary',
  analytics: (zhCommonData.cookie as Record<string, string>)?.analytics ?? 'Analytics',
  marketing: (zhCommonData.cookie as Record<string, string>)?.marketing ?? 'Marketing',
  acceptAll: (zhCommonData.cookie as Record<string, string>)?.acceptAll ?? 'Accept All',
  rejectAll: (zhCommonData.cookie as Record<string, string>)?.rejectAll ?? 'Reject All',
  savePreferences: (zhCommonData.cookie as Record<string, string>)?.savePreferences ?? 'Save Preferences',
}

export function generateStaticParams() {
  return allCategorySlugs.map((category) => ({ category }))
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  const category = params.category
  const toolKeys = categoryToolMap[category] || []
  const editorial = (zhCategoryPages as Record<string, CategoryEditorial | undefined>)[category]

  preloadLocalesSync('zh', {
    common: zhCommon as Record<string, unknown>,
    'converters': zhConverters as Record<string, unknown>,
    'developer-tools': zhDeveloperTools as Record<string, unknown>,
    'finance': zhFinance as Record<string, unknown>,
    'health': zhHealth as Record<string, unknown>,
    'other': zhOther as Record<string, unknown>,
    'text-tools': zhTextTools as Record<string, unknown>,
    'calculators': zhCalculators as Record<string, unknown>,
  })

  return (
    <LayoutShell lang='zh' category={category} cookieTexts={cookieTexts}>
      <CategoryContent lang='zh' category={category} toolKeys={toolKeys} editorial={editorial} />
    </LayoutShell>
  )
}