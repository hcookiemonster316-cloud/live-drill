// The game counts shifts, calls and grades in S.stat (game.js stat()). A module that reads S.stats instead sees
// nothing, so its gates never open (castbook.js's district casts did this, and the credits' S-rank count). This
// checks no module reads S.stats, and plays a save through castbook's district sheets: met in Eastside, 3 shifts
// opens the flaw, 8 the secret, 12 the turning point.
const url = require('url'), path = require('path'), fs = require('fs');
const dir = path.resolve(__dirname, '../academy');
const mod = (f) => import(url.pathToFileURL(path.join(dir, f)).href);
(async () => { const errs = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) { const t = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = t.match(/\bS\.stats\b(?!\s*\()/g); if (m) errs.push(f + ' reads S.stats (' + m.length + 'x); the game counts in S.stat'); }
  const CB = await mod('castbook.js'), sh = CB.SHEETS.find((s) => s.id === 'vargas');
  if (!sh) errs.push('no Vargas sheet'); else {
    const at = (n) => ({ dmet: { 1: { pick: 'vargasBoard' } }, stat: { d1shifts: n } }), open = (S) => ['want', 'flaw', 'secret', 'arc'].filter((k) => sh[k][1](S));
    const rows = [0, 3, 8, 12].map((n) => [n, open(at(n)).join(',')]); console.log(rows.map((r) => r.join(': ')).join(' | '));
    if (rows[0][1] !== 'want,arc') errs.push('a first meeting opens ' + rows[0][1]);
    if (rows[1][1].indexOf('flaw') < 0) errs.push('3 Eastside shifts do not open the flaw');
    if (rows[2][1].indexOf('secret') < 0) errs.push('8 Eastside shifts do not open the secret');
    const ofc = CB.SHEETS.find((s) => s.id === 'duarte'); if (!ofc || !ofc.arc[1](at(12)) || ofc.arc[1](at(11))) errs.push('an Eastside officer\'s turning point does not open at 12 shifts'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
