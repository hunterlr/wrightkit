import { GuidesDetail, getGuideSlugs } from '@/components/page/GuidesDetail'
import LayoutShell from '@/components/LayoutShell'
import type { CookieTexts } from '@/components/LayoutShell'
import { preloadLocalesSync } from '@/lib/i18n'
import { makeAlternates } from '@/lib/hreflang'
import { SITE_URL, OGP_IMAGE } from '@/lib/site'
import type { Metadata } from 'next'

import common from '@/locales/es/common.json'

const lang = 'es'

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

// Load guide data from JSON
import guideContent from '@/locales/es/guide-content.json'

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const path = '/guides/' + params.slug
  const guide = guideContent[params.slug as keyof typeof guideContent]
  return {
    title: guide?.title || 'Guía de Herramientas | WrightKit',
    description: guide?.description || guide?.body?.[0]?.content || 'Guía detallada para herramientas de WrightKit.',
    alternates: makeAlternates(lang, path),
  openGraph: {
    title: guide?.title,
    description: guide?.description,
    url: `${SITE_URL}/es${path}/`,
    siteName: 'WrightKit',
    type: 'article',
    locale: 'es_ES',
    images: [{ url: OGP_IMAGE, width: 1200, height: 630, alt: guide?.title || 'WrightKit' }],
  },
  }
}

export function generateStaticParams() {
  const slugs = getGuideSlugs()
  return slugs.map(function(slug) { return { slug: slug } })
}

export default function GuideDetailPage({ params }: { params: { slug: string } }) {
  const guide = guideContent[params.slug as keyof typeof guideContent]
  const guideData = guide ? { title: guide.title, description: guide.description, body: guide.body, relatedTools: [] } : null

  return (
    <LayoutShell lang={lang} cookieTexts={cookieTexts}>
      <GuidesDetail lang={lang} slug={params.slug} guideData={guideData} />
    </LayoutShell>
  )
}
