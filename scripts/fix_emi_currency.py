"""Unify EMI calculator example currency across languages.
- hi: keep Indian rupee format (₹ + lakh/crore separators)
- zh: yuan (¥) + standard format
- en/es/fr/de: dollar ($) + US standard format
Only touches the examples[] arrays in finance/emi*.json locale files.
"""
import json, pathlib, re

root = pathlib.Path(r'E:/ai/wrightkit/locales')
files = [
    'finance/emi-calculator.json',
    'finance/credit-card-emi-calculator.json',
    'finance/home-loan-emi-calculator.json',
]

# Convert Indian-style grouped number strings into US standard grouping.
# 50,00,000 -> 500,000 ; 1,04,13,879 -> 1,0413,879? NO -> 10,413,879
def indian_to_standard(s: str) -> str:
    def repl(m):
        raw = m.group(0)
        digits = raw.replace(',', '')
        if len(digits) <= 3:
            return digits
        # group every 3 from the right
        groups = []
        while len(digits) > 3:
            groups.insert(0, digits[-3:])
            digits = digits[:-3]
        groups.insert(0, digits)
        return ','.join(groups)
    # match Indian grouped numbers: digits with comma groups of 2-3
    return re.sub(r'\d{1,3}(?:,\d{2,3})+(?:\.\d+)?', repl, s)

changes = []
for f in files:
    for lang in ['en', 'zh', 'es', 'fr', 'de', 'hi']:
        p = root / lang / f
        if not p.exists():
            continue
        data = json.loads(p.read_text(encoding='utf-8'))
        ex = data.get('examples', [])
        if not ex:
            continue
        new_ex = []
        changed = False
        for e in ex:
            ne = dict(e)
            if lang == 'hi':
                # keep rupee + Indian grouping as-is
                new_ex.append(ne)
                continue
            sym = '¥' if lang == 'zh' else '$'
            for k in ('input', 'calculation', 'result'):
                v = ne.get(k, '')
                if not v:
                    continue
                v2 = v.replace('₹', sym)
                v2 = indian_to_standard(v2)
                if v2 != v:
                    ne[k] = v2
                    changed = True
            new_ex.append(ne)
        if changed:
            data['examples'] = new_ex
            p.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
            changes.append(f'CHANGED {lang}/{f}')
        else:
            changes.append(f'ok {lang}/{f}')

print('\n'.join(changes))
