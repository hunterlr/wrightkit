import { AllToolsContent } from "@/components/page/AllToolsContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import hiCommon from "@/locales/hi/common.json"
import hiConverters from "@/locales/hi/converters/index"
import hiDeveloperTools from "@/locales/hi/developer-tools/index"
import hiFinance from "@/locales/hi/finance/index"
import hiHealth from "@/locales/hi/health/index"
import hiOther from "@/locales/hi/other/index"
import hiTextTools from "@/locales/hi/text-tools/index"
import hiCalculators from "@/locales/hi/calculators/index"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';

const hiCommonData = hiCommon as Record<string, unknown>
const totalTools = (hiCommonData.home as Record<string, string>).totalTools || "Free online tools"
const navTools = (hiCommonData.nav as Record<string, string>).tools || "All Tools"

export const metadata: Metadata = {
  title: navTools + " - " + totalTools,
  description: "WrightKit के सभी 287 मुफ्त टूल्स: वित्त, स्वास्थ्य, टेक्स्ट, कन्वर्टर, डेवलपर, इमेज और PDF। कोई साइनअप नहीं, सब ब्राउज़र में।",
  robots: { index: true, follow: true },
  alternates: makeAlternates("hi", "/all-tools"),
  openGraph: {
    title: navTools + " - " + totalTools,
    description: "WrightKit के सभी 287 मुफ्त टूल्स: वित्त, स्वास्थ्य, टेक्स्ट, कन्वर्टर, डेवलपर, इमेज और PDF। कोई साइनअप नहीं, सब ब्राउज़र में।",
    url: `${SITE_URL}/hi/all-tools`,
    siteName: "WrightKit",
    type: "website",
    locale: "hi_IN",
    images: [
      {
        url: OGP_IMAGE,
        width: 1200,
        height: 630,
        alt: "WrightKit - " + totalTools,
      },
    ],
  },
}

const cookieTexts: CookieTexts = {
  title: (hiCommonData.cookie as Record<string, string>)?.title ?? "We Value Your Privacy",
  description: (hiCommonData.cookie as Record<string, string>)?.description ?? "We use cookies to improve your experience.",
  necessary: (hiCommonData.cookie as Record<string, string>)?.necessary ?? "Necessary",
  analytics: (hiCommonData.cookie as Record<string, string>)?.analytics ?? "Analytics",
  marketing: (hiCommonData.cookie as Record<string, string>)?.marketing ?? "Marketing",
  acceptAll: (hiCommonData.cookie as Record<string, string>)?.acceptAll ?? "Accept All",
  rejectAll: (hiCommonData.cookie as Record<string, string>)?.rejectAll ?? "Reject All",
  savePreferences: (hiCommonData.cookie as Record<string, string>)?.savePreferences ?? "Save Preferences",
}

export default function AllToolsPage() {
  preloadLocalesSync("hi", {
    common: hiCommon as Record<string, unknown>,
    "converters": hiConverters as Record<string, unknown>,
    "developer-tools": hiDeveloperTools as Record<string, unknown>,
    "finance": hiFinance as Record<string, unknown>,
    "health": hiHealth as Record<string, unknown>,
    "other": hiOther as Record<string, unknown>,
    "text-tools": hiTextTools as Record<string, unknown>,
    "calculators": hiCalculators as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="hi" cookieTexts={cookieTexts}>
      <AllToolsContent lang="hi" />
    </LayoutShell>
  )
}
