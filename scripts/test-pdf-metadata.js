// Properly verify that clearing metadata preserves the page content,
// using pdf.js to extract real text rather than grepping compressed bytes.
const { PDFDocument, StandardFonts } = require('pdf-lib');
const zlib = require('zlib');

async function extractText(bytes) {
  const pdfjs = require('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useSystemFonts: false }).promise;
  let out = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    out.push(content.items.map(i => i.str).join('').trim());
  }
  await doc.destroy();
  return { pages: doc.numPages, text: out };
}

(async () => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < 3; i++) {
    const page = doc.addPage([300, 200]);
    page.drawText(`page ${i + 1} marker`, { x: 20, y: 100, size: 18, font });
  }
  doc.setTitle('Project Falcon Budget Q3');
  doc.setAuthor('J. Smith');
  doc.setSubject('Internal draft');
  doc.setKeywords(['pending-litigation']);
  doc.setCreator('Microsoft Word 2019');

  const dirty = await doc.save();

  const reloaded = await PDFDocument.load(dirty);
  reloaded.setTitle('');
  reloaded.setAuthor('');
  reloaded.setSubject('');
  reloaded.setKeywords([]);
  reloaded.setCreator('');
  reloaded.setProducer('');
  const clean = await reloaded.save();

  const before = await extractText(dirty);
  const after = await extractText(clean);

  console.log('before: pages=' + before.pages + ' text=' + JSON.stringify(before.text));
  console.log('after : pages=' + after.pages + ' text=' + JSON.stringify(after.text));

  const samePages = before.pages === after.pages;
  const sameText = JSON.stringify(before.text) === JSON.stringify(after.text);

  console.log('\npage count preserved : ' + (samePages ? 'PASS' : 'FAIL'));
  console.log('text preserved      : ' + (sameText ? 'PASS' : 'FAIL'));

  const cleanStr = Buffer.from(clean).toString('latin1');
  const leaks = ['Project Falcon Budget Q3', 'J. Smith', 'Internal draft', 'pending-litigation', 'Microsoft Word 2019']
    .filter(s => cleanStr.includes(s));
  console.log('metadata removed    : ' + (leaks.length === 0 ? 'PASS' : 'FAIL -> ' + JSON.stringify(leaks)));
  console.log('pdf-lib producer    : ' + (cleanStr.includes('pdf-lib') ? 'LEAKED' : 'not present'));

  process.exit(samePages && sameText && leaks.length === 0 ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(1); });