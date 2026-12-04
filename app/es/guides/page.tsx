import { GuidesHub } from '@/components/page/GuidesHub'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import type { Metadata } from 'next'

import enCommon from '@/locales/en/common.json'
import enConverters from '@/locales/en/converters/index'
import enDeveloperTools from '@/locales/en/developer-tools/index'
import enFinance from '@/locales/en/finance/index'
import enHealth from '@/locales/en/health/index'
import enOther from '@/locales/en/other/index'
import enTextTools from '@/locales/en/text-tools/index'
import enCalculators from '@/locales/en/calculators/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';

const lang = 'es'

// Import locale data
import common from '@/locales/es/common.json'
import guides from '@/locales/es/guides.json'

export const metadata: Metadata = {
  title: 'Guías y Tutoriales',
  description: 'Guías detalladas para calculadoras financieras, herramientas de salud y utilidades para desarrolladores.',
  robots: { index: true, follow: true },
  alternates: makeAlternates(lang, '/guides'),
  openGraph: {
    title: 'Guías y Tutoriales',
    description: 'Guías gratuitas sobre CAGR, BMI, EMI, ROI, porcentaje de grasa corporal y más.',
    url: `${SITE_URL}/es/guides`,
    siteName: 'WrightKit',
    type: 'website',
    locale: 'es_ES',
    images: [{
      url: OGP_IMAGE,
      width: 1200,
      height: 630,
      alt: 'WrightKit - Guías',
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
