/**
 * Regenerate locales/<lang>/<category>/index.ts, preserving the existing
 * key order and appending any JSON files that are not yet listed.
 *
 * Usage: node scripts/gen-locale-index.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LANGS = ['en', 'zh', 'es', 'hi', 'fr', 'de'];

function slugToIdent(slug) {
  return '_' + slug.replace(/[^a-zA-Z0-9]+/g, '_');
}

/** Read the key order currently encoded in an existing index.ts. */
function existingOrder(indexPath) {
  if (!fs.existsSync(indexPath)) return [];
  const src = fs.readFileSync(indexPath, 'utf8');
  const order = [];
  // `[ \t]` rather than `\s`, because `\s` also matches newlines and would let
  // the pattern jump across lines.
  const re = /^[ \t]*'([^']+)'\s*:\s*_/gm;
  let m;
  while ((m = re.exec(src)) !== null) order.push(m[1]);
  return order;
}

/** Import statements are sometimes ordered differently from the data object. */
function existingImportOrder(indexPath) {
  if (!fs.existsSync(indexPath)) return [];
  const src = fs.readFileSync(indexPath, 'utf8');
  const order = [];
  const re = /^import\s+\S+\s+from\s+'\.\/([^']+)\.json'/gm;
  let m;
  while ((m = re.exec(src)) !== null) order.push(m[1]);
  return order;
}

function render(keys, importOrder) {
  const imports = importOrder.map(k => `import ${slugToIdent(k)} from './${k}.json'`).join('\n');
  const entries = keys.map(k => `  '${k}': ${slugToIdent(k)},`).join('\n');
  return `// Auto-generated index - do not edit directly\n${imports}\n\nconst data = {\n${entries}\n};\n\nexport default data;\n`;
}

let changedFiles = 0;
let problems = 0;

for (const lang of LANGS) {
  const langDir = path.join(ROOT, 'locales', lang);
  if (!fs.existsSync(langDir)) { console.log(`! missing locales/${lang}`); problems++; continue; }

  for (const cat of fs.readdirSync(langDir)) {
    const catDir = path.join(langDir, cat);
    if (!fs.statSync(catDir).isDirectory()) continue;

    const jsonSlugs = fs.readdirSync(catDir)
      .filter(f => f.endsWith('.json'))
      .map(f => f.replace(/\.json$/, ''))
      .sort();

    const indexPath = path.join(catDir, 'index.ts');
    const prev = existingOrder(indexPath);
    const prevImports = existingImportOrder(indexPath);

    // Keep the established order, then append anything new alphabetically.
    const ordered = [
      ...prev.filter(s => jsonSlugs.includes(s)),
      ...jsonSlugs.filter(s => !prev.includes(s)),
    ];
    const importOrder = [
      ...prevImports.filter(s => jsonSlugs.includes(s)),
      ...jsonSlugs.filter(s => !prevImports.includes(s)),
    ];

    // A listed-but-missing JSON is a real breakage: report it.
    for (const s of prev) {
      if (!jsonSlugs.includes(s)) {
        console.log(`! ${lang}/${cat}: index references missing ${s}.json`);
        problems++;
      }
    }

    const next = render(ordered, importOrder);
    const current = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
    if (next !== current) {
      fs.writeFileSync(indexPath, next, 'utf8');
      changedFiles++;
      const added = ordered.filter(s => !prev.includes(s));
      console.log(`updated locales/${lang}/${cat}/index.ts  (${ordered.length} keys${added.length ? ', +' + added.join(', +') : ''})`);
    }
  }
}

console.log(`\n${changedFiles} index file(s) updated, ${problems} problem(s).`);