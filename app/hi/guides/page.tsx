import { GuidesHub } from '@/components/page/GuidesHub'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import type { Metadata } from 'next'

import hiCommon from '@/locales/hi/common.json'
import hiConverters from '@/locales/hi/converters/index'
import hiDeveloperTools from '@/locales/hi/developer-tools/index'
import hiFinance from '@/locales/hi/finance/index'
import hiHealth from '@/locales/hi/health/index'
import hiOther from '@/locales/hi/other/index'
import hiTextTools from '@/locales/hi/text-tools/index'
import hiCalculators from '@/locales/hi/calculators/index'

import { SITE_URL, OGP_IMAGE, SITE_NAME } from '@/lib/site';

const lang = 'hi'

import common from '@/locales/hi/common.json'
import guides from '@/locales/hi/guides.json'

export const metadata: Metadata = {
  title: 'टूल गाइड और ट्यूटोरियल',
  description: 'वित्तीय कैलकुलेटर, स्वास्थ्य टूल और डेवलपर उपयोगिताओं के लिए गहन गाइड।',
  robots: { index: true, follow: true },
  alternates: makeAlternates(lang, '/guides'),
  openGraph: {
    title: 'टूल गाइड और ट्यूटोरियल',
    description: 'CAGR, BMI, EMI, ROI, शरीर की चर्बि प्रतिशत और अधिक कवर करने वाले मुफ्त गाइड।',
    url: `${SITE_URL}/hi/guides`,
    siteName: 'WrightKit',
    type: 'website',
    locale: 'hi_IN',
    images: [{
      url: OGP_IMAGE,
      width: 1200,
      height: 630,
      alt: 'WrightKit - गाइड',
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
