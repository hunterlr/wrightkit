import Link from "next/link"
import LayoutShell from "@/components/LayoutShell"
import type { CookieTexts } from "@/components/LayoutShell"
import { preloadLocalesSync } from "@/lib/i18n"

import { SITE_URL, OGP_IMAGE } from '@/lib/site'
import enCommon from "@/locales/en/common.json"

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

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "404 - Page Not Found",
  robots: { index: false, follow: false },
    openGraph: {
      title: '404 - Page Not Found',
      description: 'The page you are looking for does not exist or has moved.',
      url: SITE_URL + '/',
      siteName: 'WrightKit',
      type: 'website',
      images: [{
        url: OGP_IMAGE,
        width: 1200,
        height: 630,
        alt: 'WrightKit - 404',
      }],
    },
}

export default function NotFound() {
  preloadLocalesSync("en", {
    common: enCommon as Record<string, unknown>,
  })
  return (
    <html lang="en">
      <body>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebSite',
                '@id': `${SITE_URL}/#website`,
                name: 'WrightKit',
                url: SITE_URL + '/',
                inLanguage: 'en',
                publisher: { '@id': `${SITE_URL}/#organization` },
              },
              {
                '@type': 'Organization',
                '@id': `${SITE_URL}/#organization`,
                name: 'WrightKit',
                url: SITE_URL + '/',
                logo: `${SITE_URL}/icon-512.png`,
                sameAs: ['https://twitter.com/wrightkit'],
              },
              {
                '@type': 'WebPage',
                name: '404 - Page Not Found',
                url: SITE_URL + '/',
                inLanguage: 'en',
                isPartOf: { '@id': `${SITE_URL}/#website` },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
                ],
              },
            ],
          }),
        }}
      ></script>
      <LayoutShell lang="en" cookieTexts={cookieTexts}>
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        textAlign: "center",
        padding: "var(--spacing-xl)",
      }}>
        <h1 style={{ fontSize: "4rem", fontWeight: 800, color: "var(--color-primary)", marginBottom: "var(--spacing-md)" }}>404</h1>
        <h2 style={{ marginBottom: "var(--spacing-md)" }}>Page Not Found</h2>
        <p style={{ color: "var(--color-text-secondary)", marginBottom: "var(--spacing-lg)" }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <Link href="/" style={{
          padding: "var(--spacing-sm) var(--spacing-xl)",
          background: "var(--color-primary)",
          color: "#fff",
          borderRadius: "var(--radius-md)",
          fontWeight: 600,
          textDecoration: "none",
        }}>
          Go Home
        </Link>
      </div>
      </LayoutShell>
      </body>
    </html>
  )
}
