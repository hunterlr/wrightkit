import re, pathlib

root = pathlib.Path(r'E:/ai/wrightkit/app')

# 6 language layouts
lang_layouts = {
    'en': root / '(en)' / 'layout.tsx',
    'zh': root / 'zh' / 'layout.tsx',
    'es': root / 'es' / 'layout.tsx',
    'fr': root / 'fr' / 'layout.tsx',
    'de': root / 'de' / 'layout.tsx',
    'hi': root / 'hi' / 'layout.tsx',
}

INLINE_SCRIPT = """<script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','light')}})();` }} />"""

for lang, path in lang_layouts.items():
    if not path.exists():
        print(f'SKIP missing: {path}')
        continue
    src = path.read_text(encoding='utf-8')
    orig = src

    # 1. ensure suppressHydrationWarning on <html>
    if 'suppressHydrationWarning' not in src:
        src = re.sub(r'<html\s+lang="\w+"', lambda m: m.group(0) + ' suppressHydrationWarning', src, count=1)
        print(f'{lang}: added suppressHydrationWarning')

    # 2. insert inline theme script at top of <head>
    if 'data-theme' not in src.split('<head>')[1].split('</head>')[0] if '<head>' in src else '':
        src = re.sub(r'(\s*<head>\s*)', r'\1' + INLINE_SCRIPT + '\n        ', src, count=1)
        print(f'{lang}: inserted theme script')

    if src != orig:
        path.write_text(src, encoding='utf-8')
    else:
        print(f'{lang}: no change needed')

print('done')
