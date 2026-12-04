import { GuidesHub } from '@/components/page/GuidesHub'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import type { Metadata } from 'next'

import deCommon from '@/locales/de/common.json'
import deConverters from '@/locales/de/converters/index'
import deDeveloperTools from '@/locales/de/developer-tools/index'
import deFinance from '@/locales/de/finance/index'
import deHealth from '@/locales/de/health/index'
import deOther from '@/locales/de/other/index'
import deTextTools from '@/locales/de/text-tools/index'
import deCalculators from '@/locales/de/calculators/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';

const lang = 'de'

import common from '@/locales/de/common.json'
import guides from '@/locales/de/guides.json'

export const metadata: Metadata = {
  title: 'Tool-Anleitungen & Tutorials',
  description: 'Ausführliche Anleitungen für Finanzrechner, Gesundheitstools und Entwicklerprogramme.',
  robots: { index: true, follow: true },
  alternates: makeAlternates(lang, '/guides'),
  openGraph: {
    title: 'Tool-Anleitungen & Tutorials',
    description: 'Kostenlose Anleitungen zu CAGR, BMI, EMI, ROI, Körperfettanteil und mehr.',
    url: `${SITE_URL}/de/guides`,
    siteName: 'WrightKit',
    type: 'website',
    locale: 'de_DE',
    images: [{
      url: OGP_IMAGE,
      width: 1200,
      height: 630,
      alt: 'WrightKit - Anleitungen',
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
