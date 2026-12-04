import componentStrings from '@/lib/component-strings.json';
import { ToolContent } from '@/components/page/ToolContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, getToolMeta } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import enCommon from '@/locales/en/common.json'
import enConverters from '@/locales/en/converters/index'
import enDeveloperTools from '@/locales/en/developer-tools/index'
import enCalculators from '@/locales/en/calculators/index'
import enHashTools from '@/locales/en/hash-tools/index'
import enCharts from '@/locales/en/charts/index'
import enGames from '@/locales/en/games/index'
import enPdfTools from '@/locales/en/pdf-tools/index'
import enImageTools from '@/locales/en/image-tools/index'
import enFinance from '@/locales/en/finance/index'
import enHealth from '@/locales/en/health/index'
import enOther from '@/locales/en/other/index'
import enTextTools from '@/locales/en/text-tools/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
import { composeDescription } from '@/lib/seoDescription'
export async function generateMetadata({ params }: { params: { category: string; tool: string } }): Promise<Metadata> {
  preloadLocalesSync('en', {
    common: enCommon as Record<string, unknown>,
    'converters': enConverters as Record<string, unknown>,
    'developer-tools': enDeveloperTools as Record<string, unknown>,
    'finance': enFinance as Record<string, unknown>,
    'health': enHealth as Record<string, unknown>,
    'other': enOther as Record<string, unknown>,
    'text-tools': enTextTools as Record<string, unknown>,
    'calculators': enCalculators as Record<string, unknown>,
    'image-tools': enImageTools as Record<string, unknown>,
    'hash-tools': enHashTools as Record<string, unknown>,
    'charts': enCharts as Record<string, unknown>,
    'games': enGames as Record<string, unknown>,
    'pdf-tools': enPdfTools as Record<string, unknown>,
  })
  const meta = getToolMeta('en', params.category, params.tool)
  const title = meta?.seoTitle || meta?.title || 'Tool - Free Online Tools'
  const description = composeDescription({
    lang: 'en',
    provided: meta?.seoDescription,
    fallback: meta?.intro,
    siteDefault: 'WrightKit free online tool - all calculations run in your browser, no data uploaded.',
  })
  // Append a compelling CTA to descriptions for better CTR
  const fullDescription = description.length > 115 ? description : description + ' 100% free, no signup, works in your browser.'
  const keywords = meta?.keywords || []
  const path = `/${params.category}/${params.tool}`
  return {
    title,
    description: fullDescription,
    keywords,
    robots: { index: true, follow: true },
    alternates: makeAlternates('en', path),
    openGraph: {
      title,
      description: fullDescription,
      url: `${SITE_URL}${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'en_US',
      images: [
        {
          url: OGP_IMAGE,
          width: 1200,
          height: 630,
          alt: title,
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

function loadEnLocales() {
  preloadLocalesSync('en', {
    common: enCommon as Record<string, unknown>,
    'converters': enConverters as Record<string, unknown>,
    'developer-tools': enDeveloperTools as Record<string, unknown>,
    'finance': enFinance as Record<string, unknown>,
    'health': enHealth as Record<string, unknown>,
    'other': enOther as Record<string, unknown>,
    'text-tools': enTextTools as Record<string, unknown>,
    'calculators': enCalculators as Record<string, unknown>,
    'image-tools': enImageTools as Record<string, unknown>,
    'hash-tools': enHashTools as Record<string, unknown>,
    'charts': enCharts as Record<string, unknown>,
    'games': enGames as Record<string, unknown>,
    'pdf-tools': enPdfTools as Record<string, unknown>,
  })
}

export function generateStaticParams() {
  const params: { category: string; tool: string }[] = []
  for (const category of allCategorySlugs) {
    const tools = categoryToolMap[category] || []
    for (const tool of tools) {
      params.push({ category, tool })
    }
  }
  return params
}

export default function ToolPage({ params }: { params: { category: string; tool: string } }) {
  const { category, tool } = params
  loadEnLocales()
  const meta = getToolMeta('en', category, tool)
  const relatedMetas: Record<string, any> = {}
  const categoryTools = categoryToolMap[category] || []
  for (const slug of categoryTools) {
    if (slug !== tool) {
      relatedMetas[slug] = getToolMeta('en', category, slug)
    }
  }

  return (
    <LayoutShell lang='en' category={category} cookieTexts={cookieTexts}>
      <ToolContent lang='en' category={category} tool={tool} meta={meta} relatedMetas={relatedMetas} dateLabel={(enCommon.tool?.common?.rateDate as string) || 'Rates from'} />
    </LayoutShell>
  )
}