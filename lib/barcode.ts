const CODE39: Record<string, string> = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw',
  'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn',
  'G': 'nnnnnwwnw', 'H': 'wnnnnwwnn', 'I': 'nnwnnwwnn', 'J': 'nnnnwwwnn',
  'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww',
  'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn',
  'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn', 'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw',
  'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '$': 'nwnwnwnnn',
  '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn',
};

const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const EAN_G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
const EAN_R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
const EAN_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

export function code39Modules(input: string): string | null {
  const text = input.toUpperCase();
  if (!text || [...text].some(c => !(c in CODE39) || c === '*')) return null;
  const chars = ['*', ...text, '*'];
  let out = '';
  chars.forEach((c, ci) => {
    const pattern = CODE39[c];
    for (let i = 0; i < 9; i++) {
      const width = pattern[i] === 'w' ? 3 : 1;
      // Even indices are bars, odd indices are spaces.
      out += (i % 2 === 0 ? '1' : '0').repeat(width);
    }
    if (ci < chars.length - 1) out += '0';
  });
  return out;
}

export function ean13CheckDigit(twelve: string): number | null {
  if (!/^\d{12}$/.test(twelve)) return null;
  const sum = [...twelve].reduce((acc, d, i) => acc + Number(d) * (i % 2 === 0 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10;
}

export function ean13Modules(input: string): { modules: string; full: string } | null {
  const digits = input.replace(/\D/g, '');
  let twelve: string;
  if (digits.length === 12) twelve = digits;
  else if (digits.length === 13) {
    const check = ean13CheckDigit(digits.slice(0, 12));
    if (check !== Number(digits[12])) return null;
    twelve = digits.slice(0, 12);
  } else return null;

  const check = ean13CheckDigit(twelve)!;
  const full = twelve + check;
  const parity = EAN_PARITY[Number(full[0])];
  let out = '101';
  for (let i = 0; i < 6; i++) {
    const d = Number(full[i + 1]);
    out += parity[i] === 'L' ? EAN_L[d] : EAN_G[d];
  }
  out += '01010';
  for (let i = 0; i < 6; i++) out += EAN_R[Number(full[i + 7])];
  out += '101';
  return { modules: out, full };
}

export function modulesToSvg(modules: string, height: number, scale: number, quietLeft = 10, quietRight = 10): string {
  const barWidth = modules.length * scale;
  const left = quietLeft * scale;
  const width = left + barWidth + quietRight * scale;
  const rects: string[] = [];
  let i = 0;
  while (i < modules.length) {
    if (modules[i] === '1') {
      let run = 1;
      while (i + run < modules.length && modules[i + run] === '1') run++;
      rects.push(`<rect x="${left + i * scale}" y="0" width="${run * scale}" height="${height}"/>`);
      i += run;
    } else i++;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#fff"/><g fill="#000">${rects.join('')}</g></svg>`;
}