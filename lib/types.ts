export { SITE_URL, SITE_NAME, OGP_IMAGE } from './site';

export interface ToolSectionTable {
  head: string[];
  rows: string[][];
}

export interface ToolSection {
  heading: string;
  body?: string;
  table?: ToolSectionTable;
}

export interface ToolMeta {
  title: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  intro: string;
  whatIs: string;
  howToUse: string[];
  faq: { q: string; a: string }[];
  examples?: { input: string; calculation: string; result: string }[];
  formula?: string[];
  quickAnswer?: string;
  seeAlso?: { href: string; label: string }[];
  disclaimer?: string;
  /** Visible answer blocks (H2 + prose and/or a table) for queries whose answer
      used to exist only inside a collapsed FAQ. */
  sections?: ToolSection[];
  keywords: string[];
}

export interface CategoryInfo {
  slug: string;
  title: string;
  description: string;
  tools: { slug: string; title: string }[];
}

export interface CalculatorProps {
  lang: string;
  toolSlug: string;
}
