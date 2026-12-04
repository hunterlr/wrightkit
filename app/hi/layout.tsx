import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
import { makeAlternates } from '@/lib/hreflang';
import type { Metadata } from 'next';
import Script from 'next/script';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import { hasEnabledAds } from '@/lib/ads';

export const metadata: Metadata = {
  title: {
    default: "मुफ्त ऑनलाइन उपकरण, बिना किसी शर्त के",
    template: "%s | WrightKit",
  },
  description: "वित्त, स्वास्थ्य, पाठ उपयोगिताएँ, कन्वर्टर्स और अधिक के लिए मुफ्त ऑनलाइन उपकरण। सभी उपकरण आपके ब्राउज़र में चलते हैं -- कुछ भी अपलोड नहीं किया जाता।",
  keywords: ["मुफ्त ऑनलाइन टूल", "कैलकुलेटर", "कन्वर्टर", "बिना साइनअप", "गोपनीयता"],
  metadataBase: new URL(SITE_URL),
  alternates: makeAlternates("hi", "/"),
  openGraph: {
    title: "मुफ्त ऑनलाइन उपकरण, बिना किसी शर्त के",
    description: "वित्त, स्वास्थ्य, पाठ उपयोगिताएँ, कन्वर्टर्स और अधिक के लिए मुफ्त ऑनलाइन उपकरण। सभी उपकरण आपके ब्राउज़र में चलते हैं -- कुछ भी अपलोड नहीं किया जाता।",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "hi_IN",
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
    <html lang="hi" suppressHydrationWarning>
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
                  "description": "वित्त, स्वास्थ्य, पाठ उपयोगिताओं, परिवर्तकों, और अधिक के लिए निःशुल्क ऑनलाइन टूल्स। सभी टूल्स आपके ब्राउज़र में चलते हैं — कुछ भी अपलोड नहीं होता।",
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
