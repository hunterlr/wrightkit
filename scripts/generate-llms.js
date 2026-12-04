/**
 * Generates llms.txt and llms-full.txt for AI answer engines.
 * Data comes from the same locale JSON and category map that build the pages,
 * so the files cannot drift from what the site actually serves.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT_DIR = path.join(ROOT, "out");
const LOCALE_DIR = path.join(ROOT, "locales", "en");

const siteTs = fs.readFileSync(path.join(ROOT, "lib", "site.ts"), "utf-8");
const siteMatch = siteTs.match(/export const SITE_URL = ['"](.+?)['"]/);
const SITE_URL = siteMatch ? siteMatch[1] : "https://wrightkit.com";

const CATEGORIES = [
  ["finance", "Finance Calculators"],
  ["health", "Health Calculators"],
  ["calculators", "General Calculators"],
  ["converters", "Unit and Format Converters"],
  ["text-tools", "Text Tools"],
  ["developer-tools", "Developer Tools"],
  ["image-tools", "Image Tools"],
  ["pdf-tools", "PDF Tools"],
  ["hash-tools", "Hash and Crypto Tools"],
  ["charts", "Chart Makers"],
  ["games", "Browser Games"],
  ["other", "Other Tools"],
];

const GUIDES = [
  "how-to-calculate-cagr",
  "understanding-bmi",
  "emi-calculator-guide",
  "body-fat-percentage-guide",
  "sip-vs-lumpsum",
  "how-to-calculate-roi",
  "mortgage-payment-breakdown",
  "json-formatting-guide",
];

function loadToolMap() {
  const ts = fs.readFileSync(path.join(ROOT, "lib", "categoryTools.ts"), "utf-8");
  const map = {};
  const entryRe = /'([a-z0-9-]+)':\s*([A-Za-z_][A-Za-z0-9_]*)Slugs/g;
  let entry;
  while ((entry = entryRe.exec(ts)) !== null) {
    const varName = entry[2] + "Slugs";
    const varRe = new RegExp("const\\s+" + varName.replace(/[$\\^.*+?()[\]{}|]/g, "\\$&") + "\\s*=\\s*\\[([^\\]]*)\\]");
    const varMatch = ts.match(varRe);
    if (!varMatch) continue;
    const slugs = [];
    const slugRe = /'([a-z0-9][a-z0-9-]*)'/g;
    let m;
    while ((m = slugRe.exec(varMatch[1])) !== null) slugs.push(m[1]);
    map[entry[1]] = slugs;
  }
  return map;
}

function oneLine(text, limit) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  return (stop > limit * 0.6 ? cut.slice(0, stop + 1) : cut.trimEnd() + "…");
}

function readTool(category, slug) {
  const file = path.join(LOCALE_DIR, category, slug + ".json");
  if (!fs.existsSync(file)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf-8"));
    return {
      slug,
      title: data.seoTitle || data.title || slug,
      description: oneLine(data.seoDescription || data.intro, 150),
      whatIs: oneLine(data.whatIs, 700),
      steps: Array.isArray(data.howToUse) ? data.howToUse.slice(0, 5) : [],
    };
  } catch {
    return null;
  }
}

function url(category, slug) {
  return `${SITE_URL}/${category}/${slug}/`;
}

function buildTools() {
  const map = loadToolMap();
  const groups = [];
  for (const [category, label] of CATEGORIES) {
    const slugs = map[category] || [];
    const tools = slugs.map((slug) => readTool(category, slug)).filter(Boolean);
    if (tools.length) groups.push({ category, label, tools });
  }
  return groups;
}

function main() {
  const groups = buildTools();
  const total = groups.reduce((sum, g) => sum + g.tools.length, 0);
  const today = new Date().toISOString().split("T")[0];

  const header = `# WrightKit

> WrightKit is a free online tools site with ${total}+ calculators, converters, and developer utilities. Every tool runs entirely in the browser: no signup, no file uploads, and no account required. Pages are published in English (default), Spanish, Hindi, French, German, and Chinese.

- Site: ${SITE_URL}/
- All tools: ${SITE_URL}/all-tools/
- Guides: ${SITE_URL}/guides/
- About: ${SITE_URL}/about/
- Privacy: ${SITE_URL}/privacy/
- Last updated: ${today}

## Languages
English is the default. Add /es/, /hi/, /fr/, /de/, or /zh/ before a path for the localized version, e.g. ${SITE_URL}/zh/calculators/age-calculator/.

## Guides
${GUIDES.map((slug) => `- [${slug.replace(/-/g, " ")}](${SITE_URL}/guides/${slug}/)`).join("\n")}
`;

  const dataPagesPath = path.join(ROOT, "locales", "en", "data-pages.json");
  let dataSection = "";
  if (fs.existsSync(dataPagesPath)) {
    const dataPages = JSON.parse(fs.readFileSync(dataPagesPath, "utf-8"));
    dataSection =
      "## Data and comparisons\n" +
      `- [All data pages](${SITE_URL}/data/)\n` +
      Object.entries(dataPages)
        .map(([slug, page]) => `- [${page.title}](${SITE_URL}/data/${slug}/): ${page.seoDescription}`)
        .join("\n") +
      "\n";
  }

  const toolSections = groups
    .map(
      (g) =>
        `## ${g.label}\n` +
        g.tools.map((t) => `- [${t.title}](${url(g.category, t.slug)}): ${t.description}`).join("\n")
    )
    .join("\n\n");

  const llms = `${header}\n${dataSection}\n${toolSections}\n`;
  fs.writeFileSync(path.join(OUT_DIR, "llms.txt"), llms, "utf-8");

  const fullSections = groups
    .map(
      (g) =>
        `## ${g.label}\n` +
        g.tools
          .map((t) => {
            const steps = t.steps.length
              ? `\n  Steps: ${t.steps.map((s, i) => `${i + 1}. ${oneLine(s, 160)}`).join(" ")}`
              : "";
            return `### ${t.title}\n- URL: ${url(g.category, t.slug)}\n- Summary: ${t.description}${t.whatIs ? `\n- What it is: ${t.whatIs}` : ""}${steps}`;
          })
          .join("\n\n")
    )
    .join("\n\n");

  const full = `${header}\n${dataSection}\n${fullSections}\n`;
  fs.writeFileSync(path.join(OUT_DIR, "llms-full.txt"), full, "utf-8");

  console.log(`[llms] Generated llms.txt and llms-full.txt (${total} tools)`);
}

main();
