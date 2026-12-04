#!/usr/bin/env node
/**
 * WrightKit 全站回归测试 — 自动化检查
 * 使用方法：node scripts/regression-test.mjs [base_url]
 * 默认 base_url: http://localhost:4173
 * 
 * 检查内容：
 * 1. 全部 sitemap URL 返回 200
 * 2. 6 语言首页 <title> 含语言关键词
 * 3. 6 语言首页 dark mode 内联脚本存在
 * 4. 工具页 canonical/og:url 含语言前缀
 * 5. 工具页 schema inLanguage 正确
 * 6. 计数器
 */

const BASE = process.argv[2] || 'http://localhost:4173';

const LANG_PREFIXES = { en: '', zh: '/zh', es: '/es', fr: '/fr', de: '/de', hi: '/hi' };
const LANG_TITLES = {
  en: ['WrightKit', 'Tools', 'Calculators'],
  zh: ['WrightKit', '工具', '计算器'],
  es: ['WrightKit', 'Herramientas', 'Calculadoras'],
  fr: ['WrightKit', 'Outils', 'Calculatrices'],
  de: ['WrightKit', 'Werkzeuge', 'Rechner', 'Tools'],
  hi: ['WrightKit', 'उपकरण', 'कैलकुलेटर'],
};

async function fetchText(url) {
  const r = await fetch(url);
  const text = await r.text();
  return { status: r.status, text };
}

async function main() {
  const results = { pass: 0, fail: 0, errors: [] };
  function check(name, ok, detail) {
    if (ok) { results.pass++; }
    else { results.fail++; results.errors.push({ name, detail }); }
  }

  // 1. Sitemap URL check
  console.log('\n=== 1. Sitemap URL check ===');
  const sitemapIndex = await fetchText(`${BASE}/sitemap.xml`);
  check('sitemap-index', sitemapIndex.status === 200, `status=${sitemapIndex.status}`);
  const sitemapUrls = [...sitemapIndex.text.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  console.log(`  Found ${sitemapUrls.length} URLs in sitemap`);

  // Check each sitemap URL
  const batchSize = 50;
  for (let i = 0; i < sitemapUrls.length; i += batchSize) {
    const batch = sitemapUrls.slice(i, i + batchSize);
    const results_ = await Promise.all(batch.map(async (u) => {
      try {
        const r = await fetch(u, { method: 'HEAD' });
        return { url: u, status: r.status };
      } catch (e) {
        return { url: u, status: -1 };
      }
    }));
    for (const r of results_) {
      check(`status-200: ${r.url}`, r.status === 200, `status=${r.status}`);
    }
    console.log(`  Checked ${i + batch.length}/${sitemapUrls.length}`);
  }

  // 2. Language title checks
  console.log('\n=== 2. Language title checks ===');
  for (const [lang, prefix] of Object.entries(LANG_PREFIXES)) {
    const { status, text } = await fetchText(`${BASE}${prefix}/`);
    check(`${lang}-home-status`, status === 200, `status=${status}`);
    const titleMatch = text.match(/<title>(.*?)<\/title>/);
    const title = titleMatch ? titleMatch[1] : '';
    const hasKey = LANG_TITLES[lang].some(k => title.includes(k));
    check(`${lang}-title`, hasKey, `title=${title}`);
    console.log(`  ${lang}: title="${title}"`);
  }

  // 3. Dark mode inline script
  console.log('\n=== 3. Dark mode inline script ===');
  for (const [lang, prefix] of Object.entries(LANG_PREFIXES)) {
    const { text } = await fetchText(`${BASE}${prefix}/`);
    const hasSuppress = text.includes('suppressHydrationWarning');
    const hasThemeScript = text.includes('localStorage.getItem(\'theme\')');
    check(`${lang}-suppressHydration`, hasSuppress, `suppressHydrationWarning missing`);
    check(`${lang}-theme-script`, hasThemeScript, `theme inline script missing`);
    console.log(`  ${lang}: suppressHydration=${hasSuppress}, themeScript=${hasThemeScript}`);
  }

  // 4. Canonical/og:url language prefix
  console.log('\n=== 4. Canonical prefix check ===');
  for (const [lang, prefix] of Object.entries(LANG_PREFIXES)) {
    if (lang === 'en') continue; // en has no prefix
    const { text } = await fetchText(`${BASE}${prefix}/`);
    const canonical = (text.match(/<link rel="canonical" href="(.*?)"/) || [])[1] || '';
    const ogUrl = (text.match(/<meta property="og:url" content="(.*?)"/) || [])[1] || '';
    const hasCanonicalPrefix = canonical.includes(prefix);
    const hasOgPrefix = ogUrl.includes(prefix);
    check(`${lang}-canonical-prefix`, hasCanonicalPrefix, `canonical=${canonical}`);
    check(`${lang}-og-prefix`, hasOgPrefix, `og:url=${ogUrl}`);
    console.log(`  ${lang}: canonical=${canonical}`);
  }

  // 5. Tool page schema inLanguage
  console.log('\n=== 5. Schema inLanguage ===');
  const toolSamples = ['/finance/emi-calculator/', '/health/bmi-calculator/', '/finance/cagr-calculator/'];
  for (const [lang, prefix] of Object.entries(LANG_PREFIXES)) {
    for (const tool of toolSamples) {
      const { text } = await fetchText(`${BASE}${prefix}${tool}`);
      const inLang = (text.match(/"inLanguage"\s*:\s*"([^"]+)"/) || [])[1] || '';
      const expected = lang === 'en' ? 'en' : lang;
      check(`${lang}-${tool}-inLanguage`, inLang === expected, `got=${inLang}, expected=${expected}`);
      console.log(`  ${lang}${tool}: inLanguage=${inLang} (expected=${expected})`);
    }
  }

  // Report
  console.log(`\n${'='.repeat(40)}`);
  console.log(`PASS: ${results.pass}  FAIL: ${results.fail}`);
  if (results.fail > 0) {
    console.log('\nFAILURES:');
    for (const e of results.errors) {
      console.log(`  ❌ ${e.name}: ${e.detail}`);
    }
  }
  console.log(`${'='.repeat(40)}`);
  process.exit(results.fail > 0 ? 1 : 0);
}

main().catch(e => { console.error('FATAL:', e); process.exit(1); });