import componentStrings from '@/lib/component-strings.json';
import { ToolContent } from '@/components/page/ToolContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, getToolMeta } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import hiCommon from '@/locales/hi/common.json'
import hiConverters from '@/locales/hi/converters/index'
import hiDeveloperTools from '@/locales/hi/developer-tools/index'
import hiCalculators from '@/locales/hi/calculators/index'
import hiHashTools from '@/locales/hi/hash-tools/index'
import hiCharts from '@/locales/hi/charts/index'
import hiGames from '@/locales/hi/games/index'
import hiPdfTools from '@/locales/hi/pdf-tools/index'
import hiImageTools from '@/locales/hi/image-tools/index'
import hiFinance from '@/locales/hi/finance/index'
import hiHealth from '@/locales/hi/health/index'
import hiOther from '@/locales/hi/other/index'
import hiTextTools from '@/locales/hi/text-tools/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
import { composeDescription } from '@/lib/seoDescription'
export async function generateMetadata({ params }: { params: { category: string; tool: string } }): Promise<Metadata> {
  preloadLocalesSync('hi', {
    common: hiCommon as Record<string, unknown>,
    'converters': hiConverters as Record<string, unknown>,
    'developer-tools': hiDeveloperTools as Record<string, unknown>,
    'finance': hiFinance as Record<string, unknown>,
    'health': hiHealth as Record<string, unknown>,
    'other': hiOther as Record<string, unknown>,
    'text-tools': hiTextTools as Record<string, unknown>,
    'calculators': hiCalculators as Record<string, unknown>,
    'image-tools': hiImageTools as Record<string, unknown>,
    'hash-tools': hiHashTools as Record<string, unknown>,
    'charts': hiCharts as Record<string, unknown>,
    'games': hiGames as Record<string, unknown>,
    'pdf-tools': hiPdfTools as Record<string, unknown>,
  })
  const meta = getToolMeta('hi', params.category, params.tool)
  const title = meta?.seoTitle || meta?.title || 'Tool - Free Online Tools'
  const description = composeDescription({
    lang: 'hi',
    provided: meta?.seoDescription,
    fallback: meta?.intro,
    siteDefault: 'WrightKit free online tool - all calculations run in your browser, no data uploaded.',
  })
  const keywords = meta?.keywords || []
  const path = `/${params.category}/${params.tool}`
  return {
    title,
    description,
    keywords,
    robots: { index: true, follow: true },
    alternates: makeAlternates('hi', path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/hi${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'hi_IN',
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

function loadEnLocales() {
  preloadLocalesSync('hi', {
    common: hiCommon as Record<string, unknown>,
    'converters': hiConverters as Record<string, unknown>,
    'developer-tools': hiDeveloperTools as Record<string, unknown>,
    'finance': hiFinance as Record<string, unknown>,
    'health': hiHealth as Record<string, unknown>,
    'other': hiOther as Record<string, unknown>,
    'text-tools': hiTextTools as Record<string, unknown>,
    'calculators': hiCalculators as Record<string, unknown>,
    'image-tools': hiImageTools as Record<string, unknown>,
    'hash-tools': hiHashTools as Record<string, unknown>,
    'charts': hiCharts as Record<string, unknown>,
    'games': hiGames as Record<string, unknown>,
    'pdf-tools': hiPdfTools as Record<string, unknown>,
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
  const meta = getToolMeta('hi', category, tool)
  const relatedMetas: Record<string, any> = {}
  const categoryTools = categoryToolMap[category] || []
  for (const slug of categoryTools) {
    if (slug !== tool) {
      relatedMetas[slug] = getToolMeta('hi', category, slug)
    }
  }

  return (
    <LayoutShell lang='hi' category={category} cookieTexts={cookieTexts}>
      <ToolContent lang='hi' category={category} tool={tool} meta={meta} relatedMetas={relatedMetas} dateLabel={(hiCommon.tool?.common?.rateDate as string) || 'Rates from'} />
    </LayoutShell>
  )
}