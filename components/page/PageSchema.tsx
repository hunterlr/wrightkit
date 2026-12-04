import { SITE_URL } from '@/lib/site';

interface PageSchemaProps {
  lang: string;
  /** Path without the language prefix, e.g. '/about' or '/guides'. */
  path: string;
  name: string;
  description?: string;
  /** Breadcrumb trail, excluding the home entry, which is always added. */
  trail?: Array<{ name: string; path: string }>;
}

/**
 * WebPage plus BreadcrumbList for the pages that are not tools and not the
 * homepage: about, contact, privacy, all-tools, guides and 404.
 *
 * Every one of these declared a canonical URL and an OpenGraph block but
 * described itself to crawlers with nothing more than the site-wide WebSite
 * entity, so the hierarchy of the site was only inferable from the sitemap.
 * The breadcrumb mirrors the visible navigation, which is what a search
 * engine uses to place the page in the tree.
 */
export function PageSchema({ lang, path, name, description, trail = [] }: PageSchemaProps) {
  const prefix = lang === 'en' ? '' : `/${lang}`;
  /* Canonicals on this site end in a slash, so the schema URLs must match
     them exactly; a mismatch is two different URLs for the same page. */
  const withSlash = (u: string) => (u.endsWith('/') ? u : `${u}/`);
  const url = withSlash(`${SITE_URL}${prefix}${path}`);

  const items = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: withSlash(`${SITE_URL}${prefix}/`) },
    ...trail.map((step, i) => ({
      '@type': 'ListItem',
      position: i + 2,
      name: step.name,
      item: withSlash(`${SITE_URL}${prefix}${step.path}`),
    })),
  ];

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name,
        ...(description ? { description } : {}),
        url,
        inLanguage: lang,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: items,
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />;
}