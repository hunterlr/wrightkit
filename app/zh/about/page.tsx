import { AboutContent } from "@/components/page/AboutContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import zhCommon from "@/locales/zh/common.json"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "关于 WrightKit | 免费在线工具",
  description: "WrightKit 是一个免费在线工具集合，287 个工具全部在你的浏览器中运行。无需注册、不上传数据、没有使用次数限制，也不用安装任何东西，涵盖计算、转换、文字与开发工具。",
  robots: { index: true, follow: true },
  alternates: makeAlternates("zh", "/about"),
  openGraph: {
    title: "关于 WrightKit | 免费在线工具",
    description: "WrightKit 是一个免费在线工具集合，工具都在你的浏览器中运行。无需注册，不上传数据，没有使用次数限制。",
    url: `${SITE_URL}/zh/about`,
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

export default function AboutPage() {
  preloadLocalesSync("zh", {
    common: zhCommon as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="zh" cookieTexts={cookieTexts}>
      <AboutContent lang="zh" />
    </LayoutShell>
  )
}