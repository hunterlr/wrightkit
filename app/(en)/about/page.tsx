import { AboutContent } from "@/components/page/AboutContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from 'next'

import enCommon from "@/locales/en/common.json"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "About Us",
  description: "WrightKit is a collection of free online tools that run entirely in your browser. No signup, no data upload, no limits.",
  robots: { index: true, follow: true },
  alternates: makeAlternates("en", "/about"),
  openGraph: {
    title: "About Us",
    description: "WrightKit is a collection of free online tools that run entirely in your browser. No signup, no data upload, no limits.",
    url: `${SITE_URL}/about`,
    siteName: "WrightKit",
    type: "website",
    locale: "en_US",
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

export default function AboutPage() {
  preloadLocalesSync("en", {
    common: enCommon as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="en" cookieTexts={cookieTexts}>
      <AboutContent lang="en" />
    </LayoutShell>
  )
}
