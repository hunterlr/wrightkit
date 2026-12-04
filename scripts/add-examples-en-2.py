#!/usr/bin/env python3
"""Add localized examples to 16 more thin tool JSON files
(converters x10, lunar-age-calculator, pdf-tools x5). English only.
"""
import json, os

BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'locales')

EXAMPLES = {
  # ─── Converters ─────────────────────────────────────────────────
  'converters/bytes-to-mb-converter.json': [
    {"input": "Input: 5242880 bytes", "calculation": "5,242,880 ÷ 1,048,576", "result": "5 MB"},
    {"input": "Input: 1048576 bytes", "calculation": "1,048,576 ÷ 1,048,576", "result": "1 MB"},
  ],
  'converters/celsius-to-fahrenheit-converter.json': [
    {"input": "Celsius: 25°C", "calculation": "(25 × 9/5) + 32", "result": "77°F"},
    {"input": "Celsius: 0°C", "calculation": "(0 × 9/5) + 32", "result": "32°F"},
  ],
  'converters/cm-to-inches-converter.json': [
    {"input": "Centimeters: 10 cm", "calculation": "10 ÷ 2.54", "result": "3.94 inches"},
    {"input": "Centimeters: 30 cm", "calculation": "30 ÷ 2.54", "result": "11.81 inches"},
  ],
  'converters/grams-to-cups-converter.json': [
    {"input": "Ingredient: flour, 200 g", "calculation": "200 ÷ 125 (flour density)", "result": "1.6 cups"},
    {"input": "Ingredient: sugar, 200 g", "calculation": "200 ÷ 200 (sugar density)", "result": "1 cup"},
  ],
  'converters/kg-to-lbs-converter.json': [
    {"input": "Kilograms: 10 kg", "calculation": "10 × 2.20462", "result": "22.05 lbs"},
    {"input": "Kilograms: 75 kg", "calculation": "75 × 2.20462", "result": "165.35 lbs"},
  ],
  'converters/liters-to-gallons-converter.json': [
    {"input": "Liters: 10 L", "calculation": "10 ÷ 3.78541", "result": "2.64 US gallons"},
    {"input": "Liters: 50 L", "calculation": "50 ÷ 3.78541", "result": "13.21 US gallons"},
  ],
  'converters/ml-to-oz-converter.json': [
    {"input": "Milliliters: 250 mL", "calculation": "250 ÷ 29.5735", "result": "8.45 fl oz"},
    {"input": "Milliliters: 500 mL", "calculation": "500 ÷ 29.5735", "result": "16.91 fl oz"},
  ],
  'converters/mm-to-inches-converter.json': [
    {"input": "Millimeters: 50 mm", "calculation": "50 ÷ 25.4", "result": "1.97 inches"},
    {"input": "Millimeters: 100 mm", "calculation": "100 ÷ 25.4", "result": "3.94 inches"},
  ],
  'converters/mph-to-kph-converter.json': [
    {"input": "Miles per hour: 60 mph", "calculation": "60 × 1.60934", "result": "96.56 km/h"},
    {"input": "Miles per hour: 100 mph", "calculation": "100 × 1.60934", "result": "160.93 km/h"},
  ],
  'converters/square-feet-to-square-meters-converter.json': [
    {"input": "Square feet: 100 sq ft", "calculation": "100 × 0.092903", "result": "9.29 m²"},
    {"input": "Square feet: 500 sq ft", "calculation": "500 × 0.092903", "result": "46.45 m²"},
  ],

  # ─── Lunar age ──────────────────────────────────────────────────
  'calculators/lunar-age-calculator.json': [
    {"input": "Solar birth date: 1990-05-15", "calculation": "Convert to lunar calendar, compute years", "result": "Lunar age: 35 (adds ~1 year to solar age)"},
    {"input": "Solar birth date: 2000-01-01", "calculation": "Convert to lunar calendar, compute years", "result": "Lunar age: 27 (lunar year starts later)"},
  ],

  # ─── PDF tools ──────────────────────────────────────────────────
  'pdf-tools/pdf-compressor.json': [
    {"input": "File: report.pdf (15 MB)", "calculation": "Compress at 70% quality", "result": "report-compressed.pdf (4.2 MB, -72%)"},
    {"input": "File: scan.pdf (8 MB)", "calculation": "Compress at 50% quality", "result": "scan-compressed.pdf (2.1 MB, -74%)"},
  ],
  'pdf-tools/pdf-rotator.json': [
    {"input": "File: invoice.pdf, rotate 90°", "calculation": "Rotate all pages clockwise 90°", "result": "invoice-rotated.pdf (all pages 90° CW)"},
    {"input": "File: scan.pdf, page 3 → 180°", "calculation": "Rotate only page 3 by 180°", "result": "scan-rotated.pdf (page 3 flipped)"},
  ],
  'pdf-tools/pdf-split-merge.json': [
    {"input": "File: book.pdf (300 pages)", "calculation": "Split into 3 parts of 100 pages", "result": "book-part1.pdf, book-part2.pdf, book-part3.pdf"},
    {"input": "Files: a.pdf + b.pdf + c.pdf", "calculation": "Merge in order A→B→C", "result": "merged.pdf (combined document)"},
  ],
  'pdf-tools/pdf-text-extractor.json': [
    {"input": "File: contract.pdf (12 pages)", "calculation": "Extract all text layers", "result": "contract.txt (complete text, 3,420 words)"},
    {"input": "File: form.pdf (1 page)", "calculation": "Extract form field values", "result": "form.txt (all field names + values)"},
  ],
  'pdf-tools/pdf-to-image.json': [
    {"input": "File: slides.pdf (10 pages)", "calculation": "Convert each page to PNG at 150 DPI", "result": "slides-page-01.png … slides-page-10.png"},
    {"input": "File: letter.pdf (1 page)", "calculation": "Convert to JPG at 200 DPI", "result": "letter.jpg (single high-res image)"},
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
    count = 0
    for rel, ex in EXAMPLES.items():
        p = os.path.join(BASE, 'en', rel)
        add_examples(p, ex)
        count += 1
        print(f'[en] {rel} +{len(ex)} examples')
    print(f'DONE: {count} files updated (en)')