import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
import { makeAlternates } from '@/lib/hreflang';
import type { Metadata } from 'next';
import Script from 'next/script';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import { hasEnabledAds } from '@/lib/ads';

export const metadata: Metadata = {
  title: {
    default: "Kostenlose Online-Tools, ohne Verpflichtungen",
    template: "%s | WrightKit",
  },
  description: "Kostenlose Online-Tools für Finanzen, Gesundheit, Textdienstprogramme, Konverter und mehr. Alle Tools laufen in Ihrem Browser -- es wird nichts hochgeladen.",
  keywords: ["kostenlose tools", "rechner", "konverter", "ohne anmeldung", "datenschutz"],
  metadataBase: new URL(SITE_URL),
  alternates: makeAlternates("de", "/"),
  openGraph: {
    title: "Kostenlose Online-Tools, ohne Verpflichtungen",
    description: "Kostenlose Online-Tools für Finanzen, Gesundheit, Textdienstprogramme, Konverter und mehr. Alle Tools laufen in Ihrem Browser -- es wird nichts hochgeladen.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "de_DE",
    images: [{ url: OGP_IMAGE, width: 1200, height: 630, alt: "WrightKit - Free Online Tools" }],
  },
  // title/description intentionally omitted: Next.js fills them from the
  // page's own openGraph, so every page gets a page-specific card.
  twitter: {
    card: "summary_large_image",
    site: "@wrightkit",
    creator: "@wrightkit",
    images: [OGP_IMAGE],
  },
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t);if(location.hash&&location.hash.toLowerCase().indexOf('#embed')===0){document.documentElement.setAttribute('data-embed','1')}}catch(e){document.documentElement.setAttribute('data-theme','light')}})();` }} />
        {hasEnabledAds && (
          <>
            <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
            <Script
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_ID}`}
              strategy="afterInteractive"
              crossOrigin="anonymous"
            />
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ 
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  "name": SITE_NAME,
                  "url": `${SITE_URL}/`,
                  "publisher": { "@id": `${SITE_URL}/#organization` },
                },
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}/#organization`,
                  "name": SITE_NAME,
                  "url": `${SITE_URL}/`,
                  "logo": `${SITE_URL}/icon-512.png`,
                  "description": "Kostenlose Online-Tools für Finanzen, Gesundheit, Textversorger, Konverter und mehr. Alle Tools laufen in Ihrem Browser — nichts wird hochgeladen.",
                  "sameAs": ["https://twitter.com/wrightkit"],
                },
              ],
            }),
          }}
        />
      </head>
      <body>{children}
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
      </body>
    </html>
  );
}
