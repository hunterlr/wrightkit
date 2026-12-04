// Locate ASCII double quotes that appear *inside* JSON string values.
const fs = require('fs');
const files = [
  'locales/zh/pdf-tools/pdf-metadata-remover.json',
  'locales/zh/health/blood-alcohol-content-calculator.json',
  'locales/zh/developer-tools/json-repair.json',
  'locales/zh/calculators/quadratic-equation-solver.json',
  'locales/zh/hash-tools/bcrypt-generator.json',
];

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  console.log('\n=== ' + f + ' ===');
  // Walk char by char tracking whether we are inside a string.
  let inStr = false, escaped = false;
  const lineOf = (i) => raw.slice(0, i).split('\n').length;
  const suspects = [];
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (inStr) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (c === '"') { inStr = false; continue; }
      // A straight quote in the middle of string content is the bug.
      if (c === '"') suspects.push(i);
    } else {
      if (c === '"') inStr = true;
    }
  }
  if (suspects.length === 0) { console.log('  (parses cleanly)'); continue; }
  for (const i of suspects.slice(0, 12)) {
    const line = lineOf(i);
    const start = Math.max(0, i - 45);
    console.log('  line ' + line + ': ...' + raw.slice(start, i + 45).replace(/\n/g, ' ') + '...');
  }
  console.log('  total: ' + suspects.length);
}