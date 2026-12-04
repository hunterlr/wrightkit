/**
 * Group the built pages whose title still exceeds the 60-character goal.
 *
 * The layout template is now '%s | WrightKit', which leaves 46 characters for
 * the page's own title. Whatever overruns the goal is the title itself being
 * too long, so grouping by page family shows whether the remainder is a
 * handful of long guides or a spread across every tool.
 */
const fs = require('fs');
const path = require('path');

const OUT = path.resolve(__dirname, '..', 'out');

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name === 'index.html') acc.push(p);
  }
  return acc;
}

const decode = (s) => s
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const rows = [];
for (const f of walk(OUT)) {
  const rel = path.relative(OUT, f).replace(/\\/g, '/');
  const html = fs.readFileSync(f, 'utf8');
  const t = decode((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  if (t.length > 60) rows.push({ rel, t, n: t.length });
}

const SUFFIX = ' | WrightKit';
console.log(`titles over 60 characters: ${rows.length}\n`);

// How much of the overrun is the title's own text?
const own = rows.map((r) => ({ ...r, own: r.t.replace(/\s*\|\s*WrightKit\s*$/, '').length }));
const overBudget = own.filter((r) => r.own > 46);
console.log(`  whose own text exceeds the 46-character budget: ${overBudget.length}`);
console.log(`  that exceed it by 5 or more characters:        ${own.filter((r) => r.own > 51).length}`);
console.log(`  overrun distribution: ${own.map((r) => r.n - 60).sort((a, b) => a - b).slice(0, 3).join(',')} .. ${Math.max(...own.map((r) => r.n - 60))}`);

const families = {};
for (const r of rows) {
  const stripped = r.rel.replace(/^(zh|es|hi|fr|de)\//, '');
  const fam = stripped.startsWith('guides/')
    ? 'guides/<slug>'
    : /^[^/]+\/index\.html$/.test(stripped) ? stripped.replace(/index\.html$/, '')
      : /^[^/]+\/[^/]+\/index\.html$/.test(stripped) ? '<category>/<tool>'
        : stripped.replace(/index\.html$/, '') || 'home';
  families[fam] = (families[fam] || 0) + 1;
}

console.log('\n=== grouped by page family ===');
Object.entries(families).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`  ${String(v).padStart(4)}  ${k}`));

console.log('\n=== longest 12 ===');
rows.sort((a, b) => b.n - a.n).slice(0, 12)
  .forEach((r) => console.log(`  ${String(r.n).padStart(3)}  ${r.rel}\n       ${JSON.stringify(r.t)}`));

console.log('\n=== shortest 8: marginal overruns ===');
rows.slice().sort((a, b) => a.n - b.n).slice(0, 8)
  .forEach((r) => console.log(`  ${String(r.n).padStart(3)}  ${r.rel}\n       ${JSON.stringify(r.t)}`));

void SUFFIX;