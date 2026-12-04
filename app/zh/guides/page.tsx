import { GuidesHub } from '@/components/page/GuidesHub'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import type { Metadata } from 'next'

import zhCommon from '@/locales/zh/common.json'
import zhConverters from '@/locales/zh/converters/index'
import zhDeveloperTools from '@/locales/zh/developer-tools/index'
import zhFinance from '@/locales/zh/finance/index'
import zhHealth from '@/locales/zh/health/index'
import zhOther from '@/locales/zh/other/index'
import zhTextTools from '@/locales/zh/text-tools/index'
import zhCalculators from '@/locales/zh/calculators/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';

import guides from '@/locales/zh/guides.json'

export const metadata: Metadata = {
  title: '工具使用指南',
  description: '深入了解各类工具的使用方法、计算公式和实用技巧：CAGR、BMI、EMI、ROI、体脂率、定投与房贷等主题，每篇都配对应计算器的真实算例。',
  robots: { index: true, follow: true },
  alternates: makeAlternates('zh', '/guides'),
  openGraph: {
    title: '工具使用指南 | WrightKit',
    description: '免费指南：CAGR、BMI、EMI、ROI、体脂率、定投与房贷，讲清公式和适用场景。',
    url: `${SITE_URL}/zh/guides`,
    siteName: 'WrightKit',
    type: 'website',
    locale: 'zh_CN',
    images: [{
      url: OGP_IMAGE,
      width: 1200,
      height: 630,
      alt: 'WrightKit - 工具使用指南',
    }],
  },
}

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

export default function ZhGuidesPage() {
  return (
    <LayoutShell lang="zh" cookieTexts={cookieTexts}>
      <GuidesHub lang="zh" guides={guides.guides} />
    </LayoutShell>
  )
}
