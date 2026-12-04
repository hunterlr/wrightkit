import { AllToolsContent } from "@/components/page/AllToolsContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import deCommon from "@/locales/de/common.json"
import deConverters from "@/locales/de/converters/index"
import deDeveloperTools from "@/locales/de/developer-tools/index"
import deFinance from "@/locales/de/finance/index"
import deHealth from "@/locales/de/health/index"
import deOther from "@/locales/de/other/index"
import deTextTools from "@/locales/de/text-tools/index"
import deCalculators from "@/locales/de/calculators/index"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';

const deCommonData = deCommon as Record<string, unknown>
const totalTools = (deCommonData.home as Record<string, string>).totalTools || "Free online tools"
const navTools = (deCommonData.nav as Record<string, string>).tools || "All Tools"

export const metadata: Metadata = {
  title: navTools + " - " + totalTools,
  description: "Alle 287 kostenlosen Online-Tools von WrightKit: Finanzrechner, Gesundheit, Text, Konverter, Entwickler, Bild und PDF. Ohne Anmeldung, direkt im Browser.",
  robots: { index: true, follow: true },
  alternates: makeAlternates("de", "/all-tools"),
  openGraph: {
    title: navTools + " - " + totalTools,
    description: "Alle 287 kostenlosen Online-Tools von WrightKit: Finanzrechner, Gesundheit, Text, Konverter, Entwickler, Bild und PDF. Ohne Anmeldung, direkt im Browser.",
    url: `${SITE_URL}/de/all-tools`,
    siteName: "WrightKit",
    type: "website",
    locale: "de_DE",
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
  title: (deCommonData.cookie as Record<string, string>)?.title ?? "We Value Your Privacy",
  description: (deCommonData.cookie as Record<string, string>)?.description ?? "We use cookies to improve your experience.",
  necessary: (deCommonData.cookie as Record<string, string>)?.necessary ?? "Necessary",
  analytics: (deCommonData.cookie as Record<string, string>)?.analytics ?? "Analytics",
  marketing: (deCommonData.cookie as Record<string, string>)?.marketing ?? "Marketing",
  acceptAll: (deCommonData.cookie as Record<string, string>)?.acceptAll ?? "Accept All",
  rejectAll: (deCommonData.cookie as Record<string, string>)?.rejectAll ?? "Reject All",
  savePreferences: (deCommonData.cookie as Record<string, string>)?.savePreferences ?? "Save Preferences",
}

export default function AllToolsPage() {
  preloadLocalesSync("de", {
    common: deCommon as Record<string, unknown>,
    "converters": deConverters as Record<string, unknown>,
    "developer-tools": deDeveloperTools as Record<string, unknown>,
    "finance": deFinance as Record<string, unknown>,
    "health": deHealth as Record<string, unknown>,
    "other": deOther as Record<string, unknown>,
    "text-tools": deTextTools as Record<string, unknown>,
    "calculators": deCalculators as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="de" cookieTexts={cookieTexts}>
      <AllToolsContent lang="de" />
    </LayoutShell>
  )
}
