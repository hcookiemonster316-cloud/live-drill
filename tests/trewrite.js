// the rewrite's guard (PLANREWRITE 87, 95, 96): every layer passes the voice lint with no findings, no layer's average
// box got longer than its baseline in REWRITE.md (reading time), and the patch tool refuses a patch that doesn't match
// exactly once. Node only, no browser.
const path = require('path'), fs = require('fs'), os = require('os');
const { read } = require('../tools/dlg-inventory.js'), { lint, LAYER, FILES } = require('../tools/dlg-lint.js'), { apply } = require('../tools/rewrite-apply.js');
const errs = [], rows = read(), w = (t) => t.split(/\s+/).filter(Boolean).length, av = (a) => a.reduce((s, x) => s + w(x.t), 0) / Math.max(1, a.length);
const L = { 1: rows.filter((x) => LAYER[1].test(x.sp)) }; [2, 3, 4].forEach((l) => { L[l] = rows.filter((x) => FILES[l].test(x.f) && !LAYER[1].test(x.sp)); });
const BASE = { all: 14.3, 1: 10.3, 2: 16.9, 3: 16.2, 4: 18.2 }, out = {};
Object.entries(L).forEach(([l, rs]) => { const F = lint(rs); out[l] = { lines: rs.length, findings: F.length, avg: +av(rs).toFixed(2) }; if (F.length) errs.push('layer ' + l + ': ' + F.length + ' lint findings, first: ' + F[0][0] + ' in ' + F[0][1].f + ':' + F[0][1].ln); if (out[l].avg > BASE[l]) errs.push('layer ' + l + ' boxes got longer: ' + out[l].avg + ' > ' + BASE[l]); });
{ const F = lint(rows); out.all = { lines: rows.length, findings: F.length, avg: +av(rows).toFixed(2) }; if (F.length) errs.push(F.length + ' findings across all lines'); if (out.all.avg > BASE.all) errs.push('boxes got longer overall'); }
{ const tmp = path.join(os.tmpdir(), 'rw-bad.json'); fs.writeFileSync(tmp, JSON.stringify([{ f: 'story.js', old: 'a line that is nowhere in the game at all', new: 'x' }])); const log = console.log; console.log = () => {}; const ok = apply(tmp, true); console.log = log; if (ok) errs.push('the patch tool accepted a patch that matches nothing'); }
{ /* every string in every format, outside help screens and quiz data: banned phrases, lecture tails and stock praise
     stay at or under a ceiling (the ones left are natural speech, read and kept; lower it as lines get rewritten) */
  const { readAll } = require('../tools/dlg-inventory.js'), UI = /^(howto|onboard|guide|minigames|path|flashlight|learn|vodata|fadata|ch5data|decide|voacts|touch)\.js$/;
  const F = lint(readAll().filter((x) => !UI.test(x.f)).map((x) => ({ ...x, sp: x.sp || '?' }))).filter((f) => ['banned phrase', 'lecture tail', 'stock praise'].includes(f[0]));
  out.allFormats = F.length; if (F.length > 15) errs.push('all formats: ' + F.length + ' banned phrases, lecture tails or stock praise (ceiling 15), e.g. ' + F[0][1].f + ': ' + F[0][1].t.slice(0, 60)); }
console.log(JSON.stringify(out));
console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); process.exit(errs.length ? 1 : 0);
