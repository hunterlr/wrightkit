import { PrivacyContent } from "@/components/page/PrivacyContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import zhCommon from "@/locales/zh/common.json"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "隐私政策",
  description: "WrightKit 隐私政策：你的数据始终保留在你的设备上，工具不会上传你输入的金额、文本或文件。本页说明统计代码收集哪些匿名信息、cookie 如何使用，以及你可以做哪些选择。",
  robots: { index: true, follow: true },
  alternates: makeAlternates("zh", "/privacy"),
  openGraph: {
    title: "隐私政策 | WrightKit",
    description: "WrightKit 隐私政策：你的数据始终保留在你的设备上，工具不会上传你输入的金额、文本或文件。",
    url: `${SITE_URL}/zh/privacy`,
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

export default function ZhPrivacyPage() {
  preloadLocalesSync("zh", {
    common: zhCommon as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="zh" cookieTexts={cookieTexts}>
      <PrivacyContent lang="zh" />
    </LayoutShell>
  )
}


