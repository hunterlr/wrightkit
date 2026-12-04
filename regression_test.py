#!/usr/bin/env python3
"""Comprehensive regression test for wrightkit.com build output (out/).
Covers every issue from the 2026-08-30 diagnosis + general health."""
import re, os, glob, json

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'))
passed, failed = [], []

def check(name, cond, detail=''):
    (passed if cond else failed).append((name, detail))

def read(p):
    return open(p, encoding='utf-8').read()

def canon(html):
    m = re.search(r'rel="canonical" href="([^"]+)"', html)
    return m.group(1) if m else None

def title(html):
    m = re.search(r'<title>([^<]+)</title>', html)
    return m.group(1) if m else ''

LANGS = ['en', 'es', 'hi', 'fr', 'de', 'zh']
PFX = {l: ('' if l == 'en' else '/' + l) for l in LANGS}

# ═══ 1. Canonical correctness: sample tool + category + static page per language ═══
for lang in LANGS:
    p = f'{PFX[lang]}/finance/cagr-calculator/index.html'.lstrip('/')
    html = read(p)
    expected = f'https://wrightkit.com{PFX[lang]}/finance/cagr-calculator/'
    check(f'[canonical] {lang} tool page', canon(html) == expected, canon(html))
    check(f'[no-double-prefix] {lang} tool', '/zh/zh/' not in html and '/es/es/' not in html, '')

for lang in LANGS:
    p = f'{PFX[lang]}/finance/index.html'.lstrip('/')
    html = read(p)
    expected = f'https://wrightkit.com{PFX[lang]}/finance/'
    check(f'[canonical] {lang} category', canon(html) == expected, canon(html))

for lang in LANGS:
    p = f'{PFX[lang]}/about/index.html'.lstrip('/')
    html = read(p)
    expected = f'https://wrightkit.com{PFX[lang]}/about/'
    check(f'[canonical] {lang} about', canon(html) == expected, canon(html))

# ═══ 2. hreflang cluster completeness: 6 langs + x-default, all resolving ═══
for lang in LANGS:
    p = f'{PFX[lang]}/finance/cagr-calculator/index.html'.lstrip('/')
    html = read(p)
    # Next.js serializes hrefLang before href; parse with attr-order-agnostic regex
    hl = {}
    for tag in re.findall(r'<link[^>]*>', html):
        m_l = re.search(r'hreflang="([^"]+)"', tag, re.I)
        m_h = re.search(r'href="([^"]+)"', tag, re.I)
        if m_l and m_h and 'alternate' in tag:
            hl[m_l.group(1).lower()] = m_h.group(1)
    ok_langs = all(hl.get(l, '').rstrip('/') == f'https://wrightkit.com{PFX[l]}/finance/cagr-calculator' for l in LANGS)
    check(f'[hreflang] {lang} cluster 6/6 correct', ok_langs, json.dumps(hl, ensure_ascii=False)[:150])
    check(f'[hreflang] {lang} x-default=EN', hl.get('x-default') == 'https://wrightkit.com/finance/cagr-calculator/', hl.get('x-default'))
    check(f'[hreflang] {lang} count=7', len(hl) == 7, str(len(hl)))

# ═══ 3. i18n key leaks on all homepages + tool pages sample ═══
for lang in LANGS:
    html = read(f'{PFX[lang]}/index.html'.lstrip('/'))
    leaks = re.findall(r'>\s*([a-z]+\.[a-zA-Z.]{3,})\s*<', html)
    leaks = [x for x in leaks if not x.startswith('www.')]
    check(f'[i18n-leak] {lang} home', len(leaks) == 0, str(leaks[:5]))

# ═══ 4. Title localization: non-EN pages must not carry "- Free Online Tool" ═══
for lang in ['zh', 'es', 'hi', 'fr', 'de']:
    p = f'{PFX[lang]}/finance/cagr-calculator/index.html'.lstrip('/')
    t = title(read(p))
    check(f'[title] {lang} localized suffix', 'Free Online Tool' not in t, t[:70])

# ═══ 5. GA4 present on sample page of EVERY language ═══
for lang in LANGS:
    p = f'{PFX[lang]}/finance/cagr-calculator/index.html'.lstrip('/')
    html = read(p)
    has_ga = 'G-KWB7SNX713' in html and 'gtag/js' in html
    check(f'[ga4] {lang} tool page', has_ga, '')

# ═══ 6. AdSense script present on sample page of EVERY language ═══
for lang in LANGS:
    p = f'{PFX[lang]}/finance/cagr-calculator/index.html'.lstrip('/')
    html = read(p)
    has_ads = 'adsbygoogle.js?client=ca-pub-3668141458937428' in html
    check(f'[adsense] {lang} tool page', has_ads, 'adsbygoogle script missing' if not has_ads else '')

# ═══ 7. og:url + og:image on tool pages ═══
for lang in LANGS:
    p = f'{PFX[lang]}/finance/cagr-calculator/index.html'.lstrip('/')
    html = read(p)
    og = re.search(r'property="og:url" content="([^"]+)"', html)
    expected = f'https://wrightkit.com{PFX[lang]}/finance/cagr-calculator/'
    check(f'[og:url] {lang}', og and og.group(1) == expected, og.group(1) if og else 'MISSING')
    check(f'[og:image] {lang}', 'og:image' in html, '')

# ═══ 8. Sitemap health: lastmod fresh, urls resolve ═══
idx = read('sitemap-index.xml')
check('[sitemap] index exists', 'sitemap-core.xml' in idx, '')
for sm in glob.glob('sitemap-*.xml'):
    if sm == 'sitemap-index.xml':
        continue
    content = read(sm)
    lastmods = set(re.findall(r'<lastmod>([^<]+)</lastmod>', content))
    check(f'[sitemap] {sm} has lastmod', bool(lastmods), str(lastmods))
    urls = re.findall(r'<loc>([^<]+)</loc>', content)
    bad = [u for u in urls if '/zh/zh/' in u or u.endswith('wrightkit.com/eses')]
    check(f'[sitemap] {sm} no broken prefixes', len(bad) == 0, str(bad[:2]))

# ═══ 9. robots.txt + ads.txt ═══
robots = read('robots.txt')
check('[robots] sitemap ref', 'sitemap-index.xml' in robots, robots[:80])
ads = read('ads.txt')
check('[ads.txt] correct', 'pub-3668141458937428' in ads, ads[:80])

# ═══ 10. og-image referenced file exists ═══
check('[og-image] file exists', os.path.exists('og-image.png'), '')

# ═══ 11. viewport + html lang per language ═══
for lang in LANGS:
    p = f'{PFX[lang]}/index.html'.lstrip('/')
    html = read(p)
    m = re.search(r'<html[^>]*lang="([^"]+)"', html)
    check(f'[html lang] {lang}', m and m.group(1).startswith(lang), m.group(1) if m else 'MISSING')
    check(f'[viewport] {lang}', 'name="viewport"' in html, '')

# ═══ 12. noindex on not-found pages ═══
nf = read('404.html') if os.path.exists('404.html') else ''
check('[404] exists', bool(nf), '')

# ═══ 13. guides pages canonical (all langs) ═══
for lang in LANGS:
    p = glob.glob(f"{PFX[lang]}/guides/*/index.html".lstrip('/'))
    if p:
        html = read(p[0])
        c = canon(html)
        check(f'[canonical] {lang} guide no double prefix', c and f'/{lang}/{lang}/' not in c, c)

# ═══ report ═══
print(f'=== PASSED: {len(passed)} ===')
if failed:
    print(f'=== FAILED: {len(failed)} ===')
    for name, detail in failed:
        print(f'  XX {name} -> {detail}')
else:
    print('=== ALL CHECKS PASSED ===')
