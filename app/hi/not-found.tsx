import { SITE_URL } from '@/lib/site';
import Link from 'next/link';
import LayoutShell from '@/components/LayoutShell';
import type { CookieTexts } from '@/components/LayoutShell';
import { t } from '@/lib/i18n';
import hiCommon from '@/locales/hi/common.json';

const popularToolSlugs = [
  'emi-calculator',
  'bmi-calculator',
  'body-fat-calculator',
  'cagr-calculator',
  'sip-calculator',
  'gst-calculator',
  'compound-interest-calculator',
  'age-calculator',
  'percentage-calculator',
  'tip-calculator',
];

import type { Metadata } from "next"

import { OGP_IMAGE } from '@/lib/site'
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

export default function EnNotFound() {
  const prefix = '';
  const enData = hiCommon as Record<string, unknown>;
  const commonData = enData.tools as Record<string, string> || {};

  const popularTools = popularToolSlugs
    .map(slug => ({
      slug,
      name: commonData[slug] || slug.replace(/-/g, ' '),
    }))
    .filter(tool => tool.name);

  const cookieTexts: CookieTexts = {
    title: ((enData.cookie as Record<string, string>)?.title) ?? 'We Value Your Privacy',
    description: ((enData.cookie as Record<string, string>)?.description) ?? 'We use cookies to improve your experience.',
    necessary: ((enData.cookie as Record<string, string>)?.necessary) ?? 'Necessary',
    analytics: ((enData.cookie as Record<string, string>)?.analytics) ?? 'Analytics',
    marketing: ((enData.cookie as Record<string, string>)?.marketing) ?? 'Marketing',
    acceptAll: ((enData.cookie as Record<string, string>)?.acceptAll) ?? 'Accept All',
    rejectAll: ((enData.cookie as Record<string, string>)?.rejectAll) ?? 'Reject All',
    savePreferences: ((enData.cookie as Record<string, string>)?.savePreferences) ?? 'Save Preferences',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: '404 - Page Not Found',
            url: SITE_URL + '/',
            inLanguage: 'hi',
            isPartOf: { '@id': SITE_URL + '/#website' },
          }),
        }}
      ></script>
      <LayoutShell lang="hi" cookieTexts={cookieTexts}>
        <div className="container" style={{ textAlign: 'center', padding: 'var(--spacing-3xl) var(--spacing-md)' }}>
          <h1 style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: 'var(--spacing-md)' }}>
            404
          </h1>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 'var(--spacing-md)', color: 'var(--color-text)' }}>
            Page Not Found
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: 500, margin: '0 auto var(--spacing-xl)', lineHeight: 1.6 }}>
            The page you are looking for does not exist or has had its URL changed. Browse our popular tools below or go back to the homepage.
          </p>
          <div style={{ display: 'flex', gap: 'var(--spacing-md)', justifyContent: 'center', marginBottom: 'var(--spacing-2xl)' }}>
            <Link
              href="/"
              style={{
                padding: 'var(--spacing-sm) var(--spacing-lg)',
                background: 'var(--color-primary)',
                color: '#fff',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              &larr; Back to Homepage
            </Link>
          </div>
          <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'left' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 'var(--spacing-lg)' }}>
              {t('hi', 'common', 'tool.popularTools')}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--spacing-sm)' }}>
              {popularTools.map(tool => (
                <Link
                  key={tool.slug}
                  href={prefix + '/' + tool.slug}
                  style={{
                    padding: 'var(--spacing-sm) var(--spacing-md)',
                    background: 'var(--color-card-bg)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                    textDecoration: 'none',
                    color: 'var(--color-text)',
                    fontSize: '0.9rem',
                    transition: 'border-color 0.15s',
                  }}
                >
                  {tool.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </LayoutShell>
    </>
  );
}
