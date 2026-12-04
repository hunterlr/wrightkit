import { AboutContent } from "@/components/page/AboutContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from 'next'

import deCommon from "@/locales/de/common.json"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "Über Uns",
  description: "WrightKit ist eine Sammlung kostenloser Online-Tools, die vollständig in Ihrem Browser laufen. Keine Registrierung, kein Hochladen von Daten, keine Grenzen.",
  robots: { index: true, follow: true },
  alternates: makeAlternates("de", "/about"),
  openGraph: {
    title: "Über Uns",
    description: "WrightKit ist eine Sammlung kostenloser Online-Tools, die vollständig in Ihrem Browser laufen. Keine Registrierung, kein Hochladen von Daten, keine Grenzen.",
    url: `${SITE_URL}/de/about`,
    siteName: "WrightKit",
    type: "website",
    locale: "de_DE",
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

const deCommonData = deCommon as Record<string, unknown>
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

export default function AboutPage() {
  preloadLocalesSync("de", {
    common: deCommon as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="de" cookieTexts={cookieTexts}>
      <AboutContent lang="de" />
    </LayoutShell>
  )
}
