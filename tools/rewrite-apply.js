// Rewrite patches (PLANREWRITE 81-84): apply a batch of line rewrites to the game's source. A patch file is JSON:
// [{ "f": "tale_hour.js", "old": "exact old text", "new": "new text", "why": "lint rule or note" }, ...]. Each old text
// must occur exactly once in its file (inside a string), or the whole batch is refused and nothing is written. Ids,
// keys and structure never change: only words. Applied batches are appended to rewrite/applied.log with the date.
// Run: node tools/rewrite-apply.js rewrite/patches/<batch>.json [--dry]
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), A = path.join(ROOT, 'academy');
function apply(file, dry) {
  const P = JSON.parse(fs.readFileSync(file, 'utf8')), src = {}, errs = [];
  P.forEach((p, i) => { const fp = path.join(A, p.f); if (!src[p.f]) { if (!fs.existsSync(fp)) { errs.push(i + ': no file ' + p.f); return; } src[p.f] = fs.readFileSync(fp, 'utf8'); }
    if (!p.old || p.new == null || p.old === p.new) { errs.push(i + ': empty or unchanged'); return; }
    const esc = (t) => t.replace(/\\/g, '\\\\').replace(/'/g, "\\'"); let o = p.old, n = p.new, c = src[p.f].split(o).length - 1;
    if (c === 0) { o = esc(p.old); n = esc(p.new); c = src[p.f].split(o).length - 1; } /* lines written in single-quoted strings */
    if (c !== 1) { errs.push(i + ': ' + p.f + ' has ' + c + ' matches for "' + p.old.slice(0, 50) + '"'); return; }
    src[p.f] = src[p.f].replace(o, () => n); });
  if (errs.length) { console.log('REFUSED ' + file + '\n  ' + errs.join('\n  ')); return false; }
  if (!dry) { Object.entries(src).forEach(([f, t]) => fs.writeFileSync(path.join(A, f), t)); fs.appendFileSync(path.join(ROOT, 'rewrite', 'applied.log'), new Date().toISOString().slice(0, 10) + ' ' + path.basename(file) + ' ' + P.length + ' lines in ' + Object.keys(src).length + ' files\n'); }
  console.log((dry ? 'would apply ' : 'applied ') + P.length + ' rewrites in ' + Object.keys(src).length + ' files'); return true;
}
module.exports = { apply };
if (require.main === module) { const ok = apply(process.argv[2], process.argv.includes('--dry')); process.exit(ok ? 0 : 1); }
