import componentStrings from '@/lib/component-strings.json';
import { ToolContent } from '@/components/page/ToolContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, getToolMeta } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { allCategorySlugs, categoryToolMap } from '@/lib/categoryTools'
import type { Metadata } from 'next'

import frCommon from '@/locales/fr/common.json'
import frConverters from '@/locales/fr/converters/index'
import frDeveloperTools from '@/locales/fr/developer-tools/index'
import frCalculators from '@/locales/fr/calculators/index'
import frHashTools from '@/locales/fr/hash-tools/index'
import frCharts from '@/locales/fr/charts/index'
import frGames from '@/locales/fr/games/index'
import frPdfTools from '@/locales/fr/pdf-tools/index'
import frImageTools from '@/locales/fr/image-tools/index'
import frFinance from '@/locales/fr/finance/index'
import frHealth from '@/locales/fr/health/index'
import frOther from '@/locales/fr/other/index'
import frTextTools from '@/locales/fr/text-tools/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
import { composeDescription } from '@/lib/seoDescription'
export async function generateMetadata({ params }: { params: { category: string; tool: string } }): Promise<Metadata> {
  preloadLocalesSync('fr', {
    common: frCommon as Record<string, unknown>,
    'converters': frConverters as Record<string, unknown>,
    'developer-tools': frDeveloperTools as Record<string, unknown>,
    'finance': frFinance as Record<string, unknown>,
    'health': frHealth as Record<string, unknown>,
    'other': frOther as Record<string, unknown>,
    'text-tools': frTextTools as Record<string, unknown>,
    'calculators': frCalculators as Record<string, unknown>,
    'image-tools': frImageTools as Record<string, unknown>,
    'hash-tools': frHashTools as Record<string, unknown>,
    'charts': frCharts as Record<string, unknown>,
    'games': frGames as Record<string, unknown>,
    'pdf-tools': frPdfTools as Record<string, unknown>,
  })
  const meta = getToolMeta('fr', params.category, params.tool)
  const title = meta?.seoTitle || meta?.title || 'Tool - Free Online Tools'
  const description = composeDescription({
    lang: 'fr',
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
    alternates: makeAlternates('fr', path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/fr${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'fr_FR',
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

function loadEnLocales() {
  preloadLocalesSync('fr', {
    common: frCommon as Record<string, unknown>,
    'converters': frConverters as Record<string, unknown>,
    'developer-tools': frDeveloperTools as Record<string, unknown>,
    'finance': frFinance as Record<string, unknown>,
    'health': frHealth as Record<string, unknown>,
    'other': frOther as Record<string, unknown>,
    'text-tools': frTextTools as Record<string, unknown>,
    'calculators': frCalculators as Record<string, unknown>,
    'image-tools': frImageTools as Record<string, unknown>,
    'hash-tools': frHashTools as Record<string, unknown>,
    'charts': frCharts as Record<string, unknown>,
    'games': frGames as Record<string, unknown>,
    'pdf-tools': frPdfTools as Record<string, unknown>,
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
  const meta = getToolMeta('fr', category, tool)
  const relatedMetas: Record<string, any> = {}
  const categoryTools = categoryToolMap[category] || []
  for (const slug of categoryTools) {
    if (slug !== tool) {
      relatedMetas[slug] = getToolMeta('fr', category, slug)
    }
  }

  return (
    <LayoutShell lang='fr' category={category} cookieTexts={cookieTexts}>
      <ToolContent lang='fr' category={category} tool={tool} meta={meta} relatedMetas={relatedMetas} dateLabel={(frCommon.tool?.common?.rateDate as string) || 'Rates from'} />
    </LayoutShell>
  )
}