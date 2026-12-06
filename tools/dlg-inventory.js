// Dialogue inventory for the rewrite (PLANREWRITE 7): every spoken line in the game's modules, counted by file and by
// speaker, with word counts and the longest lines. A line is a [speaker, 'text'] pair in a module's source, the format
// every scene, call, talk and story uses. Run: node tools/dlg-inventory.js [--json out.json] [--speaker id]
// Read-only: it never changes a file. The script export (tools/script-export.js) uses the same reader.
const fs = require('fs'), path = require('path');
const A = path.join(__dirname, '..', 'academy');
const LINE = /\[\s*'([a-z@_][\w@]*)'\s*,\s*'((?:[^'\\]|\\.){2,})'/g; // ['speaker', 'text'
const NOT = new Set(['choice', 'fx', 'q', 'velvetX', 'if', 'unless', 'beat', 'look']);
function read() {
  const out = [];
  for (const f of fs.readdirSync(A).filter((x) => x.endsWith('.js')).sort()) {
    const src = fs.readFileSync(path.join(A, f), 'utf8'); let m; LINE.lastIndex = 0;
    while ((m = LINE.exec(src))) { const sp = m[1], t = m[2].replace(/\\'/g, "'").replace(/\\n/g, ' '); if (NOT.has(sp) || /^[a-z]+:/.test(t) || !/[a-z]/i.test(t) || t.split(' ').length < 2) continue; const ln = src.slice(0, m.index).split('\n').length; out.push({ f, ln, sp, t, w: t.split(/\s+/).length, at: m.index }); }
    const OPT = /\{\s*t:\s*'((?:[^'\\]|\\.){3,})'/g; OPT.lastIndex = 0; const here = out.length; /* the player's choices, said as you */
    while ((m = OPT.exec(src))) { const t = m[1].replace(/\\'/g, "'"); if (!/[a-z]/i.test(t)) continue; out.push({ f, ln: src.slice(0, m.index).split('\n').length, sp: '@opt', t, w: t.split(/\s+/).length, at: m.index }); }
    out.splice(here - 0, 0); out.sort((x, y) => (x.f < y.f ? -1 : x.f > y.f ? 1 : x.at - y.at));
  }
  return out;
}
// everything sentence-like, any format (option banks, rule lines, barks, radio): a wider count for sizing the rewrite
const STR = /'((?:[^'\\]|\\.){12,})'|"((?:[^"\\]|\\.){12,})"/g;
function readAll() { const out = [];
  for (const f of fs.readdirSync(A).filter((x) => x.endsWith('.js')).sort()) { const src = fs.readFileSync(path.join(A, f), 'utf8'); let m; STR.lastIndex = 0;
    while ((m = STR.exec(src))) { const t = (m[1] || m[2]).replace(/\\'/g, "'"); if (!/^[A-Z"(¡¿]/.test(t.replace(/^[a-z]:/, '')) || !/[a-z]{2,}.*[.?!"]\s*$/.test(t) || /[<{}=;]|\$\{|https?:/.test(t) || t.split(/\s+/).length < 3) continue; out.push({ f, t, w: t.split(/\s+/).length }); } }
  return out; }
module.exports = { read, readAll };
if (require.main === module) {
  const L = read(), arg = process.argv, sp = arg.includes('--speaker') ? arg[arg.indexOf('--speaker') + 1] : null, rows = sp ? L.filter((x) => x.sp === sp) : L;
  const by = (k) => { const o = {}; rows.forEach((x) => { const g = o[x[k]] || (o[x[k]] = { n: 0, w: 0 }); g.n++; g.w += x.w; }); return Object.entries(o).sort((a, b) => b[1].n - a[1].n); };
  const words = rows.reduce((a, x) => a + x.w, 0);
  console.log('Lines: ' + rows.length + ' · words: ' + words + ' · files: ' + new Set(rows.map((x) => x.f)).size + ' · speakers: ' + new Set(rows.map((x) => x.sp)).size);
  console.log('\nBy file (top 25):'); by('f').slice(0, 25).forEach(([k, v]) => console.log('  ' + k.padEnd(22) + String(v.n).padStart(6) + ' lines ' + String(v.w).padStart(7) + ' words'));
  console.log('\nBy speaker (top 40):'); by('sp').slice(0, 40).forEach(([k, v]) => console.log('  ' + k.padEnd(22) + String(v.n).padStart(6) + ' lines ' + String(v.w).padStart(7) + ' words'));
  const long = rows.filter((x) => x.sp !== 'narr').sort((a, b) => b.w - a.w).slice(0, 10); console.log('\nLongest spoken lines:'); long.forEach((x) => console.log('  ' + x.w + 'w ' + x.f + ':' + x.ln + ' ' + x.sp + ': ' + x.t.slice(0, 90)));
  if (arg.includes('--all')) { const W2 = readAll(); const o = {}; W2.forEach((x) => { o[x.f] = (o[x.f] || 0) + 1; }); console.log('\nAll sentence-like strings: ' + W2.length + ' · words: ' + W2.reduce((a, x) => a + x.w, 0)); Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 20).forEach(([k, v]) => console.log('  ' + k.padEnd(22) + String(v).padStart(6))); }
  if (arg.includes('--json')) { fs.writeFileSync(arg[arg.indexOf('--json') + 1], JSON.stringify(rows)); }
}
