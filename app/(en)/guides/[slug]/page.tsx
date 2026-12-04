import { GuidesDetail, getGuideSlugs } from '@/components/page/GuidesDetail'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { SITE_URL, OGP_IMAGE } from '@/lib/site'
import type { Metadata } from 'next'

import enCommon from '@/locales/en/common.json'
import enConverters from '@/locales/en/converters/index'
import enDeveloperTools from '@/locales/en/developer-tools/index'
import enFinance from '@/locales/en/finance/index'
import enHealth from '@/locales/en/health/index'
import enOther from '@/locales/en/other/index'
import enTextTools from '@/locales/en/text-tools/index'
import enCalculators from '@/locales/en/calculators/index'

const enCommonData = enCommon as Record<string, unknown>
const cookieTexts: CookieTexts = {
  title: (enCommonData.cookie as Record<string, string>)?.title ?? 'We Value Your Privacy',
  description: (enCommonData.cookie as Record<string, string>)?.description ?? 'We use cookies to improve your experience.',
  necessary: (enCommonData.cookie as Record<string, string>)?.necessary ?? 'Necessary',
  analytics: (enCommonData.cookie as Record<string, string>)?.analytics ?? 'Analytics',
  marketing: (enCommonData.cookie as Record<string, string>)?.marketing ?? 'Marketing',
  acceptAll: (enCommonData.cookie as Record<string, string>)?.acceptAll ?? 'Accept All',
  rejectAll: (enCommonData.cookie as Record<string, string>)?.rejectAll ?? 'Reject All',
  savePreferences: (enCommonData.cookie as Record<string, string>)?.savePreferences ?? 'Save Preferences',
}

const localeModules = { common: enCommon, converters: enConverters, 'developer-tools': enDeveloperTools, finance: enFinance, health: enHealth, other: enOther, 'text-tools': enTextTools, calculators: enCalculators }
preloadLocalesSync('en', localeModules)

import enGuideContent from '@/locales/en/guide-content.json'

const relatedTools: Record<string, Array<{ slug: string; category: string; label: string }>> = {
  'how-to-calculate-cagr': [
    { slug: 'cagr-calculator', category: 'finance', label: 'CAGR Calculator' },
    { slug: 'roi-calculator', category: 'finance', label: 'ROI Calculator' },
    { slug: 'compound-interest-calculator', category: 'finance', label: 'Compound Interest' },
    { slug: 'sip-calculator', category: 'finance', label: 'SIP Calculator' },
  ],
  'understanding-bmi': [
    { slug: 'bmi-calculator', category: 'health', label: 'BMI Calculator' },
    { slug: 'body-fat-calculator', category: 'health', label: 'Body Fat Calculator' },
    { slug: 'calorie-calculator', category: 'health', label: 'Calorie Calculator' },
    { slug: 'ideal-weight-calculator', category: 'health', label: 'Ideal Weight' },
  ],
  'emi-calculator-guide': [
    { slug: 'emi-calculator', category: 'finance', label: 'EMI Calculator' },
    { slug: 'home-loan-emi-calculator', category: 'finance', label: 'Home Loan EMI' },
    { slug: 'car-loan-calculator', category: 'finance', label: 'Car Loan Calculator' },
    { slug: 'loan-amortization-calculator', category: 'finance', label: 'Amortization Schedule' },
  ],
  'body-fat-percentage-guide': [
    { slug: 'body-fat-calculator', category: 'health', label: 'Body Fat Calculator' },
    { slug: 'bmi-calculator', category: 'health', label: 'BMI Calculator' },
    { slug: 'calorie-calculator', category: 'health', label: 'Calorie Calculator' },
    { slug: 'bmr-calculator', category: 'health', label: 'BMR Calculator' },
  ],
  'sip-vs-lumpsum': [
    { slug: 'sip-calculator', category: 'finance', label: 'SIP Calculator' },
    { slug: 'lumpsum-calculator', category: 'finance', label: 'Lumpsum Calculator' },
    { slug: 'mutual-fund-calculator', category: 'finance', label: 'Mutual Fund' },
    { slug: 'cagr-calculator', category: 'finance', label: 'CAGR Calculator' },
  ],
  'how-to-calculate-roi': [
    { slug: 'roi-calculator', category: 'finance', label: 'ROI Calculator' },
    { slug: 'cagr-calculator', category: 'finance', label: 'CAGR Calculator' },
    { slug: 'percentage-calculator', category: 'finance', label: 'Percentage Calculator' },
    { slug: 'compound-interest-calculator', category: 'finance', label: 'Compound Interest' },
  ],
  'mortgage-payment-breakdown': [
    { slug: 'mortgage-calculator', category: 'finance', label: 'Mortgage Calculator' },
    { slug: 'loan-amortization-calculator', category: 'finance', label: 'Amortization Schedule' },
    { slug: 'emi-calculator', category: 'finance', label: 'EMI Calculator' },
    { slug: 'home-loan-emi-calculator', category: 'finance', label: 'Home Loan EMI' },
  ],
  'json-formatting-guide': [
    { slug: 'json-formatter', category: 'developer-tools', label: 'JSON Formatter' },
    { slug: 'json-validator', category: 'developer-tools', label: 'JSON Validator' },
    { slug: 'json-to-csv', category: 'developer-tools', label: 'JSON to CSV' },
    { slug: 'json-to-typescript', category: 'developer-tools', label: 'JSON to TypeScript' },
  ],
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const path = '/guides/' + params.slug
  const guide = enGuideContent[params.slug as keyof typeof enGuideContent]
  return {
    title: guide?.title || 'Tool Guide | WrightKit',
    description: guide?.description || guide?.body?.[0]?.content || 'In-depth guide for WrightKit tools.',
    alternates: makeAlternates('en', path),
  openGraph: {
    title: guide?.title,
    description: guide?.description,
    url: `${SITE_URL}${path}/`,
    siteName: 'WrightKit',
    type: 'article',
    locale: 'en_US',
    images: [{ url: OGP_IMAGE, width: 1200, height: 630, alt: guide?.title || 'WrightKit' }],
  },
  }
}

export function generateStaticParams() {
  const slugs = getGuideSlugs()
  return slugs.map(function(slug) { return { slug: slug } })
}

export default function GuideDetailPage({ params }: { params: { slug: string } }) {
  const guide = enGuideContent[params.slug as keyof typeof enGuideContent]
  const guideData = guide ? { title: guide.title, description: guide.description, body: guide.body, relatedTools: relatedTools[params.slug] || [] } : null

  return (
    <LayoutShell lang="en" cookieTexts={cookieTexts}>
      <GuidesDetail lang="en" slug={params.slug} guideData={guideData} />
    </LayoutShell>
  )
}
