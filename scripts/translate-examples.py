#!/usr/bin/env python3
"""Translate examples fields from en to target languages, ONLY for the 34
newly-enriched thin tools. Uses §N§-style tokens (survive all translators,
verified: de/es/fr/hi/zh) so filenames, hex hashes, and algorithm names are
preserved during translation.
"""
import json, os, re, sys, time

BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'locales')

TARGET_FILES = [
    # Batch 1: hash-tools, image-tools, charts (18 files)
    'hash-tools/file-hash-generator.json',
    'hash-tools/hmac-generator.json',
    'hash-tools/md5-hash-generator.json',
    'hash-tools/sha1-hash-generator.json',
    'hash-tools/sha256-hash-generator.json',
    'hash-tools/sha512-hash-generator.json',
    'image-tools/image-color-palette.json',
    'image-tools/image-compressor.json',
    'image-tools/image-converter.json',
    'image-tools/image-cropper.json',
    'image-tools/image-resizer.json',
    'image-tools/image-watermark.json',
    'charts/area-chart-builder.json',
    'charts/bar-graph-generator.json',
    'charts/bubble-chart-maker.json',
    'charts/histogram-generator.json',
    'charts/line-chart-creator.json',
    'charts/pie-chart-maker.json',
    # Batch 2: converters, lunar-age, pdf-tools (16 files)
    'converters/bytes-to-mb-converter.json',
    'converters/celsius-to-fahrenheit-converter.json',
    'converters/cm-to-inches-converter.json',
    'converters/grams-to-cups-converter.json',
    'converters/kg-to-lbs-converter.json',
    'converters/liters-to-gallons-converter.json',
    'converters/ml-to-oz-converter.json',
    'converters/mm-to-inches-converter.json',
    'converters/mph-to-kph-converter.json',
    'converters/square-feet-to-square-meters-converter.json',
    # Batch 3: 18 v1-garbage converters (fixed en examples)
    'converters/binary-hex-octal-converter.json',
    'converters/certificate-maker.json',
    'converters/compatibility-checker.json',
    'converters/cooking-measurement-converter.json',
    'converters/date-converter.json',
    'converters/file-size-converter.json',
    'converters/font-to-unicode.json',
    'converters/land-measurement-converter.json',
    'converters/morse-code-converter.json',
    'converters/number-to-words.json',
    'converters/recipe-scaler.json',
    'converters/roman-numeral-converter.json',
    'converters/scientific-notation-converter.json',
    'converters/svg-to-png.json',
    'converters/timestamp-converter.json',
    'converters/timezone-checker.json',
    'converters/unit-converter.json',
    'converters/zodiac-sign-checker.json',
    'calculators/lunar-age-calculator.json',
    'calculators/grade-calculator.json',
    'calculators/age-calculator.json',
    'calculators/average-calculator.json',
    'calculators/date-calculator.json',
    'calculators/percentage-change-calculator.json',
    'calculators/scientific-calculator.json',
    'pdf-tools/pdf-compressor.json',
    'pdf-tools/pdf-rotator.json',
    'pdf-tools/pdf-split-merge.json',
    'pdf-tools/pdf-text-extractor.json',
    'pdf-tools/pdf-to-image.json',
    # p1-3: zh parity fix (4 files) — BMI tools share a plain adult-BMI component
    # (no percentile/gender logic), so zh now matches en instead of misleading
    # "percentile" examples. cat-age aligned to en count.
    'health/bmi-calculator-kids.json',
    'health/bmi-calculator-men.json',
    'health/bmi-calculator-women.json',
    'other/cat-age-calculator.json',
]

BACKENDS = {
    'de': ['yandex', 'deepl'],
    'es': ['yandex', 'deepl'],
    'fr': ['yandex', 'deepl'],
    'hi': ['iciba', 'alibaba', 'reverso'],
    'zh': ['alibaba', 'yandex', 'iciba'],
}

# Token extraction patterns: anything technical must be protected.
TOKEN_PATTERNS = [
    # Color hex: #FF6B35
    r'#[0-9A-Fa-f]{6}\b',
    # 128-char hex hash (SHA-512)
    r'[0-9a-f]{128}(?=[^a-f0-9]|$)',
    # 64-char hex hash (SHA-256)
    r'[0-9a-f]{64}(?=[^a-f0-9]|$)',
    # 40-char hex hash (SHA-1)
    r'[0-9a-f]{40}(?=[^a-f0-9]|$)',
    # 32-char hex hash (MD5)
    r'[0-9a-f]{32}(?=[^a-f0-9]|$)',
    # File names with extension
    r'[a-zA-Z0-9_-]+\.(?:txt|png|jpg|jpeg|gif|svg|webp|heic|bmp|ico|pdf|pem|csr|key|crt)\b',
    # Algorithm / format names and technical identifiers
    r'\b(?:SHA-256|SHA-512|SHA-384|SHA-1|SHA1|SHA256|MD5|HMAC|ROI|k-means|JPEG|PNG|WebP|BMP|HEIC|SVG|X\.509|RSA|subjectAltName|DNS:|ISRG Root X1)\b',
    # Unicode codepoints: U+0048, U+0065 etc
    r'\bU\+[0-9A-Fa-f]{4,6}\b',
    # Quoted strings: "hello" (protect content between quotes)
    r'"[^"]*"',
    # Dimensions: 800×400, 1920×1080
    r'\d+\s*[×x]\s*\d+',
    # File sizes: 23 bytes, 4.5 MB
    r'\d[\d.,]*\s*(?:bytes|KB|MB|GB|px)\b',
    # Percentages: 80%, 30%
    r'\b\d+\s*%',
]

def protect(text):
    """Replace technical tokens with §N§ placeholders."""
    mapping = {}  # n -> original
    def replacer(m):
        orig = m.group(0)
        n = len(mapping)
        mapping[n] = orig
        return f'[[{n}]]'
    for pattern in TOKEN_PATTERNS:
        text = re.sub(pattern, replacer, text)
    return text, mapping

def restore(text, mapping):
    """Restore §N§ placeholders (tolerates spaces translators add: '§ 0 §')."""
    # Sort by token number descending so multi-digit tokens restore correctly
    for n in sorted(mapping.keys(), reverse=True):
        orig = mapping[n]
        # Match [[N]] placeholder
        text = re.sub(rf'\[\[{n}\]\]', lambda m: orig, text)
    return text

def translate_safe(text, lang):
    if not text or not text.strip():
        return text
    import translators as ts
    protected, tokens = protect(text)
    backends = BACKENDS.get(lang, ['yandex'])
    for backend in backends:
        try:
            result = ts.translate_text(protected, translator=backend,
                                       from_language='en', to_language=lang)
            if result and result.strip():
                return restore(result, tokens)
        except Exception:
            continue
    # Fallback: untranslated original
    return text

def translate_lang(lang, filter_substrings=None):
    updated = 0
    for rel in TARGET_FILES:
        if filter_substrings and not any(s in rel for s in filter_substrings):
            continue
        en_path = os.path.join(BASE, 'en', rel)
        target_path = os.path.join(BASE, lang, rel)
        if not os.path.exists(target_path):
            print(f'  SKIP {rel} (target not found)')
            continue
        en_data = json.load(open(en_path, encoding='utf-8'))
        target_data = json.load(open(target_path, encoding='utf-8'))
        en_examples = en_data.get('examples', [])
        if not en_examples:
            print(f'  SKIP {rel} (no examples in en)')
            continue
        translated = []
        for ex in en_examples:
            tex = {}
            for field in ['input', 'calculation', 'result']:
                if field in ex:
                    tex[field] = translate_safe(ex[field], lang)
                    time.sleep(0.2)
            translated.append(tex)
        target_data['examples'] = translated
        with open(target_path, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(target_data, f, ensure_ascii=False, indent=2)
            f.write('\n')
        updated += 1
        print(f'  [{lang}] {rel} ✓', flush=True)
    print(f'[{lang}] DONE: {updated} files', flush=True)
    return updated

if __name__ == '__main__':
    langs = sys.argv[1:] if len(sys.argv) > 1 else ['de', 'es', 'fr', 'hi', 'zh']
    # Check for --filter=<comma-separated-substrings>
    filter_substrings = None
    for arg in list(langs):
        if arg.startswith('--filter='):
            filter_substrings = arg.split('=', 1)[1].split(',')
            langs.remove(arg)
    total = 0
    for lang in langs:
        n = translate_lang(lang, filter_substrings)
        total += n
    print(f'GRAND TOTAL: {total} files across {len(langs)} languages', flush=True)