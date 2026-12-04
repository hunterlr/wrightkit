import Script from "next/script";
import GoogleAnalytics from '@/components/GoogleAnalytics';
import { hasEnabledAds } from '@/lib/ads';
import type { Metadata } from "next"

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: {
    default: "WrightKit - 全部免费在线工具，无需注册",
    template: "%s | WrightKit",
  },
  description: "免费在线计算器和转换工具。所有工具在浏览器中运行，无需注册，数据不上传，完全私密。",
  keywords: ["免费在线工具", "计算器", "单位转换", "开发工具", "无需注册", "隐私优先"],
  authors: [{ name: "WrightKit" }],
  creator: "WrightKit",
  publisher: "WrightKit",
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: `${SITE_URL}/zh`,
    siteName: "WrightKit",
    title: "WrightKit - 全部免费在线工具，无需注册",
    description: "免费在线计算器和转换工具。所有工具在浏览器中运行，无需注册，数据不上传，完全私密。",
    images: [{ url: OGP_IMAGE, width: 1200, height: 630, alt: "WrightKit - 免费在线工具" }],
  },
}

export default function ZhLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t);if(location.hash&&location.hash.toLowerCase().indexOf('#embed')===0){document.documentElement.setAttribute('data-embed','1')}}catch(e){document.documentElement.setAttribute('data-theme','light')}})();` }} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preload" href="/og-image.png" as="image" imageSizes="1200px" />
        <meta name="theme-color" content="#6366f1" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#1e1b4b" media="(prefers-color-scheme: dark)" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@wrightkit" />
        <meta name="twitter:image" content={OGP_IMAGE} />
        <meta name="twitter:image:alt" content="WrightKit - 免费在线工具" />
        <meta name="twitter:creator" content="@wrightkit" />
        <meta property="og:locale:alternate" content="en_US" />
        <meta property="article:publisher" content="https://twitter.com/wrightkit" />
        <meta name="format-detection" content="telephone=no" />
        <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="anonymous" />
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
                  "description": "免费在线工具集合：金融计算、健康评估、文字工具、转换工具等。所有工具都在你的浏览器中运行，数据不会上传到服务器。",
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
  )
}
