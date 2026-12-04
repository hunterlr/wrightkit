import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
import { makeAlternates } from '@/lib/hreflang';
import type { Metadata } from 'next';
import Script from 'next/script';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import { hasEnabledAds } from '@/lib/ads';

export const metadata: Metadata = {
  title: {
    default: "Free Online Tools, No Signup Needed | WrightKit",
    template: "%s | WrightKit",
  },
  description: "Free online calculators, converters, and tools. No signup, no data upload, 100% private.",
  keywords: ["free online tools", "calculators", "converters", "no signup", "privacy first"],
  metadataBase: new URL(SITE_URL),
  alternates: makeAlternates("en", "/"),
  openGraph: {
    title: "Free Online Tools, No Signup Needed | WrightKit",
    description: "Free online calculators, converters, and tools. No signup, no data upload, 100% private.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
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

export default function EnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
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
                  "description": "Free online tools for finance, health, text utilities, converters, and more. All tools run in your browser — nothing is uploaded.",
                  "sameAs": ["https://twitter.com/wrightkit"],
                },
              ],
            }),
          }}
        />
      </head>
      <body>
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        {children}
      </body>
    </html>
  );
}