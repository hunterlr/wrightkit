#!/usr/bin/env python3
"""Fix the 18 pre-existing garbage-example tools (v1 bug: copy-pasted "km to miles"
examples into unrelated tools like morse-code-converter). Write CORRECT English
examples for each tool."""
import json, os, hashlib, hmac

BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'locales', 'en')

CORRECT = {
    'converters/binary-hex-octal-converter.json': [
        {"input": "Decimal: 255", "calculation": "255₁₀ → binary: 11111111₂, hex: FF₁₆, octal: 377₈", "result": "Binary: 11111111, Hex: FF, Octal: 377"},
        {"input": "Binary: 10101010₂", "calculation": "10101010₂ → decimal: 170₁₀, hex: AA₁₆", "result": "Decimal: 170, Hex: AA"},
    ],
    'converters/certificate-maker.json': [
        {"input": "CN: example.com, O: Acme Inc, days: 365", "calculation": "Generate self-signed X.509 certificate with SHA-256 signature", "result": "certificate.pem (SHA-256, 2048-bit RSA)"},
        {"input": "CN: *.app.com, CA: ISRG Root X1, days: 90", "calculation": "Generate CSR with subjectAltName: DNS:*.app.com", "result": "csr.pem (RSA 2048, SHA-256)"},
    ],
    'converters/compatibility-checker.json': [
        {"input": "Name A: Alice, Birth: 1995-03-15; Name B: Bob, Birth: 1992-07-22", "calculation": "Compatibility score based on zodiac (Pisces × Cancer)", "result": "Compatibility: 72% — Good match"},
        {"input": "Name A: Charlie, Birth: 1988-11-02; Name B: Dana, Birth: 1990-06-18", "calculation": "Compatibility score based on zodiac (Scorpio × Gemini)", "result": "Compatibility: 45% — Challenging match"},
    ],
    'converters/cooking-measurement-converter.json': [
        {"input": "2 cups to milliliters", "calculation": "2 × 236.588 = 473.176", "result": "2 cups = 473 mL"},
        {"input": "1 tablespoon to teaspoons", "calculation": "1 × 3 = 3", "result": "1 tbsp = 3 tsp"},
    ],
    'converters/date-converter.json': [
        {"input": "Format: ISO 8601, Input: 2026-08-31", "calculation": "Parse ISO → US format: August 31, 2026", "result": "Monday, August 31, 2026"},
        {"input": "Format: Unix timestamp, Input: 1780358400", "calculation": "Unix timestamp → ISO 8601 in UTC", "result": "2026-06-02T00:00:00Z"},
    ],
    'converters/file-size-converter.json': [
        {"input": "Size: 5 GB, Convert to: MB", "calculation": "5 × 1024 = 5120", "result": "5 GB = 5120 MB"},
        {"input": "Size: 1536 MB, Convert to: GB", "calculation": "1536 ÷ 1024 = 1.5", "result": "1536 MB = 1.5 GB"},
    ],
    'converters/font-to-unicode.json': [
        {"input": "Text: Hello, Encoding: UTF-8 to Unicode", "calculation": "H→U+0048, e→U+0065, l→U+006C, l→U+006C, o→U+006F", "result": "U+0048 U+0065 U+006C U+006C U+006F"},
        {"input": "Text: ∑∫≤, Encoding: UTF-8 to Unicode", "calculation": "∑→U+2211, ∫→U+222B, ≤→U+2264", "result": "U+2211 U+222B U+2264"},
    ],
    'converters/land-measurement-converter.json': [
        {"input": "2 acres to square meters", "calculation": "2 × 4046.856 = 8093.712", "result": "2 acres = 8093.7 m²"},
        {"input": "5 hectares to acres", "calculation": "5 × 2.471 = 12.355", "result": "5 hectares = 12.36 acres"},
    ],
    'converters/morse-code-converter.json': [
        {"input": "Text: SOS", "calculation": "S → ...; O → ---; S → ...", "result": "... --- ..."},
        {"input": "Text: Hello World", "calculation": "Convert each character to Morse code, space between letters", "result": ".... . .-.. .-.. --- / .-- --- .-. .-.. -.."},
    ],
    'converters/number-to-words.json': [
        {"input": "Number: 42", "calculation": "42 → forty-two", "result": "forty-two"},
        {"input": "Number: 7891", "calculation": "7891 → seven thousand eight hundred ninety-one", "result": "seven thousand eight hundred ninety-one"},
    ],
    'converters/recipe-scaler.json': [
        {"input": "Original: 4 servings, Target: 2 servings, Recipe: 200g flour, 2 eggs, 100mL milk", "calculation": "Ratio: 2/4=0.5. Flour: 200×0.5=100g, Eggs: 2×0.5=1, Milk: 100×0.5=50mL", "result": "100g flour, 1 egg, 50mL milk"},
        {"input": "Original: 6 servings, Target: 12 servings, Recipe: 300g pasta, 400g tomatoes", "calculation": "Ratio: 12/6=2. Pasta: 300×2=600g, Tomatoes: 400×2=800g", "result": "600g pasta, 800g tomatoes"},
    ],
    'converters/roman-numeral-converter.json': [
        {"input": "Convert: 2024 to Roman numerals", "calculation": "2024 = 2000 + 20 + 4 = MM + XX + IV", "result": "MMXXIV"},
        {"input": "Convert: XLVII to Arabic", "calculation": "XLVII = 40 + 5 + 1 + 1 = 47", "result": "47"},
    ],
    'converters/scientific-notation-converter.json': [
        {"input": "Convert: 3.14159 × 10⁶ to decimal", "calculation": "3.14159 × 1000000 = 3141590", "result": "3,141,590"},
        {"input": "Convert: 0.000045 to scientific notation", "calculation": "0.000045 = 4.5 × 10⁻⁵", "result": "4.5 × 10⁻⁵"},
    ],
    'converters/svg-to-png.json': [
        {"input": "File: logo.svg (vector, 500×500)", "calculation": "Render SVG at 2× DPI → 1000×1000 raster", "result": "logo.png (1000×1000, 256 KB)"},
        {"input": "File: icon.svg (vector, 24×24)", "calculation": "Render SVG at 1× DPI → 24×24 raster with transparency", "result": "icon.png (24×24, 3 KB)"},
    ],
    'converters/timestamp-converter.json': [
        {"input": "Unix timestamp: 1780358400", "calculation": "Convert to UTC: 2026-06-02T00:00:00Z", "result": "2026-06-02 00:00:00 UTC (Tuesday)"},
        {"input": "Date: 2026-08-15 14:30:00 UTC", "calculation": "Convert to Unix timestamp in seconds since epoch", "result": "1786804200"},
    ],
    'converters/timezone-checker.json': [
        {"input": "City 1: New York (UTC-4), City 2: Tokyo (UTC+9)", "calculation": "16:00 New York → difference: 13 hours", "result": "16:00 NY = 05:00 Tokyo (next day)"},
        {"input": "City 1: London (UTC+1), City 2: Sydney (UTC+10)", "calculation": "09:00 London → difference: 9 hours", "result": "09:00 London = 18:00 Sydney"},
    ],
    'converters/unit-converter.json': [
        {"input": "10 km to miles", "calculation": "10 × 0.6214 = 6.214", "result": "10 km = 6.214 miles"},
        {"input": "100°C to Fahrenheit", "calculation": "100 × 9/5 + 32 = 212", "result": "100°C = 212°F"},
    ],
    'converters/zodiac-sign-checker.json': [
        {"input": "Birth date: 1995-04-12", "calculation": "April 12 → Aries (Mar 21 - Apr 19)", "result": "Aries: ♈ — Element: Fire, Ruler: Mars"},
        {"input": "Birth date: 1990-11-25", "calculation": "November 25 → Sagittarius (Nov 22 - Dec 21)", "result": "Sagittarius: ♐ — Element: Fire, Ruler: Jupiter"},
    ],
}

for rel, examples in CORRECT.items():
    p = os.path.join(BASE, rel)
    d = json.load(open(p, encoding='utf-8'))
    old = d.get('examples', [])
    d['examples'] = examples
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(f"[en] {rel} {len(old)} garbage → {len(examples)} correct examples")

print(f"\nDONE: {len(CORRECT)} files updated (en)")