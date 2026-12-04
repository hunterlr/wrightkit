import Link from 'next/link';
import { t, getCommonTools, getCommonCategories } from '@/lib/i18n';
import { categoryToolMap, allCategorySlugs, highTrafficTools } from '@/lib/categoryTools';
import { getToolCardData } from '@/lib/toolCardData';
import SearchBox from '@/components/SearchBox';
import RecentToolsBar from '@/components/RecentToolsBar';

import { SITE_URL, OGP_IMAGE } from '@/lib/site';
const categories = allCategorySlugs.filter(cat => (categoryToolMap[cat] || []).length > 0);

const catIcons: Record<string, string> = {
  finance: '💰', health: '❤️',
  'text-tools': '✏️', 'developer-tools': '💻', converters: '🔄', other: '🧰', calculators: '🧪',
  'hash-tools': '🔒', 'image-tools': '🖼️', 'pdf-tools': '📄', charts: '📊', games: '🎮',
};

// High-priority tools across all categories for better internal linking
const popularToolsByCategory: Record<string, string[]> = {
  finance: ['emi-calculator','gst-calculator','sip-calculator','salary-calculator','compound-interest-calculator','cagr-calculator','fd-rd-calculator','mutual-fund-calculator','mortgage-calculator'],
  health: ['bmi-calculator','calorie-calculator','pregnancy-calculator','body-fat-calculator','ideal-weight-calculator','water-intake-calculator','tdee-macro-calculator','heart-rate-zone-calculator'],
  'text-tools': ['word-counter','case-converter','text-to-slug','reading-time-calculator','text-diff','fancy-text-generator','text-to-speech','social-media-bio-generator'],
  'developer-tools': ['json-formatter','qr-code-generator','password-generator','uuid-generator','jwt-decoder','base64-encode-decode','url-encode-decode','regex-tester'],
  converters: ['unit-converter','temperature-converter','timestamp-converter','number-to-words','roman-numeral-converter','date-converter','kg-to-lbs-converter','cm-to-inches-converter'],
  calculators: ['age-calculator','percentage-change-calculator','scientific-calculator','grade-calculator','date-calculator','average-calculator'],
  'image-tools': ['image-compressor','image-resizer','image-cropper','image-converter','image-watermark'],
  'hash-tools': ['md5-hash-generator','sha256-hash-generator','sha512-hash-generator','sha1-hash-generator'],
  'pdf-tools': ['pdf-compressor','pdf-split-merge','pdf-rotator','pdf-text-extractor'],
  charts: ['pie-chart-maker','bar-graph-generator','line-chart-creator','histogram-generator'],
  games: ['2048-game','tic-tac-toe','snake-game','minesweeper'],
  other: ['countdown-timer','random-generator','stopwatch','pomodoro-timer','meta-tag-generator'],
};

export function HomeContent({ lang }: { lang: string }) {
  const prefix = lang === 'en' ? '' : '/' + lang;
  const commonToolTitles = getCommonTools(lang);
  const commonCategoryTitles = getCommonCategories(lang);
  // The homepage carries two distinct entities. The WebSite node lives in the
  // language layout (with @id .../#website), so the graph here only adds the
  // WebPage and its breadcrumb, both pointing at that shared WebSite by @id.
  const homeGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: t(lang, 'common', 'home.heroTitle'),
        description: t(lang, 'common', 'description'),
        url: `${SITE_URL}${prefix}/`,
        inLanguage: lang,
        isPartOf: { '@id': SITE_URL + '/#website' },
        primaryImageOfPage: { '@id': OGP_IMAGE },
        about: { '@id': SITE_URL + '/#website' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t(lang, 'common', 'nav.home'), item: `${SITE_URL}${prefix}/` },
        ],
      },
    ],
  };
  return (
    <>
      <style>{`
        .home-card { padding: var(--spacing-lg); background: var(--color-card-bg); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); transition: box-shadow 0.2s, transform 0.2s; cursor: pointer; height: 100%; }
        .home-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
        .home-card p { font-size: 0.8rem; color: var(--color-text-secondary); margin: 0 0 var(--spacing-xs); }
        .home-card .cat-label { font-size: 0.75rem; color: var(--color-primary); font-weight: 600; }
        .tool-mini-link { display: inline-block; padding: 4px 10px; margin: 3px; font-size: 0.8rem; background: var(--color-bg-secondary); border: 1px solid var(--color-border); border-radius: var(--radius-sm); text-decoration: none; color: var(--color-text); transition: all 0.15s; }
        .tool-mini-link:hover { background: var(--color-primary-light); border-color: var(--color-primary); color: var(--color-primary); }
      `}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeGraph) }} />
      <section style={{ textAlign: 'center', padding: 'var(--spacing-2xl) var(--spacing-md)', background: 'linear-gradient(135deg, var(--color-primary-light) 0%, transparent 100%)' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--spacing-md)' }}>{t(lang, 'common', 'home.heroTitle')}</h1>
        <p style={{ fontSize: '1.125rem', maxWidth: '640px', margin: '0 auto', color: 'var(--color-text-secondary)' }}>{t(lang, 'common', 'home.heroSubtitle')}</p>
        <div style={{ maxWidth: '480px', margin: 'var(--spacing-lg) auto 0' }}>
          <SearchBox lang={lang} prefix={prefix} toolTitles={commonToolTitles} categoryTitles={commonCategoryTitles} />
        </div>
      </section>

      {/* Recently used tools — return visitors see their history */}
      <RecentToolsBar lang={lang} label={t(lang, 'common', 'home.recentTools')} toolTitles={commonToolTitles} />

      {/* Browse by Category — unified section: each category card shows its top tools */}
      <section className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-xl)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 'var(--spacing-xl)' }}>{t(lang, 'common', 'home.browseCategories')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--spacing-md)' }}>
          {categories.map((cat) => (
            <div key={cat} className="home-card" style={{ cursor: 'default' }}>
              <Link href={prefix + '/' + cat + '/'} style={{ textDecoration: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)' }}>
                  <span style={{ fontSize: '1.75rem' }}>{catIcons[cat]}</span>
                  <h3 style={{ fontSize: '1.125rem', margin: 0, color: 'var(--color-text)' }}>{t(lang, 'common', 'categories.' + cat)}</h3>
                </div>
                <p style={{ margin: '0 0 var(--spacing-sm)' }}>{t(lang, 'common', cat + '.desc')}</p>
              </Link>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {(popularToolsByCategory[cat] || []).slice(0, 4).map((slug) => {
                  const card = getToolCardData(slug);
                  const fallbackTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                  const toolTitle = t(lang, 'common', 'tools.' + slug) || (card ? (card.shortTitleEn || fallbackTitle) : fallbackTitle);
                  return (
                    <Link key={slug} href={prefix + '/' + cat + '/' + slug + '/'} style={{ fontSize: '0.75rem', padding: '2px 8px', background: 'var(--color-bg-tertiary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'var(--color-text-secondary)' }}>
                      {highTrafficTools.has(slug) ? '🔥 ' : ''}{toolTitle}
                    </Link>
                  );
                })}
                <Link href={prefix + '/' + cat + '/'} style={{ fontSize: '0.75rem', padding: '2px 8px', background: 'var(--color-primary-light)', border: '1px solid var(--color-primary)', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'var(--color-primary)', fontWeight: 600 }}>
                  {t(lang, 'common', 'home.viewAll')} →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-2xl)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 'var(--spacing-xl)' }}>{t(lang, 'common', 'home.whyTitle')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--spacing-lg)' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ padding: 'var(--spacing-lg)', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <p style={{ margin: 0, color: 'var(--color-text)', fontSize: '0.95rem' }}>{t(lang, 'common', 'home.why' + i)}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
