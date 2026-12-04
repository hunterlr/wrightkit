import { GuidesHub } from '@/components/page/GuidesHub'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import type { Metadata } from 'next'

import frCommon from '@/locales/fr/common.json'
import frConverters from '@/locales/fr/converters/index'
import frDeveloperTools from '@/locales/fr/developer-tools/index'
import frFinance from '@/locales/fr/finance/index'
import frHealth from '@/locales/fr/health/index'
import frOther from '@/locales/fr/other/index'
import frTextTools from '@/locales/fr/text-tools/index'
import frCalculators from '@/locales/fr/calculators/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';

const lang = 'fr'

import common from '@/locales/fr/common.json'
import guides from '@/locales/fr/guides.json'

export const metadata: Metadata = {
  title: 'Guides et Tutoriiels',
  description: "Guides détaillés pour les calculatrices financières, les outils de santé et les utilitaires pour développeurs.",
  robots: { index: true, follow: true },
  alternates: makeAlternates(lang, '/guides'),
  openGraph: {
    title: 'Guides et Tutoriiels',
    description: "Guides gratuits couvrant le CAGR, l'IMC, l'EMI, le ROI, le pourcentage de graisse corporelle et plus.",
    url: `${SITE_URL}/fr/guides`,
    siteName: 'WrightKit',
    type: 'website',
    locale: 'fr_FR',
    images: [{
      url: OGP_IMAGE,
      width: 1200,
      height: 630,
      alt: 'WrightKit - Guides',
    }],
  },
}

const commonData = common as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (commonData.cookie as Record<string, string>)?.title ?? 'We Value Your Privacy',
  description: (commonData.cookie as Record<string, string>)?.description ?? 'We use cookies to improve your experience.',
  necessary: (commonData.cookie as Record<string, string>)?.necessary ?? 'Necessary',
  analytics: (commonData.cookie as Record<string, string>)?.analytics ?? 'Analytics',
  marketing: (commonData.cookie as Record<string, string>)?.marketing ?? 'Marketing',
  acceptAll: (commonData.cookie as Record<string, string>)?.acceptAll ?? 'Accept All',
  rejectAll: (commonData.cookie as Record<string, string>)?.rejectAll ?? 'Reject All',
  savePreferences: (commonData.cookie as Record<string, string>)?.savePreferences ?? 'Save Preferences',
}

export default function GuidesPage() {
  return (
    <LayoutShell lang={lang} cookieTexts={cookieTexts}>
      <GuidesHub lang={lang} guides={guides.guides} />
    </LayoutShell>
  )
}
