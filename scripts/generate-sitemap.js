/**
 * Sitemap Generator for WrightKit
 * Auto-discovers tools from locale JSON files.
 * Supports 6 languages: en, es, hi, fr, de, zh
 * 
 * Generates multiple sitemaps organized by priority:
 * - sitemap-core.xml: static pages (home, about, contact, privacy, all-tools, guides)
 * - sitemap-categories.xml: category pages (finance, health, etc.)
 * - sitemap-tools-en.xml: English tool pages (highest priority for indexing)
 * - sitemap-tools-zh.xml: Chinese tool pages
 * - sitemap-tools-other.xml: other language tool pages (es, hi, fr, de)
 * - sitemap-index.xml: sitemap index file referencing all above
 */
const fs = require("fs");
const path = require("path");

// Read SITE_URL from lib/site.ts (single source of truth)
const siteTs = fs.readFileSync(path.join(__dirname, "..", "lib", "site.ts"), "utf-8");
const match = siteTs.match(/export const SITE_URL = ['"](.+?)['"]/);
const SITE_URL = match ? match[1] : "https://wrightkit.com";

const SITEMAP_DIR = path.join(__dirname, "..", "out");
const LAST_MOD = new Date().toISOString().split("T")[0];

// Git does not preserve mtimes, but on the machine that edits and deploys the
// site they still tell us when a page's content last changed. Falling back to
// the build date keeps the sitemap valid when a file is missing.
function lastModOf(file) {
  try {
    return fs.statSync(file).mtime.toISOString().split("T")[0];
  } catch {
    return LAST_MOD;
  }
}
const LOCALE_DIR = path.join(__dirname, "..", "locales");

const ALL_LOCALES = ["en", "es", "hi", "fr", "de", "zh"];
const PRIMARY_LOCALES = ["en", "zh"];
const OTHER_LOCALES = ["es", "hi", "fr", "de"];

const staticPages = ["", "/about", "/contact", "/privacy", "/all-tools", "/guides"];

const guideSlugs = [
  "how-to-calculate-cagr",
  "understanding-bmi",
  "emi-calculator-guide",
  "body-fat-percentage-guide",
  "sip-vs-lumpsum",
  "how-to-calculate-roi",
  "mortgage-payment-breakdown",
  "json-formatting-guide"
];

const categories = ["finance", "health", "text-tools", "developer-tools", "converters", "calculators", "hash-tools", "image-tools", "pdf-tools", "charts", "games", "other"];

const highTrafficTools = new Set([
  "body-fat-calculator", "emi-calculator", "cagr-calculator",
  "period-ovulation-calculator", "home-loan-emi-calculator",
  "mutual-fund-calculator", "roi-calculator", "sip-calculator",
  "salary-calculator", "bmi-calculator", "compound-interest-calculator",
  "mortgage-calculator", "age-calculator", "unit-converter",
  "json-formatter", "qr-code-generator", "gst-calculator",
  "tip-calculator", "word-counter", "color-code-converter",
  "percentage-calculator", "loan-amortization-calculator",
  "fd-rd-calculator", "income-tax-calculator"
]);

/**
 * Load valid tool slugs per category from lib/categoryTools.ts (the source of
 * truth for which tools actually generate pages via generateStaticParams).
 * Tools with locale JSON but no matching category→tool entry produce 404s.
 */
function loadValidToolMap() {
  const tsPath = path.join(__dirname, "..", "lib", "categoryTools.ts");
  const tsContent = fs.readFileSync(tsPath, "utf-8");
  const map = {};
  // Match the categoryToolMap entries: 'category': SomeSlugs,
  const entryRe = /'([a-z0-9-]+)':\s*([A-Za-z_][A-Za-z0-9_]*)Slugs/g;
  let entry;
  while ((entry = entryRe.exec(tsContent)) !== null) {
    const cat = entry[1];
    const varName = entry[2] + "Slugs";
    // Find the const definition: const varName = ['slug', ...];
    const varRe = new RegExp("const\\s+" + varName.replace(/[$\\^.*+?()[\]{}|]/g, "\\$&") + "\\s*=\\s*\\[([^\\]]*)\\]");
    const varMatch = tsContent.match(varRe);
    if (varMatch) {
      const slugs = new Set();
      const slugRe = /'([a-z0-9][a-z0-9-]*)'/g;
      let m;
      while ((m = slugRe.exec(varMatch[1])) !== null) {
        slugs.add(m[1]);
      }
      map[cat] = slugs;
    }
  }
  return map;
}

function discoverTools() {
  const tools = {};
  for (const cat of categories) {
    tools[cat] = [];
  }
  
  const validToolMap = loadValidToolMap();
  
  const enDir = path.join(LOCALE_DIR, "en");
  if (!fs.existsSync(enDir)) {
    console.error("[sitemap] ERROR: locales/en directory not found");
    return tools;
  }
  
  for (const cat of categories) {
    const catDir = path.join(enDir, cat);
    if (!fs.existsSync(catDir)) continue;
    const validSlugs = validToolMap[cat];
    const files = fs.readdirSync(catDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const slug = file.replace('.json', '');
      // Only include tools that have a corresponding page component for this
      // category (registered in categoryToolMap). Prevents 404s in the sitemap.
      if (validSlugs && validSlugs.has(slug)) {
        tools[cat].push(slug);
      } else {
        console.log(`[sitemap] SKIPPED ${slug} (no page component for ${cat}/${slug})`);
      }
    }
  }
  
  return tools;
}

function makeAlternates(urlPath) {
  const alternates = {};
  for (const locale of ALL_LOCALES) {
    const prefix = locale === "en" ? "" : `/${locale}`;
    let href = `${SITE_URL}${prefix}${urlPath}`;
    // Ensure trailing slash for alternates (except root)
    if (href !== SITE_URL && !href.endsWith('/')) {
      href += '/';
    }
    alternates[locale] = href;
  }
  return alternates;
}

function urlXml(url) {
  // Every page on the site is served with a trailing slash, including the
  // homepage, so the <loc> values must carry it too. urlXml only ever sees
  // page URLs; the sitemap index writes its own <loc> entries per file.
  let loc = url.loc;
  if (!loc.endsWith('/')) {
    loc += '/';
  }
  let xml = `  <url>
    <loc>${loc}</loc>
    <lastmod>${url.lastmod || LAST_MOD}</lastmod>
    <changefreq>${url.changefreq || "weekly"}</changefreq>
    <priority>${url.priority}</priority>`;
  if (url.alternates) {
    for (const [lang, href] of Object.entries(url.alternates)) {
      xml += `
    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`;
    }
  }
  xml += `
  </url>`;
  return xml;
}

function sitemapXml(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(urlXml).join("\n")}
</urlset>`;
}

function sitemapIndexXml(sitemaps) {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;
  for (const sitemap of sitemaps) {
    xml += `  <sitemap>
    <loc>${sitemap.loc}</loc>
    <lastmod>${sitemap.lastmod || LAST_MOD}</lastmod>
  </sitemap>
`;
  }
  xml += `</sitemapindex>`;
  return xml;
}

function main() {
  const tools = discoverTools();
  
  if (!fs.existsSync(SITEMAP_DIR)) {
    fs.mkdirSync(SITEMAP_DIR, { recursive: true });
  }

  // 1. Core pages sitemap (highest priority)
  const coreUrls = [];
  for (const locale of ALL_LOCALES) {
    const prefix = locale === "en" ? "" : `/${locale}`;
    for (const page of staticPages) {
      const p = page === "" ? "" : page;
      coreUrls.push({
        loc: `${SITE_URL}${prefix}${p}`,
        priority: page === "" ? 1.0 : page === "/all-tools" ? 0.8 : 0.5,
        lastmod: LAST_MOD,
        alternates: makeAlternates(p || "/")
      });
    }
    // Guide pages
    for (const slug of guideSlugs) {
      coreUrls.push({
        loc: `${SITE_URL}${prefix}/guides/${slug}`,
        priority: 0.7,
        lastmod: lastModOf(path.join(LOCALE_DIR, locale, "guide-content.json")),
        alternates: makeAlternates(`/guides/${slug}`)
      });
    }
  }

  // English-only comparison/data pages; no alternates because the other
  // locales never generate them.
  const dataPagesPath = path.join(LOCALE_DIR, "en", "data-pages.json");
  if (fs.existsSync(dataPagesPath)) {
    const dataPages = JSON.parse(fs.readFileSync(dataPagesPath, "utf-8"));
    coreUrls.push({ loc: `${SITE_URL}/data/`, priority: 0.6, lastmod: lastModOf(dataPagesPath) });
    for (const slug of Object.keys(dataPages)) {
      coreUrls.push({ loc: `${SITE_URL}/data/${slug}/`, priority: 0.6, lastmod: lastModOf(dataPagesPath) });
    }
  }

  fs.writeFileSync(path.join(SITEMAP_DIR, "sitemap-core.xml"), sitemapXml(coreUrls), "utf-8");
  console.log(`[sitemap] Generated sitemap-core.xml (${coreUrls.length} URLs)`);

  // 2. Categories sitemap
  const categoryUrls = [];
  for (const locale of ALL_LOCALES) {
    const prefix = locale === "en" ? "" : `/${locale}`;
    for (const cat of categories) {
      categoryUrls.push({
        loc: `${SITE_URL}${prefix}/${cat}`,
        priority: 0.7,
        lastmod: lastModOf(path.join(LOCALE_DIR, locale, cat, "index.ts")),
        alternates: makeAlternates(`/${cat}`)
      });
    }
  }
  fs.writeFileSync(path.join(SITEMAP_DIR, "sitemap-categories.xml"), sitemapXml(categoryUrls), "utf-8");
  console.log(`[sitemap] Generated sitemap-categories.xml (${categoryUrls.length} URLs)`);

  // 3. English tools sitemap (primary - highest priority)
  const enToolUrls = [];
  for (const cat of categories) {
    for (const tool of (tools[cat] || [])) {
      const isHigh = highTrafficTools.has(tool);
      enToolUrls.push({
        loc: `${SITE_URL}/${cat}/${tool}`,
        priority: isHigh ? 0.9 : 0.6,
        lastmod: lastModOf(path.join(LOCALE_DIR, "en", cat, tool + ".json")),
        alternates: makeAlternates(`/${cat}/${tool}`)
      });
    }
  }
  fs.writeFileSync(path.join(SITEMAP_DIR, "sitemap-tools-en.xml"), sitemapXml(enToolUrls), "utf-8");
  console.log(`[sitemap] Generated sitemap-tools-en.xml (${enToolUrls.length} URLs)`);

  // 4. Chinese tools sitemap
  const zhToolUrls = [];
  for (const cat of categories) {
    for (const tool of (tools[cat] || [])) {
      const isHigh = highTrafficTools.has(tool);
      zhToolUrls.push({
        loc: `${SITE_URL}/zh/${cat}/${tool}`,
        priority: isHigh ? 0.8 : 0.5,
        lastmod: lastModOf(path.join(LOCALE_DIR, "zh", cat, tool + ".json")),
        alternates: makeAlternates(`/${cat}/${tool}`)
      });
    }
  }
  fs.writeFileSync(path.join(SITEMAP_DIR, "sitemap-tools-zh.xml"), sitemapXml(zhToolUrls), "utf-8");
  console.log(`[sitemap] Generated sitemap-tools-zh.xml (${zhToolUrls.length} URLs)`);

  // 5. Other languages tools sitemap (es, hi, fr, de)
  const otherToolUrls = [];
  for (const locale of OTHER_LOCALES) {
    for (const cat of categories) {
      for (const tool of (tools[cat] || [])) {
        const isHigh = highTrafficTools.has(tool);
        otherToolUrls.push({
          loc: `${SITE_URL}/${locale}/${cat}/${tool}`,
          priority: isHigh ? 0.7 : 0.4,
          lastmod: lastModOf(path.join(LOCALE_DIR, locale, cat, tool + ".json")),
          alternates: makeAlternates(`/${cat}/${tool}`)
        });
      }
    }
  }
  fs.writeFileSync(path.join(SITEMAP_DIR, "sitemap-tools-other.xml"), sitemapXml(otherToolUrls), "utf-8");
  console.log(`[sitemap] Generated sitemap-tools-other.xml (${otherToolUrls.length} URLs)`);

  // 6. Sitemap index
  const sitemaps = [
    { loc: `${SITE_URL}/sitemap-core.xml` },
    { loc: `${SITE_URL}/sitemap-categories.xml` },
    { loc: `${SITE_URL}/sitemap-tools-en.xml` },
    { loc: `${SITE_URL}/sitemap-tools-zh.xml` },
    { loc: `${SITE_URL}/sitemap-tools-other.xml` },
  ];
  fs.writeFileSync(path.join(SITEMAP_DIR, "sitemap-index.xml"), sitemapIndexXml(sitemaps), "utf-8");
  console.log(`[sitemap] Generated sitemap-index.xml (${sitemaps.length} sitemaps)`);

  // Legacy sitemap.xml (for backward compatibility) - just references the index
  fs.writeFileSync(path.join(SITEMAP_DIR, "sitemap.xml"), sitemapIndexXml(sitemaps), "utf-8");
  console.log(`[sitemap] Generated sitemap.xml (legacy, references index)`);

  const totalUrls = coreUrls.length + categoryUrls.length + enToolUrls.length + zhToolUrls.length + otherToolUrls.length;
  console.log(`[sitemap] Total: ${totalUrls} URLs across 5 sitemap files`);
  console.log("[sitemap] Done!");
}

main();
