// Round 198: finds code swallowed by a comment in the middle of a line (it cost three Wounds and the Rite Power talent
// their effect for months). node tools/swallow.mjs [files]; prints nothing when clean.
import fs from 'node:fs';
const files = process.argv.length > 2 ? process.argv.slice(2) : ['index.html', ...fs.readdirSync('tools/models').map((f) => `tools/models/${f}`)];
const CODE = /\b[\w.]+(\[[^\]]*\])? ?[-+*/|]?= ?[\w('"].*;|\w+\([^)]*\); |\bif \(|\breturn\b.*;|\bconst \w+ =|\bfor \(/; let n = 0;
for (const f of files) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { const m = l.match(/(?<!:)\/\/(.*)$/); if (!m || l.trim().startsWith('//') || !CODE.test(m[1])) return; n++; console.log(`${f}:${i + 1} ${m[1].slice(0, 160)}`); });
process.exitCode = n ? 1 : 0;
