// Exercise the PdfMetadataRemover end-to-end in a real browser:
// build a PDF with identifying metadata, upload it, clean it, download it.
const { chromium } = require('playwright');
const { PDFDocument, StandardFonts } = require('pdf-lib');
const fs = require('fs');
const path = require('path');
const TMP = 'C:/Users/Administrator/AppData/Local/Temp/opencode';
const IN = path.join(TMP, 'secret-contract.pdf');
const OUT = path.join(TMP, 'cleaned-contract.pdf');

(async () => {
  // Build a source PDF that looks like something you'd actually share.
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([300, 200]);
  page.drawText('page 1 marker', { x: 20, y: 100, size: 14, font });
  doc.setTitle('Project Falcon Budget Q3');
  doc.setAuthor('J. Smith');
  doc.setSubject('Internal draft');
  doc.setKeywords(['pending-litigation']);
  doc.setCreator('Microsoft Word 2019');
  doc.setProducer('wkhtmltopdf');
  fs.writeFileSync(IN, await doc.save());

  let pass = 0, fail = 0;
  const ok = (c, l, e = '') => { if (c) { pass++; console.log('PASS  ' + l); } else { fail++; console.log('FAIL  ' + l + (e ? '  -> ' + e : '')); } };

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));

  await p.goto('http://localhost:4173/pdf-tools/pdf-metadata-remover/', { waitUntil: 'load' });
  await p.waitForTimeout(800);

  await p.locator('input[type="file"]').setInputFiles(IN);
  await p.waitForTimeout(1200);

  const afterScan = await p.locator('body').innerText();
  ok(/Project Falcon Budget Q3/.test(afterScan), 'scan surfaces the detected Title');
  ok(/J\. Smith/.test(afterScan), 'scan surfaces the detected Author');

  await p.getByRole('button', { name: /remove metadata/i }).click();
  await p.waitForTimeout(2500);

  const [download] = await Promise.all([
    p.waitForEvent('download', { timeout: 20000 }),
    p.getByRole('link', { name: /download cleaned/i }).click(),
  ]);
  await download.saveAs(OUT);
  ok(fs.existsSync(OUT), 'cleaned file downloads');

  // Inspect the downloaded bytes independently of the app.
  const bytes = fs.readFileSync(OUT);
  const str = bytes.toString('latin1');
  const must = ['Project Falcon Budget Q3', 'J. Smith', 'Internal draft', 'pending-litigation', 'Microsoft Word 2019', 'wkhtmltopdf'];
  const leaked = must.filter(s => str.includes(s));
  ok(leaked.length === 0, 'no identifying metadata survives in the download', JSON.stringify(leaked));
  ok(!str.includes('pdf-lib'), 'pdf-lib did not re-stamp a producer');

  // Content must be intact.
  const reloaded = await PDFDocument.load(bytes);
  ok(reloaded.getPageCount() === 1, 'page count preserved', String(reloaded.getPageCount()));
  const pdfjs = require('pdfjs-dist/legacy/build/pdf.mjs');
  const doc2 = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  const content = await (await doc2.getPage(1)).getTextContent();
  const text = content.items.map(i => i.str).join('');
  ok(text.includes('page 1 marker'), 'page text preserved', JSON.stringify(text));

  ok(errors.length === 0, 'no uncaught page errors', errors.join(' | '));

  await browser.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });