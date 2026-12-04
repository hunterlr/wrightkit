#!/usr/bin/env python3
"""Fix en examples for 5 calculators with v1 copy-paste garbage (same PEMDAS example in all).
Derive from the translator's example output or fix manually.
"""
import json, os

BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'locales', 'en')

CORRECT = {
    'calculators/age-calculator.json': [
        {"input": "Birth: 1990-03-15, Current: 2026-08-31", "calculation": "2026 − 1990 = 36 years; check if birthday passed (Mar 15 < Aug 31 → yes)", "result": "36 years, 5 months, 16 days"},
        {"input": "Birth: 2000-12-01, Current: 2026-08-31", "calculation": "2026 − 2000 = 26 years; birthday (Dec 1) not yet passed", "result": "25 years, 8 months, 30 days"},
    ],
    'calculators/average-calculator.json': [
        {"input": "Numbers: 15, 22, 30, 45, 18", "calculation": "Sum: 15+22+30+45+18 = 130; Count: 5; 130 ÷ 5 = 26", "result": "Average: 26.0"},
        {"input": "Numbers: 85, 92, 78, 96, 88, 74", "calculation": "Sum: 85+92+78+96+88+74 = 513; Count: 6; 513 ÷ 6 = 85.5", "result": "Average: 85.5"},
    ],
    'calculators/date-calculator.json': [
        {"input": "Start: 2026-01-15, End: 2026-08-31", "calculation": "Days between: 228", "result": "228 days"},
        {"input": "Start: 2026-03-01, End: 2026-03-31", "calculation": "March 1 to March 31 exclusive: 30 days", "result": "30 days"},
    ],
    'calculators/percentage-change-calculator.json': [
        {"input": "Old value: 50, New value: 75", "calculation": "(75 − 50) ÷ 50 × 100 = 25 ÷ 50 × 100 = 50%", "result": "50% increase"},
        {"input": "Old value: 200, New value: 150", "calculation": "(150 − 200) ÷ 200 × 100 = −50 ÷ 200 × 100 = −25%", "result": "25% decrease"},
    ],
    'calculators/scientific-calculator.json': [
        {"input": "Expression: 3.14159 × 10^5", "calculation": "3.14159 × 100000 = 314159", "result": "314159"},
        {"input": "Expression: sin(45°) + √(144)", "calculation": "sin(45°) = 0.7071; √144 = 12; 0.7071 + 12 = 12.7071", "result": "12.7071"},
    ],
}

for rel, examples in CORRECT.items():
    p = os.path.join(BASE, rel)
    d = json.load(open(p, encoding='utf-8'))
    old = d.get('examples', [])
    d['examples'] = examples
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(f"[en] {rel} {len(old)} garbage → {len(examples)} correct examples")

print(f"DONE: {len(CORRECT)} files updated (en)")