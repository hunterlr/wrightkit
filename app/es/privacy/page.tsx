import { PrivacyContent } from "@/components/page/PrivacyContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import esCommon from "@/locales/es/common.json"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: "WrightKit política de privacidad - tus datos permanecen en tu dispositivo.",
  robots: { index: true, follow: true },
  alternates: makeAlternates("es", "/privacy"),
  openGraph: {
    title: "Política de Privacidad",
    description: "WrightKit política de privacidad - tus datos permanecen en tu dispositivo.",
    url: `${SITE_URL}/es/privacy`,
    siteName: "WrightKit",
    type: "website",
    locale: "es_ES",
    images: [
      {
        url: OGP_IMAGE,
        width: 1200,
        height: 630,
        alt: "WrightKit - Free Online Tools",
      },
    ],
  },
}

const esCommonData = esCommon as Record<string, unknown>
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

export default function PrivacyPage() {
  preloadLocalesSync("es", {
    common: esCommon as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="es" cookieTexts={cookieTexts}>
      <PrivacyContent lang="es" />
    </LayoutShell>
  )
}
