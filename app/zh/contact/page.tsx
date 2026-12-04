import { ContactContent } from "@/components/page/ContactContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import zhCommon from "@/locales/zh/common.json"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "联系我们",
  description: "联系 WrightKit 团队：报告 Bug、提出功能建议、指出文案错误，或者推荐一个值得做的工具。每一封来信我们都会读，也可以在页面里直接提交表单。",
  robots: { index: true, follow: true },
  alternates: makeAlternates("zh", "/contact"),
  openGraph: {
    title: "联系我们 | WrightKit",
    description: "联系 WrightKit 团队：报告 Bug、提出功能建议、指出文案错误，或者推荐一个值得做的工具。",
    url: `${SITE_URL}/zh/contact`,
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

export default function ContactPage() {
  preloadLocalesSync("zh", {
    common: zhCommon as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="zh" cookieTexts={cookieTexts}>
      <ContactContent lang="zh" />
    </LayoutShell>
  )
}

