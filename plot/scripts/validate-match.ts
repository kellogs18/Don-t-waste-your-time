// Server-side reference: validate ranked match records exactly as a backend would.
// Usage: npm run validate-match -- match.json [more.json …]
import { readFileSync } from 'node:fs';
import { validateMatch } from '../src/engine/match';

let bad = 0;
for (const file of process.argv.slice(2)) {
  let data: unknown;
  try { data = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { console.log(`${file}: unreadable (${(e as Error).message})`); bad++; continue; }
  for (const [i, rec] of (Array.isArray(data) ? data : [data]).entries()) {
    const v = validateMatch(rec);
    if (v.ok) console.log(`${file}#${i}: valid, score ${v.score}`);
    else { console.log(`${file}#${i}: INVALID: ${v.reason}`); bad++; }
  }
}
process.exit(bad ? 1 : 0);
