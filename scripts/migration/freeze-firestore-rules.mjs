#!/usr/bin/env node
/**
 * Writes the «frozen» Firestore rules: every read stays exactly as in firestore.rules, every write is refused.
 * Used for the cutover to Supabase (scripts/migration/cutover.mjs): while the last copy is made nobody can change
 * Firestore, and afterwards the old data stays readable (and restorable, see rollback-to-firestore.mjs) but
 * frozen, so a page of the previous version still open in a browser cannot write where nobody reads any more.
 *
 *   node scripts/migration/freeze-firestore-rules.mjs [in=firestore.rules] [out=firestore.rules]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const READ_OPS = new Set(['read', 'get', 'list']);

/** Index of the ';' ending the statement that starts at `from`, skipping strings and comments. */
function statementEnd(text, from) {
  for (let i = from; i < text.length; i++) {
    const c = text[i];
    if (c === '/' && text[i + 1] === '/') i = text.indexOf('\n', i) === -1 ? text.length : text.indexOf('\n', i);
    else if (c === "'" || c === '"') {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++;
    } else if (c === ';') return i;
  }
  throw new Error('unterminated allow statement');
}

export function freezeRules(source) {
  let out = '';
  let pos = 0;
  const allow = /(^|[^\w])allow\s+([a-z,\s]+?)\s*:/g;
  for (let m; (m = allow.exec(source)); ) {
    const start = m.index + m[1].length;
    if (start < pos) continue;
    // Skip "allow" written inside a comment.
    const lineStart = source.lastIndexOf('\n', start) + 1;
    if (source.slice(lineStart, start).includes('//')) continue;
    const end = statementEnd(source, start);
    const list = m[2].split(',').map((o) => o.trim()).filter(Boolean);
    const reads = list.filter((o) => READ_OPS.has(o));
    const condition = source.slice(m.index + m[0].length, end);
    out += source.slice(pos, start);
    if (reads.length === list.length) out += source.slice(start, end + 1);
    else if (reads.length) out += `allow ${reads.join(', ')}:${condition};`;
    // A statement that grants nothing takes its place: a match block left empty does not compile.
    else out += `allow get: if false; /* frozen: ${list.join(', ')} */`;
    pos = end + 1;
    allow.lastIndex = end + 1;
  }
  const frozen = out + source.slice(pos);
  if (/^\s*allow\s+[^:]*\b(create|update|delete|write)\b/m.test(frozen)) throw new Error('a write rule is left');
  return `// FROZEN for the move to Supabase: reads as before, no writes (scripts/migration/freeze-firestore-rules.mjs).\n${frozen}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [input = 'firestore.rules', output = 'firestore.rules'] = process.argv.slice(2);
  const source = readFileSync(input, 'utf8');
  if (source.startsWith('// FROZEN')) {
    console.log(`${input} is already frozen`);
  } else {
    writeFileSync(output, freezeRules(source));
    console.log(`wrote ${output}`);
  }
}
