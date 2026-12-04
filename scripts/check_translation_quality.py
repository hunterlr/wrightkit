#!/usr/bin/env python3
"""Quality-check the newly added component-strings translations."""
import json, re

d = json.load(open('lib/component-strings.json', encoding='utf-8'))

# 1. Known-good translations to verify (spot check of common UI labels)
checks = {
    'Min': {'fr': 'Min', 'hi': 'न्यूनतम'},
    'Color': {'de': 'Farbe'},
    'Width': {'de': 'Breite'},
    'Password': {'fr': 'Mot de passe', 'de': 'Passwort'},
    'Submit': {'de': 'Absenden', 'fr': 'Envoyer'},
    'Search': {'de': 'Suche', 'fr': 'Recherche'},
    'Cancel': {'de': 'Abbrechen', 'fr': 'Annuler'},
    'Reset': {'de': 'Zurücksetzen', 'fr': 'Réinitialiser'},
    'Copy': {'de': 'Kopieren', 'fr': 'Copier'},
    'Share': {'de': 'Teilen', 'fr': 'Partager'},
    'Calculate': {'de': 'Berechnen', 'fr': 'Calculer'},
    'Convert': {'de': 'Konvertieren', 'fr': 'Convertir'},
    'Email': {'de': 'E-Mail'},
    'Height': {'de': 'Höhe'},
    'Weight': {'de': 'Gewicht'},
    'Phone': {'de': 'Telefon'},
}
issues = []
for k, expected in checks.items():
    if k not in d['en']:
        continue
    for l, exp in expected.items():
        actual = d[l].get(k, '[MISSING]')
        if actual != exp:
            issues.append((k, l, actual, exp))
print('Spot-check issues:', len(issues))
for k, l, actual, exp in issues:
    print(f'  {k!r} [{l}]: got {actual!r} expected {exp!r}')

# 2. Full-scan: translations that are just the English string repeated with no change
#    (exclude abbreviations, units, proper nouns that legitimately stay the same)
EXCLUDE = {
    'en', 'BMR', 'CW', 'GST', 'HTML', 'URL', 'Email', 'FAQ', 'FPS', 'PDF', 'PNG',
    'JPEG', 'JPG', 'GIF', 'SVG', 'WebP', 'AVIF', 'kWh', 'GB', 'MB', 'KB', 'TB',
    'GHz', 'MHz', 'Hz', 'BPM', 'BMI', 'TDEE', 'BMR', 'RPM', 'ISO', 'Acre',
    'Bigha', 'Celsius', 'Fahrenheit', 'Cent', 'Decimal (10)', 'Binary', 'Octal',
    'Hexadecimal', 'Deuteranopia', 'Protanopia', 'Tritanopia', 'Achromatopsia',
    'Clickbait', 'Cardio', 'Aerobics', 'Password', 'Radius', 'Angle', 'Area',
    'Volume', 'Mass', 'Force', 'Speed', 'Velocity', 'Acceleration', 'Pressure',
    'Energy', 'Power', 'Frequency', 'Wavelength', 'Amplitude', 'Decibel',
    'Lumen', 'Lux', 'Kelvin', 'Newton', 'Joule', 'Watt', 'Volt', 'Ampere',
    'Ohm', 'Farad', 'Henry', 'Tesla', 'Gauss', 'Weber', 'Coulomb', 'Siemens',
    'Becquerel', 'Gray', 'Sievert', 'Katal', 'Mole', 'Candela', 'Steradian',
    'Bigha', 'Guntha', 'Kanal', 'Marla', 'Acre', 'Hectare', 'Square',
    'Conclusion', 'Expression', 'Emotional', 'Commercial', 'Block', 'Animation',
    'Compression', 'Cursive', 'Bold', 'Italic', 'Underline', 'Strikethrough',
    'Uppercase', 'Lowercase', 'Title Case', 'Sentence case', 'Calories',
    'Canonical URL', 'Meta Description', 'Meta Keywords', 'Robots.txt',
    'Sitemap.xml', 'Slug', 'Permalink', 'Redirect', 'Schema.org', 'JSON-LD',
    'Open Graph', 'Twitter Card', 'Hreflang', 'Alt Text', 'Anchor Text',
    'Backlink', 'Domain Authority', 'PageRank', 'CTR', 'CPC', 'CPM', 'ROI',
    'SEO', 'SEM', 'SERP', 'PPC', 'SaaS', 'API', 'SDK', 'CLI', 'GUI', 'UX', 'UI',
    'GPS', 'LTE', 'Wi-Fi', 'Bluetooth', 'USB', 'HDMI', 'LED', 'LCD', 'OLED',
    'AMOLED', 'IPS', 'VA', 'TN', 'Retina', 'DPI', 'PPI', '4K', '8K', 'HDR',
    'SDR', 'Dolby', 'IMAX', '3D', '2D', 'AR', 'VR', 'MR', 'XR',
    'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Pink', 'Brown',
    'Black', 'White', 'Gray', 'Grey', 'Cyan', 'Magenta', 'Lime', 'Teal',
    'Navy', 'Maroon', 'Olive', 'Silver', 'Gold', 'Beige', 'Ivory', 'Coral',
    'Salmon', 'Turquoise', 'Indigo', 'Violet', 'Amber', 'Crimson', 'Scarlet',
    'Saffron', 'Mustard', 'Charcoal', 'Slate', 'Mint', 'Peach', 'Lavender',
}

suspicious = []
for k in d['en']:
    en_v = d['en'][k].strip()
    if not en_v or len(en_v) < 3 or k in EXCLUDE or en_v in EXCLUDE:
        continue
    if en_v.isascii() and not re.search(r'[{}]', en_v):
        for l in ('zh', 'es', 'fr', 'de', 'hi'):
            v = d[l].get(k, '')
            if v == en_v:
                suspicious.append((k, l, v))
                break
print('\nUntranslated-identical strings (excluding legit abbreviations):')
for k, l, v in sorted(set(suspicious))[:60]:
    print(f'  {k!r} [{l}] = {v!r}')
print('total distinct:', len(set(suspicious)))
