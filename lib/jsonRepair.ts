/**
 * Conservative JSON repair.
 *
 * The guiding rule: only change what is provably illegal in valid JSON.
 * Never drop data to force a successful parse. Every transformation is
 * recorded so the caller can show the user exactly what changed.
 */

export interface RepairResult {
  ok: boolean;
  repaired: string;
  fixes: string[];
  error?: string;
}

const WS = /\s/;

function isDigit(ch: string): boolean {
  return ch >= '0' && ch <= '9';
}

/**
 * Pass 1 — rebuild the document, fixing string-level problems:
 * comments, single-quoted strings, raw control characters, bare keys.
 */
function scan(src: string, fixes: string[]): string {
  let out = '';
  let i = 0;
  const n = src.length;
  let removedComments = 0;
  let convertedQuotes = 0;
  let escapedControls = 0;
  let quotedKeys = 0;

  const bump = (arr: string[], label: string, n2: number) => {
    for (let k = 0; k < n2; k++) arr.push(label);
  };

  while (i < n) {
    const ch = src[i];

    // Line comment
    if (ch === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') i++;
      removedComments++;
      continue;
    }

    // Block comment
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i = Math.min(i + 2, n);
      removedComments++;
      continue;
    }

    // Double-quoted string: escape illegal raw control characters.
    if (ch === '"') {
      out += ch;
      i++;
      while (i < n) {
        const c = src[i];
        if (c === '\\') { out += c + (src[i + 1] ?? ''); i += 2; continue; }
        if (c === '"') { out += c; i++; break; }
        if (c === '\n') { out += '\\n'; i++; escapedControls++; continue; }
        if (c === '\r') { out += '\\r'; i++; escapedControls++; continue; }
        if (c === '\t') { out += '\\t'; i++; escapedControls++; continue; }
        if (c < ' ') { out += '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'); i++; escapedControls++; continue; }
        out += c;
        i++;
      }
      continue;
    }

    // Single-quoted string: convert, escaping any double quote inside.
    if (ch === "'") {
      out += '"';
      i++;
      while (i < n) {
        const c = src[i];
        if (c === '\\') {
          const next = src[i + 1];
          // \' is legal inside a single-quoted JS string but illegal inside a
          // JSON string, so drop the backslash and keep the literal quote.
          if (next === "'") { out += "'"; i += 2; continue; }
          out += c + (next ?? '');
          i += 2;
          continue;
        }
        if (c === "'") { out += '"'; i++; break; }
        if (c === '"') { out += '\\"'; i++; continue; }
        if (c === '\n') { out += '\\n'; i++; escapedControls++; continue; }
        if (c === '\r') { out += '\\r'; i++; escapedControls++; continue; }
        if (c === '\t') { out += '\\t'; i++; escapedControls++; continue; }
        if (c < ' ') { out += '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'); i++; escapedControls++; continue; }
        out += c;
        i++;
      }
      convertedQuotes++;
      continue;
    }

    // Bare identifier used as an object key.
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i;
      while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++;
      const word = src.slice(i, j);
      let k = j;
      while (k < n && WS.test(src[k])) k++;

      const isLiteral = word === 'true' || word === 'false' || word === 'null';
      if (!isLiteral && src[k] === ':') {
        out += `"${word}"`;
        quotedKeys++;
      } else {
        out += word;
      }
      i = j;
      continue;
    }

    out += ch;
    i++;
  }

  bump(fixes, 'Removed comment', removedComments);
  bump(fixes, 'Converted single-quoted string to double quotes', convertedQuotes);
  bump(fixes, 'Escaped raw control character inside a string', escapedControls);
  bump(fixes, 'Quoted a bare object key', quotedKeys);
  return out;
}

/** Index of the next non-whitespace character at or after i, or -1. */
function peek(src: string, i: number): number {
  let j = i;
  while (j < src.length && WS.test(src[j])) j++;
  return j < src.length ? j : -1;
}

/** Consume a double-quoted string starting at i, returning the end index. */
function consumeString(src: string, i: number): number {
  let j = i + 1;
  while (j < src.length) {
    if (src[j] === '\\') { j += 2; continue; }
    if (src[j] === '"') return j + 1;
    j++;
  }
  return src.length;
}

/**
 * Pass 2 — separator-level problems: drop trailing commas and insert the
 * commas that are missing between members or elements.
 */
function fixSeparators(src: string, fixes: string[]): string {
  let out = '';
  let i = 0;
  const n = src.length;
  let removedTrailing = 0;
  let inserted = 0;

  const needCommaAfter = (nextCh: string | undefined): boolean => {
    if (nextCh === undefined) return false;
    return nextCh !== ',' && nextCh !== '}' && nextCh !== ']' && nextCh !== ':';
  };

  while (i < n) {
    const ch = src[i];

    if (WS.test(ch)) { out += ch; i++; continue; }

    if (ch === '"') {
      const end = consumeString(src, i);
      out += src.slice(i, end);
      i = end;
      const ns = peek(src, i);
      if (needCommaAfter(ns === -1 ? undefined : src[ns])) {
        out += ',';
        inserted++;
      }
      continue;
    }

    if (ch === '{' || ch === '[') { out += ch; i++; continue; }

    if (ch === '}' || ch === ']') {
      out += ch;
      i++;
      const ns = peek(src, i);
      if (needCommaAfter(ns === -1 ? undefined : src[ns])) {
        out += ',';
        inserted++;
      }
      continue;
    }

    if (ch === ',') {
      const ns = peek(src, i + 1);
      // A comma immediately before a closing token is illegal — drop it.
      if (ns !== -1 && (src[ns] === '}' || src[ns] === ']')) {
        i = ns;
        removedTrailing++;
        continue;
      }
      out += ch;
      i++;
      continue;
    }

    if (ch === ':') { out += ch; i++; continue; }

    // Numbers and literals are consumed atomically so their internals are
    // never mistaken for a missing separator.
    const numMatch = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(src.slice(i));
    const litMatch = /^(?:true|false|null)/.exec(src.slice(i));
    if (numMatch) {
      out += numMatch[0];
      i += numMatch[0].length;
      const ns = peek(src, i);
      if (needCommaAfter(ns === -1 ? undefined : src[ns])) {
        out += ',';
        inserted++;
      }
      continue;
    }
    if (litMatch) {
      out += litMatch[0];
      i += litMatch[0].length;
      const ns = peek(src, i);
      if (needCommaAfter(ns === -1 ? undefined : src[ns])) {
        out += ',';
        inserted++;
      }
      continue;
    }

    out += ch;
    i++;
  }

  for (let k = 0; k < removedTrailing; k++) fixes.push('Removed trailing comma before a closing bracket');
  for (let k = 0; k < inserted; k++) fixes.push('Inserted a missing comma between values');
  return out;
}

/**
 * If the document is followed by trailing junk, keep only the first
 * complete JSON value.
 */
function trimTrailingJunk(src: string, fixes: string[]): string {
  const trimmed = src.trim();
  if (trimmed === '') return trimmed;

  let depth = 0;
  let inString = false;
  let end = -1;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (inString) {
      if (ch === '\\') { i++; continue; }
      if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') { inString = true; continue; }
    if (ch === '{' || ch === '[') depth++;
    else if (ch === '}' || ch === ']') {
      depth--;
      if (depth === 0) { end = i + 1; break; }
    }
  }

  if (end !== -1 && end < trimmed.length) {
    const junk = trimmed.slice(end).trim();
    if (junk !== '') {
      fixes.push('Removed trailing content after the final closing bracket');
      return trimmed.slice(0, end);
    }
  }
  return trimmed;
}

/** Pretty-print when the result is valid; otherwise return the raw text. */
function format(src: string): string {
  try {
    return JSON.stringify(JSON.parse(src), null, 2);
  } catch {
    return src;
  }
}

export function repairJson(input: string): RepairResult {
  const fixes: string[] = [];

  const src = input.replace(/^\uFEFF/, '');
  if (src.trim() === '') {
    return { ok: false, repaired: '', fixes, error: 'Input is empty.' };
  }

  let working = trimTrailingJunk(src, fixes);
  working = scan(working, fixes);
  working = fixSeparators(working, fixes);

  // The repaired text may still not parse (for example a truncated
  // document). Report that honestly rather than returning a half-result.
  try {
    JSON.parse(working);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      repaired: working,
      fixes,
      error: `Still not valid JSON after repair: ${message}. If the document was truncated, the missing bytes cannot be recovered.`,
    };
  }

  return { ok: true, repaired: format(working), fixes };
}