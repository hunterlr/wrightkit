// Verify bcryptjs against the canonical OpenBSD/jBCrypt test vectors.
const b = require('bcryptjs');

// Canonical vectors: [password, salt, expected hash]
const vectors = [
  ['', '$2a$06$DCq7YPn5Rq63x1Lad4cll.', '$2a$06$DCq7YPn5Rq63x1Lad4cll.TV4S6ytwfsfvkgY8jIucDrjc8deX1s.'],
  ['a', '$2a$06$m0CrhHm10qJ3lXRY.5zDGO', '$2a$06$m0CrhHm10qJ3lXRY.5zDGO3rS2KdeeWLuGmsfGlMfOxih58VYVfxe'],
  ['abc', '$2a$06$If6bvum7DFjUnE9p2uDeDu', '$2a$06$If6bvum7DFjUnE9p2uDeDu0YHzrHM6tf.iqN8.yx.jNN1ILEf7h0i'],
  ['abcdefghijklmnopqrstuvwxyz', '$2a$06$.rCVZVOThsIa97pEDOxvGu', '$2a$06$.rCVZVOThsIa97pEDOxvGuRRgzG64bvtJ0938xuqzv18d3ZpQhstC'],
  ['~!@#$%^&*()      ~!@#$%^&*()PNBFRD', '$2a$06$fPIsBO8qRqkjj273rfaOI.', '$2a$06$fPIsBO8qRqkjj273rfaOI.HtSV9jLDpTbZn782DC6/t7qT67P6FfO'],
];

let allOk = true;
for (const [pw, salt, expected] of vectors) {
  const got = b.hashSync(pw, salt);
  const pass = got === expected;
  allOk = allOk && pass;
  console.log(pass ? 'PASS' : 'FAIL', JSON.stringify(pw).slice(0, 34));
  if (!pass) {
    console.log('  got ' + got);
    console.log('  exp ' + expected);
  }
}

console.log('--- behaviour checks ---');
const h = b.hashSync('secret123', 10);
console.log('hash length 60:', h.length === 60, '(' + h.length + ')');
console.log('prefix $2a$10$:', h.startsWith('$2a$10$'), h.slice(0, 7));
console.log('compare correct password:', b.compareSync('secret123', h));
console.log('compare wrong password:  ', b.compareSync('wrong', h));
const h2 = b.hashSync('secret123', 10);
console.log('random salt differs:      ', h !== h2);

// Timing at higher costs (async, so the event loop can breathe).
(async () => {
  for (const cost of [10, 12]) {
    const t0 = Date.now();
    await b.hash('bench', cost);
    console.log('cost ' + cost + ' took ' + (Date.now() - t0) + 'ms');
  }
  console.log(allOk ? '\nALL VECTORS PASSED' : '\nVECTOR FAILURES');
  process.exit(allOk ? 0 : 1);
})();