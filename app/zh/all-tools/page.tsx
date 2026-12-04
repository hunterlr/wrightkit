import { AllToolsContent } from "@/components/page/AllToolsContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import zhCommon from "@/locales/zh/common.json"
import zhConverters from "@/locales/zh/converters/index"
import zhDeveloperTools from "@/locales/zh/developer-tools/index"
import zhFinance from "@/locales/zh/finance/index"
import zhHealth from "@/locales/zh/health/index"
import zhOther from "@/locales/zh/other/index"
import zhTextTools from "@/locales/zh/text-tools/index"
import zhCalculators from "@/locales/zh/calculators/index"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "全部免费在线工具",
  description: "浏览 WrightKit 全部 287 款免费在线工具：金融计算器、健康追踪、文字工具、转换工具、开发者工具、图片与 PDF 工具，无需注册，打开即用。",
  robots: { index: true, follow: true },
  alternates: makeAlternates("zh", "/all-tools"),
  openGraph: {
    title: "全部免费在线工具",
    description: "浏览 WrightKit 全部 287 款免费在线工具：金融计算器、健康追踪、文字工具、转换工具、开发者工具、图片与 PDF 工具，无需注册，打开即用。",
    url: `${SITE_URL}/zh/all-tools`,
    siteName: "WrightKit",
    type: "website",
    locale: "zh_CN",
    images: [
      {
        url: OGP_IMAGE,
        width: 1200,
        height: 630,
        alt: "WrightKit - 免费在线工具",
      },
    ],
  },
}

const zhCommonData = zhCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (zhCommonData.cookie as Record<string, string>)?.title ?? "We Value Your Privacy",
  description: (zhCommonData.cookie as Record<string, string>)?.description ?? "We use cookies to improve your experience.",
  necessary: (zhCommonData.cookie as Record<string, string>)?.necessary ?? "Necessary",
  analytics: (zhCommonData.cookie as Record<string, string>)?.analytics ?? "Analytics",
  marketing: (zhCommonData.cookie as Record<string, string>)?.marketing ?? "Marketing",
  acceptAll: (zhCommonData.cookie as Record<string, string>)?.acceptAll ?? "Accept All",
  rejectAll: (zhCommonData.cookie as Record<string, string>)?.rejectAll ?? "Reject All",
  savePreferences: (zhCommonData.cookie as Record<string, string>)?.savePreferences ?? "Save Preferences",
}

export default function ZhAllToolsPage() {
  preloadLocalesSync("zh", {
    common: zhCommon as Record<string, unknown>,
    "converters": zhConverters as Record<string, unknown>,
    "developer-tools": zhDeveloperTools as Record<string, unknown>,
    "finance": zhFinance as Record<string, unknown>,
    "health": zhHealth as Record<string, unknown>,
    "other": zhOther as Record<string, unknown>,
    "text-tools": zhTextTools as Record<string, unknown>,
    "calculators": zhCalculators as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="zh" cookieTexts={cookieTexts}>
      <AllToolsContent lang="zh" />
    </LayoutShell>
  )
}