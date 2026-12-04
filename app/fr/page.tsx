import { HomeContent } from '@/components/page/HomeContent'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import type { Metadata } from 'next'

import frCommon from '@/locales/fr/common.json'
import frConverters from '@/locales/fr/converters/index'
import frDeveloperTools from '@/locales/fr/developer-tools/index'
import frCalculators from '@/locales/fr/calculators/index'
import frFinance from '@/locales/fr/finance/index'
import frHealth from '@/locales/fr/health/index'
import frOther from '@/locales/fr/other/index'
import frTextTools from '@/locales/fr/text-tools/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';
export const metadata: Metadata = {
  title: 'Outils en ligne gratuits, sans engagement',
  description: "Outils en ligne gratuits pour la finance, la santé, le texte, les convertisseurs et plus encore. Tout fonctionne dans votre navigateur, rien n'est envoyé.",
  robots: { index: true, follow: true },
  alternates: makeAlternates('fr', '/'),
  openGraph: {
    title: 'Outils en ligne gratuits, sans engagement',
    description: "Outils en ligne gratuits pour la finance, la santé, le texte, les convertisseurs et plus encore. Tout fonctionne dans votre navigateur, rien n'est envoyé.",
    url: `${SITE_URL}/fr/`,
    siteName: 'WrightKit',
    type: 'website',
    locale: 'fr_FR',
    images: [
      {
        url: OGP_IMAGE,
        width: 1200,
        height: 630,
        alt: 'WrightKit - Free Online Tools',
      },
    ],
  },
}

const frCommonData = frCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (frCommonData.cookie as Record<string, string>)?.title ?? 'We Value Your Privacy',
  description: (frCommonData.cookie as Record<string, string>)?.description ?? 'We use cookies to improve your experience.',
  necessary: (frCommonData.cookie as Record<string, string>)?.necessary ?? 'Necessary',
  analytics: (frCommonData.cookie as Record<string, string>)?.analytics ?? 'Analytics',
  marketing: (frCommonData.cookie as Record<string, string>)?.marketing ?? 'Marketing',
  acceptAll: (frCommonData.cookie as Record<string, string>)?.acceptAll ?? 'Accept All',
  rejectAll: (frCommonData.cookie as Record<string, string>)?.rejectAll ?? 'Reject All',
  savePreferences: (frCommonData.cookie as Record<string, string>)?.savePreferences ?? 'Save Preferences',
}

export default function HomePage() {
  preloadLocalesSync('fr', {
    common: frCommon as Record<string, unknown>,
    'converters': frConverters as Record<string, unknown>,
    'developer-tools': frDeveloperTools as Record<string, unknown>,
    'finance': frFinance as Record<string, unknown>,
    'health': frHealth as Record<string, unknown>,
    'other': frOther as Record<string, unknown>,
    'text-tools': frTextTools as Record<string, unknown>,
    'calculators': frCalculators as Record<string, unknown>,
  })
  return (
    <LayoutShell lang='fr' cookieTexts={cookieTexts}>
      <HomeContent lang='fr' />
    </LayoutShell>
  )
}
