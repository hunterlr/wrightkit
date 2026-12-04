import { ContactContent } from "@/components/page/ContactContent"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"
import { makeAlternates } from "@/lib/hreflang"
import type { Metadata } from "next"

import frCommon from "@/locales/fr/common.json"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: "Contactez-Nous",
  description: "Entrez en contact avec l'équipe WrightKit. Vous avez une question, une suggestion ou avez trouvé un bug? Nous serions ravis de vous entendre.",
  robots: { index: true, follow: true },
  alternates: makeAlternates("fr", "/contact"),
  openGraph: {
    title: "Contactez-Nous",
    description: "Entrez en contact avec l'équipe WrightKit. Vous avez une question, une suggestion ou avez trouvé un bug?",
    url: `${SITE_URL}/fr/contact`,
    siteName: "WrightKit",
    type: "website",
    locale: "fr_FR",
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

const frCommonData = frCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (frCommonData.cookie as Record<string, string>)?.title ?? "We Value Your Privacy",
  description: (frCommonData.cookie as Record<string, string>)?.description ?? "We use cookies to improve your experience.",
  necessary: (frCommonData.cookie as Record<string, string>)?.necessary ?? "Necessary",
  analytics: (frCommonData.cookie as Record<string, string>)?.analytics ?? "Analytics",
  marketing: (frCommonData.cookie as Record<string, string>)?.marketing ?? "Marketing",
  acceptAll: (frCommonData.cookie as Record<string, string>)?.acceptAll ?? "Accept All",
  rejectAll: (frCommonData.cookie as Record<string, string>)?.rejectAll ?? "Reject All",
  savePreferences: (frCommonData.cookie as Record<string, string>)?.savePreferences ?? "Save Preferences",
}

export default function ContactPage() {
  preloadLocalesSync("fr", {
    common: frCommon as Record<string, unknown>,
  })
  return (
    <LayoutShell lang="fr" cookieTexts={cookieTexts}>
      <ContactContent lang="fr" />
    </LayoutShell>
  )
}
