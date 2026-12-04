#!/usr/bin/env python3
"""Fix og:url language prefix in non-English home page page.tsx files."""
import re

LANG_PREFIX = {'de': '/de/', 'es': '/es/', 'fr': '/fr/', 'hi': '/hi/'}

for lang, prefix in LANG_PREFIX.items():
    path = f'app/{lang}/page.tsx'
    s = open(path, encoding='utf-8').read()
    # Replace: url: `${SITE_URL}/`,
    # With:    url: `${SITE_URL}/de/`,
    old = 'url: `${SITE_URL}/`,'
    new = f'url: `${{SITE_URL}}{prefix}`,'
    if old in s:
        s = s.replace(old, new)
        open(path, 'w', encoding='utf-8').write(s)
        print(f'{path}: fixed: {old} -> {new}')
    else:
        # show what's there
        m = re.search(r'url:.*?,', s)
        print(f'{path}: SKIP, found: {m.group(0) if m else "no match"}')