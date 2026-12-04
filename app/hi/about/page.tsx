import { AboutContent } from "@/components/page/AboutContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from 'next'

import hiCommon from "@/locales/hi/common.json"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "हमारे बारे में",
  description: "WrightKit मुफ्त ऑनलाइन टूल्स का एक संग्रह है जो पूरी तरह से आपके ब्राउज़र में चलता है। कोई साइनअप नहीं, कोई डेटा अपलोड नहीं, कोई सीमा नहीं।",
  robots: { index: true, follow: true },
  alternates: makeAlternates("hi", "/about"),
  openGraph: {
    title: "हमारे बारे में",
    description: "WrightKit मुफ्त ऑनलाइन टूल्स का एक संग्रह है जो पूरी तरह से आपके ब्राउज़र में चलता है। कोई साइनअप नहीं, कोई डेटा अपलोड नहीं, कोई सीमा नहीं।",
    url: `${SITE_URL}/hi/about`,
    siteName: "WrightKit",
    type: "website",
    locale: "hi_IN",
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

const hiCommonData = hiCommon as Record<string, unknown>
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

export default function AboutPage() {
  preloadLocalesSync("hi", {
    common: hiCommon as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="hi" cookieTexts={cookieTexts}>
      <AboutContent lang="hi" />
    </LayoutShell>
  )
}
