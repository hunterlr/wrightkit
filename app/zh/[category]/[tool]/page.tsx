import componentStrings from '@/lib/component-strings.json';
import { ToolContent } from '@/components/page/ToolContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync, getToolMeta } from '@/lib/i18n'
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

import zhHashTools from '@/locales/zh/hash-tools/index'
import zhCharts from '@/locales/zh/charts/index'
import zhGames from '@/locales/zh/games/index'
import zhPdfTools from '@/locales/zh/pdf-tools/index'
import zhImageTools from '@/locales/zh/image-tools/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
import { composeDescription } from '@/lib/seoDescription'
export async function generateMetadata({ params }: { params: { category: string; tool: string } }): Promise<Metadata> {
  preloadLocalesSync('zh', {
    common: zhCommon as Record<string, unknown>,
    'converters': zhConverters as Record<string, unknown>,
    'developer-tools': zhDeveloperTools as Record<string, unknown>,
    'finance': zhFinance as Record<string, unknown>,
    'health': zhHealth as Record<string, unknown>,
    'other': zhOther as Record<string, unknown>,
    'text-tools': zhTextTools as Record<string, unknown>,
    'calculators': zhCalculators as Record<string, unknown>,
    'hash-tools': zhHashTools as Record<string, unknown>,
    'image-tools': zhImageTools as Record<string, unknown>,
    'charts': zhCharts as Record<string, unknown>,
    'games': zhGames as Record<string, unknown>,
    'pdf-tools': zhPdfTools as Record<string, unknown>,
  })
  const meta = getToolMeta('zh', params.category, params.tool)
  const title = meta?.seoTitle || meta?.title || '工具 - 免费在线工具'
  const description = composeDescription({
    lang: 'zh',
    provided: meta?.seoDescription,
    fallback: meta?.intro,
    siteDefault: 'WrightKit 免费在线工具，所有计算都在你的浏览器中运行，数据不会上传到服务器。',
  })
  const keywords = meta?.keywords || []
  const path = `/${params.category}/${params.tool}`
  return {
    title,
    description,
    keywords,
    robots: { index: true, follow: true },
    alternates: makeAlternates('zh', path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/zh${path}/`,
      siteName: 'WrightKit',
      type: 'website',
      locale: 'zh_CN',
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

function loadZhLocales() {
  preloadLocalesSync('zh', {
    common: zhCommon as Record<string, unknown>,
    'converters': zhConverters as Record<string, unknown>,
    'developer-tools': zhDeveloperTools as Record<string, unknown>,
    'finance': zhFinance as Record<string, unknown>,
    'health': zhHealth as Record<string, unknown>,
    'other': zhOther as Record<string, unknown>,
    'text-tools': zhTextTools as Record<string, unknown>,
    'hash-tools': zhHashTools as Record<string, unknown>,
    'image-tools': zhImageTools as Record<string, unknown>,
    'charts': zhCharts as Record<string, unknown>,
    'games': zhGames as Record<string, unknown>,
    'pdf-tools': zhPdfTools as Record<string, unknown>,
    'calculators': zhCalculators as Record<string, unknown>,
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
  loadZhLocales()
  const meta = getToolMeta('zh', category, tool)
  const relatedMetas: Record<string, any> = {}
  const categoryTools = categoryToolMap[category] || []
  for (const slug of categoryTools) {
    if (slug !== tool) {
      relatedMetas[slug] = getToolMeta('zh', category, slug)
    }
  }

  return (
    <LayoutShell lang='zh' category={category} cookieTexts={cookieTexts}>
      <ToolContent lang='zh' category={category} tool={tool} meta={meta} relatedMetas={relatedMetas} dateLabel={(zhCommon.tool?.common?.rateDate as string) || '汇率日期'} />
    </LayoutShell>
  )
}