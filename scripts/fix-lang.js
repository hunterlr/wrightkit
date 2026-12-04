const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'out');
const zhDir = path.join(outDir, 'zh');

function fixLang(dir) {
  if (!fs.existsSync(dir)) {
    console.log('Directory not found:', dir);
    return;
  }
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let fixed = 0;
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      fixLang(fullPath);
    } else if (entry.name.endsWith('.html')) {
      let content = fs.readFileSync(fullPath, 'utf-8');
      const original = content;
      content = content.replace(/lang="en"/g, 'lang="zh"');
      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf-8');
        fixed++;
      }
    }
  }
  if (fixed > 0) {
    console.log('Fixed', fixed, 'files in', path.relative(outDir, dir));
  }
}

console.log('Fixing lang attributes in ZH pages...');
fixLang(zhDir);
console.log('Done.');
