import componentStrings from '@/lib/component-strings.json';
import { ToolContent } from '@/components/page/ToolContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, getToolMeta } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import deCommon from '@/locales/de/common.json'
import deConverters from '@/locales/de/converters/index'
import deDeveloperTools from '@/locales/de/developer-tools/index'
import deCalculators from '@/locales/de/calculators/index'
import deHashTools from '@/locales/de/hash-tools/index'
import deCharts from '@/locales/de/charts/index'
import deGames from '@/locales/de/games/index'
import dePdfTools from '@/locales/de/pdf-tools/index'
import deImageTools from '@/locales/de/image-tools/index'
import deFinance from '@/locales/de/finance/index'
import deHealth from '@/locales/de/health/index'
import deOther from '@/locales/de/other/index'
import deTextTools from '@/locales/de/text-tools/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
import { composeDescription } from '@/lib/seoDescription'
export async function generateMetadata({ params }: { params: { category: string; tool: string } }): Promise<Metadata> {
  preloadLocalesSync('de', {
    common: deCommon as Record<string, unknown>,
    'converters': deConverters as Record<string, unknown>,
    'developer-tools': deDeveloperTools as Record<string, unknown>,
    'finance': deFinance as Record<string, unknown>,
    'health': deHealth as Record<string, unknown>,
    'other': deOther as Record<string, unknown>,
    'text-tools': deTextTools as Record<string, unknown>,
    'calculators': deCalculators as Record<string, unknown>,
    'image-tools': deImageTools as Record<string, unknown>,
    'hash-tools': deHashTools as Record<string, unknown>,
    'charts': deCharts as Record<string, unknown>,
    'games': deGames as Record<string, unknown>,
    'pdf-tools': dePdfTools as Record<string, unknown>,
  })
  const meta = getToolMeta('de', params.category, params.tool)
  const title = meta?.seoTitle || meta?.title || 'Tool - Free Online Tools'
  const description = composeDescription({
    lang: 'de',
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
    alternates: makeAlternates('de', path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/de${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'de_DE',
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

function loadEnLocales() {
  preloadLocalesSync('de', {
    common: deCommon as Record<string, unknown>,
    'converters': deConverters as Record<string, unknown>,
    'developer-tools': deDeveloperTools as Record<string, unknown>,
    'finance': deFinance as Record<string, unknown>,
    'health': deHealth as Record<string, unknown>,
    'other': deOther as Record<string, unknown>,
    'text-tools': deTextTools as Record<string, unknown>,
    'calculators': deCalculators as Record<string, unknown>,
    'image-tools': deImageTools as Record<string, unknown>,
    'hash-tools': deHashTools as Record<string, unknown>,
    'charts': deCharts as Record<string, unknown>,
    'games': deGames as Record<string, unknown>,
    'pdf-tools': dePdfTools as Record<string, unknown>,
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
  const meta = getToolMeta('de', category, tool)
  const relatedMetas: Record<string, any> = {}
  const categoryTools = categoryToolMap[category] || []
  for (const slug of categoryTools) {
    if (slug !== tool) {
      relatedMetas[slug] = getToolMeta('de', category, slug)
    }
  }

  return (
    <LayoutShell lang='de' category={category} cookieTexts={cookieTexts}>
      <ToolContent lang='de' category={category} tool={tool} meta={meta} relatedMetas={relatedMetas} dateLabel={(deCommon.tool?.common?.rateDate as string) || 'Rates from'} />
    </LayoutShell>
  )
}