import { PrivacyContent } from "@/components/page/PrivacyContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import deCommon from "@/locales/de/common.json"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "Datenschutzrichtlinie",
  description: "WrightKit Datenschutzrichtlinie - Ihre Daten bleiben auf Ihrem Gerät.",
  robots: { index: true, follow: true },
  alternates: makeAlternates("de", "/privacy"),
  openGraph: {
    title: "Datenschutzrichtlinie",
    description: "WrightKit Datenschutzrichtlinie - Ihre Daten bleiben auf Ihrem Gerät.",
    url: `${SITE_URL}/de/privacy`,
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

export default function PrivacyPage() {
  preloadLocalesSync("de", {
    common: deCommon as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="de" cookieTexts={cookieTexts}>
      <PrivacyContent lang="de" />
    </LayoutShell>
  )
}
