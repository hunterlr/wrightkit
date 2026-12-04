import { AllToolsContent } from "@/components/page/AllToolsContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import enCommon from "@/locales/en/common.json"
import enConverters from "@/locales/en/converters/index"
import enDeveloperTools from "@/locales/en/developer-tools/index"
import enFinance from "@/locales/en/finance/index"
import enHealth from "@/locales/en/health/index"
import enOther from "@/locales/en/other/index"
import enTextTools from "@/locales/en/text-tools/index"
import enCalculators from "@/locales/en/calculators/index"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "All Free Online Tools",
  description: "Browse all 287 free online tools at WrightKit: finance, health, text, converters, developer, image and PDF tools. No signup, runs in your browser.",
  robots: { index: true, follow: true },
  alternates: makeAlternates("en", "/all-tools"),
  openGraph: {
    title: "All Free Online Tools",
    description: "Browse all 287 free online tools at WrightKit: finance, health, text, converters, developer, image and PDF tools. No signup, runs in your browser.",
    url: `${SITE_URL}/all-tools`,
    siteName: "WrightKit",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: OGP_IMAGE,
        width: 1200,
        height: 630,
        alt: 'WrightKit - Free Online Tools',
      },
    ],
  },
}

const enCommonData = enCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (enCommonData.cookie as Record<string, string>)?.title ?? "We Value Your Privacy",
  description: (enCommonData.cookie as Record<string, string>)?.description ?? "We use cookies to improve your experience.",
  necessary: (enCommonData.cookie as Record<string, string>)?.necessary ?? "Necessary",
  analytics: (enCommonData.cookie as Record<string, string>)?.analytics ?? "Analytics",
  marketing: (enCommonData.cookie as Record<string, string>)?.marketing ?? "Marketing",
  acceptAll: (enCommonData.cookie as Record<string, string>)?.acceptAll ?? "Accept All",
  rejectAll: (enCommonData.cookie as Record<string, string>)?.rejectAll ?? "Reject All",
  savePreferences: (enCommonData.cookie as Record<string, string>)?.savePreferences ?? "Save Preferences",
}

export default function AllToolsPage() {
  preloadLocalesSync("en", {
    common: enCommon as Record<string, unknown>,
    "converters": enConverters as Record<string, unknown>,
    "developer-tools": enDeveloperTools as Record<string, unknown>,
    "finance": enFinance as Record<string, unknown>,
    "health": enHealth as Record<string, unknown>,
    "other": enOther as Record<string, unknown>,
    "text-tools": enTextTools as Record<string, unknown>,
    "calculators": enCalculators as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="en" cookieTexts={cookieTexts}>
      <AllToolsContent lang="en" />
    </LayoutShell>
  )
}