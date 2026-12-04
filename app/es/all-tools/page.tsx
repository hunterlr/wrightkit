import { AllToolsContent } from "@/components/page/AllToolsContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import esCommon from "@/locales/es/common.json"
import esConverters from "@/locales/es/converters/index"
import esDeveloperTools from "@/locales/es/developer-tools/index"
import esFinance from "@/locales/es/finance/index"
import esHealth from "@/locales/es/health/index"
import esOther from "@/locales/es/other/index"
import esTextTools from "@/locales/es/text-tools/index"
import esCalculators from "@/locales/es/calculators/index"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';

const esCommonData = esCommon as Record<string, unknown>
const totalTools = (esCommonData.home as Record<string, string>).totalTools || "Free online tools"
const navTools = (esCommonData.nav as Record<string, string>).tools || "All Tools"

export const metadata: Metadata = {
  title: navTools + " - " + totalTools,
  description: "Las 287 herramientas gratuitas de WrightKit: finanzas, salud, texto, conversores, desarrollo, imagen y PDF. Sin registro y todo en tu navegador.",
  robots: { index: true, follow: true },
  alternates: makeAlternates("es", "/all-tools"),
  openGraph: {
    title: navTools + " - " + totalTools,
    description: "Las 287 herramientas gratuitas de WrightKit: finanzas, salud, texto, conversores, desarrollo, imagen y PDF. Sin registro y todo en tu navegador.",
    url: `${SITE_URL}/es/all-tools`,
    siteName: "WrightKit",
    type: "website",
    locale: "es_ES",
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
  title: (esCommonData.cookie as Record<string, string>)?.title ?? "We Value Your Privacy",
  description: (esCommonData.cookie as Record<string, string>)?.description ?? "We use cookies to improve your experience.",
  necessary: (esCommonData.cookie as Record<string, string>)?.necessary ?? "Necessary",
  analytics: (esCommonData.cookie as Record<string, string>)?.analytics ?? "Analytics",
  marketing: (esCommonData.cookie as Record<string, string>)?.marketing ?? "Marketing",
  acceptAll: (esCommonData.cookie as Record<string, string>)?.acceptAll ?? "Accept All",
  rejectAll: (esCommonData.cookie as Record<string, string>)?.rejectAll ?? "Reject All",
  savePreferences: (esCommonData.cookie as Record<string, string>)?.savePreferences ?? "Save Preferences",
}

export default function AllToolsPage() {
  preloadLocalesSync("es", {
    common: esCommon as Record<string, unknown>,
    "converters": esConverters as Record<string, unknown>,
    "developer-tools": esDeveloperTools as Record<string, unknown>,
    "finance": esFinance as Record<string, unknown>,
    "health": esHealth as Record<string, unknown>,
    "other": esOther as Record<string, unknown>,
    "text-tools": esTextTools as Record<string, unknown>,
    "calculators": esCalculators as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="es" cookieTexts={cookieTexts}>
      <AllToolsContent lang="es" />
    </LayoutShell>
  )
}
