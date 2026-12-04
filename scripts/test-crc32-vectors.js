/**
 * Cross-check the CRC-32 table implementation against Node's built-in
 * zlib.crc32, which is the reference the published test vectors come from.
 *
 * Five canonical vectors can pass while a table entry is subtly wrong, so
 * this fuzzes random inputs of every length up to 512 bytes and compares
 * byte for byte.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Recreate the implementation from the component rather than importing it,
// because the component is a .tsx client module.
const src = fs.readFileSync(
  path.resolve(__dirname, '..', 'components', 'calculators', 'Crc32Calculator.tsx'),
  'utf8'
);

const tableStart = src.indexOf('const TABLE');
const fnStart = src.indexOf('export function crc32');
const typeStart = src.indexOf('type Mode');
if (tableStart === -1 || fnStart === -1 || typeStart === -1) {
  console.error('could not locate the implementation in Crc32Calculator.tsx');
  process.exit(1);
}

// Strip the TypeScript-only type annotation and the export keyword, then
// evaluate the exact same source text the component ships.
const body = src.slice(tableStart, fnStart)
  + src.slice(fnStart, typeStart).replace('export function', 'function').replace(
    /function crc32\(bytes: Uint8Array, seed = 0\): number/,
    'function crc32(bytes, seed)'
  );

// eslint-disable-next-line no-eval
const impl = eval(`(function(){ ${body} return crc32; })()`);

let checked = 0;
let mismatches = 0;

function compare(bytes, label) {
  const mine = impl(bytes) >>> 0;
  const theirs = zlib.crc32(Buffer.from(bytes)) >>> 0;
  checked++;
  if (mine !== theirs) {
    mismatches++;
    if (mismatches <= 10) {
      console.log(`  MISMATCH  ${label}`);
      console.log(`    mine   0x${mine.toString(16).toUpperCase().padStart(8, '0')}`);
      console.log(`    zlib   0x${theirs.toString(16).toUpperCase().padStart(8, '0')}`);
    }
  }
}

// Canonical published vectors.
const VECTORS = [
  ['123456789', 0xcbf43926],
  ['', 0x00000000],
  ['a', 0xe8b7be43],
  ['abc', 0x352441c2],
  ['The quick brown fox jumps over the lazy dog', 0x414fa339],
];

console.log('=== canonical vectors ===');
for (const [s, expected] of VECTORS) {
  const bytes = new TextEncoder().encode(s);
  const got = impl(bytes) >>> 0;
  const ok = got === expected;
  if (!ok) mismatches++;
  checked++;
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  "${s.slice(0, 30)}" -> 0x${got.toString(16).toUpperCase().padStart(8, '0')}`);
}

console.log('\n=== random fuzz against zlib.crc32 ===');
for (let len = 0; len <= 512; len++) {
  for (let trial = 0; trial < 3; trial++) {
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
    compare(bytes, `len=${len} trial=${trial}`);
  }
}

// Byte patterns that exercise the table edges: all zeros, all ones, 0xFF runs.
console.log('\n=== edge patterns ===');
for (const fill of [0x00, 0xff, 0x01, 0x80]) {
  for (const len of [1, 2, 3, 255, 256, 257, 1024]) {
    const bytes = new Uint8Array(len).fill(fill);
    compare(bytes, `fill=0x${fill.toString(16)} len=${len}`);
  }
}

console.log(`\nchecked ${checked} vectors, ${mismatches} mismatch(es)`);
process.exit(mismatches ? 1 : 0);