import re, os, json

with open('lib/component-strings.json', encoding='utf-8') as f:
    d = json.load(f)
en = d['en']

pat = re.compile(r"""_\s*\(\s*[a-zA-Z_][a-zA-Z0-9_]*\s*,\s*'((?:[^'\\]|\\.)*)'\s*\)""", re.S)

def decode(s):
    # decode JS string literal escapes
    out = []
    i = 0
    while i < len(s):
        c = s[i]
        if c == '\\' and i + 1 < len(s):
            n = s[i+1]
            if n == 'u' and i + 5 < len(s):
                try:
                    out.append(chr(int(s[i+2:i+6], 16)))
                    i += 6
                    continue
                except ValueError:
                    pass
            if n == 'n': out.append('\n'); i += 2; continue
            if n == 't': out.append('\t'); i += 2; continue
            if n == "'": out.append("'"); i += 2; continue
            if n == '\\': out.append('\\'); i += 2; continue
            out.append(n); i += 2; continue
        out.append(c); i += 1
    return ''.join(out)

used = set()
for root, dirs, files in os.walk('components'):
    for fn in files:
        if fn.endswith('.tsx'):
            src = open(os.path.join(root, fn), encoding='utf-8').read()
            for m in pat.finditer(src):
                used.add(decode(m.group(1)))

missing = [s for s in sorted(used) if s not in en]
print(f'total used: {len(used)}, missing: {len(missing)}')
for s in missing:
    print(repr(s))
