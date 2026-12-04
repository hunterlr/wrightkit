import { _ } from '@/lib/i18n';
import Link from 'next/link'
import { t } from '@/lib/i18n'
import { PageSchema } from './PageSchema'

export function PrivacyContent({ lang }: { lang: string }) {
  const prefix = lang === 'en' ? '' : `/${lang}`
  return (
    <>
      <PageSchema lang={lang} path="/privacy" name={t(lang, 'common', 'pages.privacy.title')} />
    <div className="container" style={{ paddingTop: 'var(--spacing-2xl)', paddingBottom: 'var(--spacing-2xl)', maxWidth: '800px' }}>
      <nav style={{ fontSize: '0.875rem', marginBottom: 'var(--spacing-lg)', color: 'var(--color-text-muted)' }}>
        <Link href={`${prefix}/`} style={{ color: 'var(--color-text-muted)' }}>{t(lang, 'common', 'nav.home')}</Link>
        <span style={{ margin: '0 var(--spacing-xs)' }}>/</span>
        <span>{t(lang, 'common', 'pages.privacy.title')}</span>
      </nav>
      <h1>{t(lang, 'common', 'pages.privacy.title')}</h1>
      <p style={{ fontSize: '1.05rem', lineHeight: '1.7' }}>{t(lang, 'common', 'pages.privacy.content')}</p>
      <h2 style={{ marginTop: 'var(--spacing-xl)', marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'Your Data, Your Device')}</h2>
      <p style={{ fontSize: '1.05rem', lineHeight: '1.7' }}>{_(lang, 'Every tool runs entirely in your browser. Nothing you enter is uploaded or shared with third parties.')}</p>
    </div>
    </>
  );
}
