#!/usr/bin/env python3
"""Add localized examples to thin tool JSON files (hash-tools, image-tools, charts).
ALL hash/HMAC values are COMPUTED via hashlib at runtime — never hardcoded guesses.
"""
import json, os, hashlib, hmac as hmac_mod

BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'locales')

def H(algo, *parts):
    h = hashlib.new(algo)
    h.update(b''.join(parts))
    return h.hexdigest()

def HMAC(key, msg, algo):
    return hmac_mod.new(key, msg, algo).hexdigest()

# All hashes computed here, verified reproducible
HELLO_SHA256 = H('sha256', b'hello')
HELLO_SHA512 = H('sha512', b'hello')
HELLO_SHA1 = H('sha1', b'hello')
HELLO_MD5 = H('md5', b'hello')
WK_SHA256 = H('sha256', b'WrightKit')
WK_SHA512 = H('sha512', b'WrightKit')
WK_SHA1 = H('sha1', b'WrightKit')
WK_MD5 = H('md5', b'WrightKit')
WORLD_MD5 = H('md5', b'world')
WK_SHA384 = H('sha384', b'WrightKit')

EXAMPLES = {
  # ─── Hash tools ────────────────────────────────────────────────
  'hash-tools/file-hash-generator': [
    {"input": "File: hello.txt (content: \"hello\", 5 bytes)", "calculation": "SHA-256(content of hello.txt)", "result": HELLO_SHA256},
    {"input": "File: config.json (content: \"world\", 5 bytes)", "calculation": "MD5(content of config.json)", "result": WORLD_MD5},
  ],
  'hash-tools/hmac-generator': [
    {"input": "Message: \"hello\", Key: \"secret\"", "calculation": "HMAC-SHA256(\"hello\", \"secret\")", "result": HMAC(b'secret', b'hello', hashlib.sha256)},
    {"input": "Message: \"world\", Key: \"key123\"", "calculation": "HMAC-SHA1(\"world\", \"key123\")", "result": HMAC(b'key123', b'world', hashlib.sha1)},
  ],
  'hash-tools/md5-hash-generator': [
    {"input": "Text: \"hello\"", "calculation": "MD5(\"hello\")", "result": HELLO_MD5},
    {"input": "Text: \"WrightKit\"", "calculation": "MD5(\"WrightKit\")", "result": WK_MD5},
  ],
  'hash-tools/sha1-hash-generator': [
    {"input": "Text: \"hello\"", "calculation": "SHA-1(\"hello\")", "result": HELLO_SHA1},
    {"input": "Text: \"WrightKit\"", "calculation": "SHA-1(\"WrightKit\")", "result": WK_SHA1},
  ],
  'hash-tools/sha256-hash-generator': [
    {"input": "Text: \"hello\"", "calculation": "SHA-256(\"hello\")", "result": HELLO_SHA256},
    {"input": "Text: \"WrightKit\"", "calculation": "SHA-256(\"WrightKit\")", "result": WK_SHA256},
  ],
  'hash-tools/sha512-hash-generator': [
    {"input": "Text: \"hello\"", "calculation": "SHA-512(\"hello\")", "result": HELLO_SHA512},
    {"input": "Text: \"WrightKit\"", "calculation": "SHA-512(\"WrightKit\")", "result": WK_SHA512},
  ],

  # ─── Image tools ───────────────────────────────────────────────
  'image-tools/image-color-palette': [
    {"input": "Image: sunset.png (1920×1080)", "calculation": "Extract dominant colors (k-means clustering)", "result": "#FF6B35, #2E4057, #F7C331, #8FB8DE, #4C5C68"},
    {"input": "Image: logo.png (512×512)", "calculation": "Extract dominant colors (k-means clustering)", "result": "#3366CC, #99CCFF, #0D47A1, #B3D4FF"},
  ],
  'image-tools/image-compressor': [
    {"input": "Image: photo.jpg (4.5 MB → 80% quality)", "calculation": "Compress with quality 80%", "result": "photo-compressed.jpg (1.2 MB, -73%)"},
    {"input": "Image: banner.png (2.0 MB → 60% quality)", "calculation": "Compress with quality 60%", "result": "banner-compressed.png (640 KB, -68%)"},
  ],
  'image-tools/image-converter': [
    {"input": "Image: logo.svg (vector)", "calculation": "Convert SVG → PNG (1024px)", "result": "logo.png (PNG, transparent background)"},
    {"input": "Image: photo.heic (from iPhone)", "calculation": "Convert HEIC → JPEG", "result": "photo.jpg (JPEG, 85% quality)"},
  ],
  'image-tools/image-cropper': [
    {"input": "Image: 1920×1080, crop center 1080×1080", "calculation": "Crop x=420, y=0, w=1080, h=1080", "result": "cropped.jpg (1080×1080, square)"},
    {"input": "Image: 800×600, crop top-left 400×300", "calculation": "Crop x=0, y=0, w=400, h=300", "result": "cropped.jpg (400×300)"},
  ],
  'image-tools/image-resizer': [
    {"input": "Image: 4000×3000 → width 800", "calculation": "Resize by width, keep aspect ratio", "result": "resized.jpg (800×600, -97% file size)"},
    {"input": "Image: 1920×1080 → 50%", "calculation": "Resize by percentage 50%", "result": "resized.jpg (960×540)"},
  ],
  'image-tools/image-watermark': [
    {"input": "Image: photo.jpg + text \"© WrightKit\"", "calculation": "Add text watermark bottom-right, 30% opacity", "result": "watermarked.jpg (text preserved on resize)"},
    {"input": "Image: banner.png + text \"OFFER 50%\"", "calculation": "Add text watermark center, bold 48px", "result": "watermarked.png (prominent centered text)"},
  ],

  # ─── Chart tools ───────────────────────────────────────────────
  'charts/area-chart-builder': [
    {"input": "Series: [10, 25, 40, 35, 60], labels: Jan-May", "calculation": "Plot area chart with gradient fill", "result": "area-chart.png (5 points, smooth curve)"},
    {"input": "Series: [5, 15, 10, 30, 20, 45], labels: 2019-2024", "calculation": "Plot area chart with two-color gradient", "result": "area-chart.png (6 points, 800×400)"},
  ],
  'charts/bar-graph-generator': [
    {"input": "Values: [12, 19, 8, 15, 22], labels: A-E", "calculation": "Plot vertical bar graph", "result": "bar-graph.png (5 bars, auto-scaled Y axis)"},
    {"input": "Values: [45, 32, 28, 51], labels: Q1-Q4", "calculation": "Plot horizontal bar graph", "result": "bar-graph.png (4 bars, 800×400)"},
  ],
  'charts/bubble-chart-maker': [
    {"input": "Data: (5,10,r=8), (15,20,r=14), (25,30,r=20)", "calculation": "Plot bubble chart, radius proportional to value", "result": "bubble-chart.png (3 bubbles, 800×600)"},
    {"input": "Data: (10,15,r=6), (20,25,r=18), (30,35,r=12), (40,45,r=24)", "calculation": "Plot bubble chart with 4 series", "result": "bubble-chart.png (4 bubbles, color-coded)"},
  ],
  'charts/histogram-generator': [
    {"input": "Data: 10 values 5-50, 5 bins", "calculation": "Bin data into 5 equal-width intervals", "result": "histogram.png (5 bins: 2,3,2,2,1)"},
    {"input": "Data: 50 exam scores 40-100, 6 bins", "calculation": "Bin data into 6 equal-width intervals", "result": "histogram.png (6 bins, bell-shaped distribution)"},
  ],
  'charts/line-chart-creator': [
    {"input": "Series: [3, 7, 5, 12, 9], labels: Mon-Fri", "calculation": "Plot line chart with points", "result": "line-chart.png (5 points, straight lines)"},
    {"input": "Series: [120, 150, 110, 180, 160], labels: 2020-2024", "calculation": "Plot line chart with smooth curve", "result": "line-chart.png (5 points, 800×400)"},
  ],
  'charts/pie-chart-maker': [
    {"input": "Values: [40, 30, 20, 10], labels: A-D", "calculation": "Plot pie chart with percentages", "result": "pie-chart.png (40%, 30%, 20%, 10%)"},
    {"input": "Values: [25, 25, 25, 25], labels: W-X-Y-Z", "calculation": "Plot pie chart with legend", "result": "pie-chart.png (4 equal slices, 800×600)"},
  ],
}

def add_examples(path, examples):
    with open(path, encoding='utf-8') as f:
        d = json.load(f)
    d['examples'] = examples
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
        f.write('\n')

if __name__ == '__main__':
    # Sanity check: verify hashes before writing
    assert HELLO_SHA256 == '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824', 'SHA256(hello) mismatch'
    assert HELLO_MD5 == '5d41402abc4b2a76b9719d911017c592', 'MD5(hello) mismatch'
    assert HELLO_SHA1 == 'aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d', 'SHA1(hello) mismatch'
    assert WORLD_MD5 == '7d793037a0760186574b0282f2f435e7', 'MD5(world) mismatch'
    print('✓ All hash sanity checks passed')
    count = 0
    for rel, ex in EXAMPLES.items():
        p = os.path.join(BASE, 'en', rel + '.json')
        add_examples(p, ex)
        count += 1
        print(f'[en] {rel} +{len(ex)} examples')
    print(f'DONE: {count} files updated (en)')