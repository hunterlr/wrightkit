/**
 * Drop the generic suffix from category page titles.
 *
 * app/<lang>/[category]/page.tsx built its title as:
 *
 *   title: `${catTitle} - ${totalTools}`
 *
 * where totalTools is home.totalTools from common.json: "Free online tools",
 * "Herramientas gratuitas en línea", "Kostenlose Online-Tools" and the like.
 * The phrase says nothing about the specific category, so every category page
 * rendered the same words twice:
 *
 *   Herramientas para Desarrolladores - Herramientas gratuitas en línea | WrightKit
 *
 * With the layout template contributing the brand, the category name is the
 * title:
 *
 *   Herramientas para Desarrolladores | WrightKit
 *
 * Both the metadata title and openGraph.title are changed together, so a
 * shared link shows the same headline as the search result. totalTools stays in
 * use as the description fallback, where a generic line is acceptable and helps
 * a category that has no description of its own.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LANGS = ['(en)', 'zh', 'es', 'hi', 'fr', 'de'];

const files = LANGS
  .map((l) => path.join(ROOT, 'app', l, '[category]', 'page.tsx'))
  .filter((f) => fs.existsSync(f));

console.log(`category page files found: ${files.length}\n`);

const PATTERN = /^(\s*)title: `\$\{catTitle\} - \$\{totalTools\}`,$/gm;

let changed = 0;

for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const before = fs.readFileSync(file, 'utf8');
  const hits = (before.match(PATTERN) || []).length;
  const updated = before.replace(PATTERN, '$1title: catTitle,');

  if (updated === before) {
    console.log(`  ${rel}: already uses the category name alone`);
    continue;
  }

  fs.writeFileSync(file, updated, 'utf8');
  changed += hits;
  console.log(`  ${rel}: ${hits} title(s) shortened`);
}

console.log(`\ntitles changed: ${changed}`);

/* ---- confirm totalTools is still referenced, so it is not left dangling ---- */
console.log('\n=== totalTools still in use ===');
for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  const uses = (src.match(/totalTools/g) || []).length;
  const declared = /const totalTools =/.test(src);
  console.log(`  ${path.relative(ROOT, file).replace(/\\/g, '/').padEnd(34)} ${uses} reference(s), declared: ${declared}`);
}