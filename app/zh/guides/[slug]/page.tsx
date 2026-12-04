import { GuidesDetail, getGuideSlugs } from '@/components/page/GuidesDetail'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { SITE_URL, OGP_IMAGE } from '@/lib/site'
import type { Metadata } from 'next'

import zhCommon from '@/locales/zh/common.json'
import zhConverters from '@/locales/zh/converters/index'
import zhDeveloperTools from '@/locales/zh/developer-tools/index'
import zhFinance from '@/locales/zh/finance/index'
import zhHealth from '@/locales/zh/health/index'
import zhOther from '@/locales/zh/other/index'
import zhTextTools from '@/locales/zh/text-tools/index'
import zhCalculators from '@/locales/zh/calculators/index'

const zhCommonData = zhCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (zhCommonData.cookie as Record<string, string>)?.title ?? '我们重视你的隐私',
  description: (zhCommonData.cookie as Record<string, string>)?.description ?? '我们使用cookie来改善您的体验。',
  necessary: (zhCommonData.cookie as Record<string, string>)?.necessary ?? '必要',
  analytics: (zhCommonData.cookie as Record<string, string>)?.analytics ?? '分析',
  marketing: (zhCommonData.cookie as Record<string, string>)?.marketing ?? '营销',
  acceptAll: (zhCommonData.cookie as Record<string, string>)?.acceptAll ?? '全部接受',
  rejectAll: (zhCommonData.cookie as Record<string, string>)?.rejectAll ?? '全部拒绝',
  savePreferences: (zhCommonData.cookie as Record<string, string>)?.savePreferences ?? '保存偏好',
}

const localeModules = { common: zhCommon, converters: zhConverters, 'developer-tools': zhDeveloperTools, finance: zhFinance, health: zhHealth, other: zhOther, 'text-tools': zhTextTools, calculators: zhCalculators }
preloadLocalesSync('zh', localeModules)

import guideContent from '@/locales/zh/guide-content.json'

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const path = '/guides/' + params.slug
  const guide = guideContent[params.slug as keyof typeof guideContent]
  return {
    title: guide?.title || '工具使用指南 | WrightKit',
    description: guide?.description || guide?.body?.[0]?.content || 'WrightKit 工具深度指南。',
    alternates: makeAlternates('zh', path),
  openGraph: {
    title: guide?.title,
    description: guide?.description,
    url: `${SITE_URL}/zh${path}/`,
    siteName: 'WrightKit',
    type: 'article',
    locale: 'zh_CN',
    images: [{ url: OGP_IMAGE, width: 1200, height: 630, alt: guide?.title || 'WrightKit' }],
  },
  }
}

export function generateStaticParams() {
  const slugs = getGuideSlugs()
  return slugs.map(function(slug) { return { slug: slug } })
}

export default function GuideDetailPage({ params }: { params: { slug: string } }) {
  const guide = guideContent[params.slug as keyof typeof guideContent]
  const guideData = guide ? { title: guide.title, description: guide.description, body: guide.body, relatedTools: [] } : null

  return (
    <LayoutShell lang="zh" cookieTexts={cookieTexts}>
      <GuidesDetail lang="zh" slug={params.slug} guideData={guideData} />
    </LayoutShell>
  )
}
