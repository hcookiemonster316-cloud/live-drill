// A pattern you only half read comes back (graydata.js). No browser: each of the five call-log patterns has a return in
// hooks2's chains that opens only after that pattern ended gray (mixed or a slip) at least two shifts ago and never after a
// good ending; each is set at a real place you can go inside, says its name on the radio when its door goes up, offers
// four answers (two good, one mixed, one slip or mixed) of similar length, ends both ways, runs in the Gazette, and has a
// dramatic question. Then the real hooks2 finish() on a fake host settles one.
const url = require('url'), path = require('path'), fs = require('fs');
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [], G = await mod('graydata.js'), P = await mod('patterns.js'), J = await mod('hooks2.js'), D = await mod('dqdata.js'), data = fs.readFileSync(path.resolve(__dirname, '../academy/data.js'), 'utf8');
  if (G.GRAY.length !== P.PATTERNS.length) errs.push('not one return per pattern');
  G.GRAY.forEach((ch) => { const B = ch.beats[0], id = ch.id; if (!J.CHAINS.includes(ch)) errs.push(id + ' is not a chain'); if (!D.DQ_CHAIN[id]) errs.push(id + ' has no question'); if (!P.PATTERNS.find((p) => p.id === ch.from)) errs.push(id + ' returns from nothing');
    if (data.indexOf("'" + B.at + "'") < 0) errs.push(id + ' is set at ' + B.at + ', not a place'); if (!B.radio || !/Report only\.$/.test(B.radio())) errs.push(id + ' has no name on the radio');
    const mk = (end, sh) => ({ stat: { shifts: 10 }, j12: { ch: { [ch.from]: { n: 2, end, c: [{ k: 0, g: 'good', sh: sh - 1 }, { k: 2, g: end, sh }] } } } });
    if (B.start(mk('good', 5))) errs.push(id + ' opens after a good ending'); if (!B.start(mk('mixed', 8))) errs.push(id + ' does not open after a gray ending'); if (B.start(mk('mixed', 9))) errs.push(id + ' opens the next shift, not two later'); if (B.start({ stat: { shifts: 9 } })) errs.push(id + ' opens with no pattern played');
    const o = B.opts({ c: [] }), g = o.map((x) => x[1]).sort().join(); if (o.length !== 4 || o.filter((x) => x[1] === 'good').length !== 2) errs.push(id + ' answers are not two good and two that miss: ' + g);
    const L0 = o.map((x) => x[0].length); if (Math.max(...L0) > Math.min(...L0) * 1.45) errs.push(id + ' answers differ a lot in length: ' + L0);
    if (!B.end || !B.end.good || !B.end.mixed || !ch.gz) errs.push(id + ' does not end both ways with a Gazette line');
    B.who.forEach((k) => { if (!ch.people[k] || !ch.people[k].look) errs.push(id + ' has nobody for ' + k); }); });
  // the real finish() settles a return: trust, the end, the chain is done
  { const S = { stat: { shifts: 10 }, j12: { ch: { lg2: { n: 2, end: 'mixed', c: [{ k: 0, g: 'good', sh: 6 }, { k: 2, g: 'mixed', sh: 7 }] } } }, trust: {} }, beats = [];
    const X = J.installHooks2({ S, W: () => ({ did: 4, lots: [] }), beat: (f) => beats.push(f), jot: () => {}, award: () => {}, stat: () => {}, saveS: () => {}, buzz: () => {}, sayAs: (id) => id, cues: () => null });
    const ch = G.GRAY.find((c) => c.id === 'gb2'); if (!X.next(ch)) errs.push('gb2 is not ready in the real hooks2'); X.finish(ch, 0); const r = X.st(ch);
    if (r.end !== 'good' || S.trust[4] !== 52) errs.push('finishing gb2 did not settle it: ' + JSON.stringify({ end: r.end, t: S.trust[4] })); if (!(S.gzB || []).some((x) => /Cot to a Key/.test(x[0]))) errs.push('gb2 did not run in the Gazette'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
