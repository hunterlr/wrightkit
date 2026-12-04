import componentStrings from '@/lib/component-strings.json';
import { ToolContent } from '@/components/page/ToolContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, getToolMeta } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import esCommon from '@/locales/es/common.json'
import esConverters from '@/locales/es/converters/index'
import esDeveloperTools from '@/locales/es/developer-tools/index'
import esCalculators from '@/locales/es/calculators/index'
import esHashTools from '@/locales/es/hash-tools/index'
import esCharts from '@/locales/es/charts/index'
import esGames from '@/locales/es/games/index'
import esPdfTools from '@/locales/es/pdf-tools/index'
import esImageTools from '@/locales/es/image-tools/index'
import esFinance from '@/locales/es/finance/index'
import esHealth from '@/locales/es/health/index'
import esOther from '@/locales/es/other/index'
import esTextTools from '@/locales/es/text-tools/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
import { composeDescription } from '@/lib/seoDescription'
export async function generateMetadata({ params }: { params: { category: string; tool: string } }): Promise<Metadata> {
  preloadLocalesSync('es', {
    common: esCommon as Record<string, unknown>,
    'converters': esConverters as Record<string, unknown>,
    'developer-tools': esDeveloperTools as Record<string, unknown>,
    'finance': esFinance as Record<string, unknown>,
    'health': esHealth as Record<string, unknown>,
    'other': esOther as Record<string, unknown>,
    'text-tools': esTextTools as Record<string, unknown>,
    'calculators': esCalculators as Record<string, unknown>,
    'image-tools': esImageTools as Record<string, unknown>,
    'hash-tools': esHashTools as Record<string, unknown>,
    'charts': esCharts as Record<string, unknown>,
    'games': esGames as Record<string, unknown>,
    'pdf-tools': esPdfTools as Record<string, unknown>,
  })
  const meta = getToolMeta('es', params.category, params.tool)
  const title = meta?.seoTitle || meta?.title || 'Tool - Free Online Tools'
  const description = composeDescription({
    lang: 'es',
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
    alternates: makeAlternates('es', path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/es${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'es_ES',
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

function loadEnLocales() {
  preloadLocalesSync('es', {
    common: esCommon as Record<string, unknown>,
    'converters': esConverters as Record<string, unknown>,
    'developer-tools': esDeveloperTools as Record<string, unknown>,
    'finance': esFinance as Record<string, unknown>,
    'health': esHealth as Record<string, unknown>,
    'other': esOther as Record<string, unknown>,
    'text-tools': esTextTools as Record<string, unknown>,
    'calculators': esCalculators as Record<string, unknown>,
    'image-tools': esImageTools as Record<string, unknown>,
    'hash-tools': esHashTools as Record<string, unknown>,
    'charts': esCharts as Record<string, unknown>,
    'games': esGames as Record<string, unknown>,
    'pdf-tools': esPdfTools as Record<string, unknown>,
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
  const meta = getToolMeta('es', category, tool)
  const relatedMetas: Record<string, any> = {}
  const categoryTools = categoryToolMap[category] || []
  for (const slug of categoryTools) {
    if (slug !== tool) {
      relatedMetas[slug] = getToolMeta('es', category, slug)
    }
  }

  return (
    <LayoutShell lang='es' category={category} cookieTexts={cookieTexts}>
      <ToolContent lang='es' category={category} tool={tool} meta={meta} relatedMetas={relatedMetas} dateLabel={(esCommon.tool?.common?.rateDate as string) || 'Rates from'} />
    </LayoutShell>
  )
}