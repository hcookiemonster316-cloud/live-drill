// A walk with the oldest regular (walks.js, journey rec 32) and the playstyle reader (playstyle.js): five guides, four
// stops each at real places, a page with a year at every stop, the third stop opens a hook and the fourth waits for the
// next shift and pays it; the last stop offers the save's own styles (and only those) with their own answers and
// payoffs. The story-side playstyle reader sees builds, hybrids, community builders and explorers.
const url = require('url'), path = require('path'), fs = require('fs');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const WK = await mod('walks.js'), PS = await mod('playstyle.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js'), { HOOKS } = await mod('cliff.js');
  const SRC = ['data.js', 'people2.js', 'world.js', 'game.js'].map((f) => fs.readFileSync(path.resolve(__dirname, '../academy/' + f), 'utf8')).join(' ');
  for (const d in WK.WALKS) { const w = WK.WALKS[d]; if (w.stops.length !== 4) errs.push(d + ': four stops'); if (!HOOKS['wk' + d]) errs.push(d + ': no hook'); if (!THREADS[w.who]) errs.push(d + ': no guide ' + w.who);
    w.stops.forEach((s) => { if (SRC.indexOf("'" + s[0] + "'") < 0) errs.push(s[0] + ' is not a place'); if (!/\b(18|19|20)\d\d\b/.test(s[3]) && s !== w.stops[2]) errs.push(d + ': a page with no year: ' + s[2]); });
    ['talker', 'observer', 'book', 'driver', 'community', 'explorer'].forEach((k) => { if (!w.st[k]) errs.push(d + ': nothing for ' + k); }); }
  // the reader
  if (PS.styles({ build: 'talker' }).join() !== 'talker') errs.push('a talker'); if (PS.styles({ build: 'book', buildHy: 'book+observer' }).join() !== 'book,observer') errs.push('a hybrid: ' + PS.styles({ build: 'book', buildHy: 'book+observer' }));
  if (!PS.has({ npc: { a: 3, b: 3, c: 4, d: 5, e: 3, f: 6 } }, 'community')) errs.push('a community builder'); if (!PS.has({ discLog: new Array(25).fill({}) }, 'explorer')) errs.push('an explorer'); if (PS.styles({}).length) errs.push('a fresh save has a style');
  // a walk in Riverside, played: an observer and explorer
  const S = { stat: { shifts: 3 }, thDone: {}, build: 'observer', discLog: new Array(30).fill({}), npc: {} }, out = { award: 0, open: [], ev: [] }, C = { list: [], add: (c) => C.list.push(c) }; let opts = null, pick = 0;
  const H = { S, W: () => ({ did: 2, lots: WK.WALKS[2].stops.map((s, i) => ({ name: s[0], door: [i * 4, 3] })) }), cues: () => C, award: (n) => { out.award += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: () => {}, beat: (f) => f(),
    arcs: { hooks: { open: (k) => { out.open.push(k); return HOOKS[k].q; }, event: (e) => { out.ev.push(e); return ['answered']; } } }, dialogue: (lines, done) => { const ch = lines.find((l) => l[0] === 'choice'); opts = ch ? ch[1] : null; if (ch && ch[1][pick].fx) ch[1][pick].fx(); done(); } };
  const I = WK.installWalks(H); I.tick(); if (C.list.length) errs.push('a cue before asking');
  if (!THREADS.hal.filter(() => true).some((x) => x.k === 'walk')) errs.push('Hal does not offer the walk');
  S.thDone['hal:walk'] = 3; const take = () => { I.tick(); const c = C.list.pop(); if (c) c.act(); return c; };
  for (let i = 0; i < 3; i++) if (!take()) errs.push('no cue for stop ' + (i + 1));
  if (out.open.indexOf('wk2') < 0) errs.push('the third stop opened no hook'); if (!LORE.some((e) => e.id === WK.pageId(2, 1)) || !S.lore['chr:' + WK.pageId(2, 2)]) errs.push('the stops gave no pages');
  I.tick(); if (C.list.length) errs.push('the last stop the same shift');
  S.stat.shifts = 4; pick = 1; const a0 = out.award, ins0 = S.insight || 0; if (!take()) errs.push('no last stop next shift'); else {
    const t = opts.map((o) => o.t); if (t.length !== 3 || !/Look closer/.test(t[1]) || !/tourists/.test(t[2])) errs.push('the last stop does not offer the save\'s styles: ' + t); if (t.some((x) => /HQ\?|meet around/.test(x))) errs.push('another style\'s option shown');
    if (out.ev.indexOf('walk:2') < 0) errs.push('the last stop did not pay the hook'); if ((S.insight || 0) - ins0 !== 2 || out.award - a0 !== 30) errs.push('the observer\'s payoff: insight ' + S.insight + ', RP ' + (out.award - a0)); }
  I.tick(); if (C.list.length) errs.push('the walk came back');
  if (THREADS.hal.filter(() => true).some((x) => x.k === 'walk')) errs.push('Hal offers the walk again');
  if (errs.length) { console.log('FAIL twalks\n - ' + errs.join('\n - ')); process.exit(1); } console.log('twalks: five walks, a hook kept overnight, the last stop knows your style'); console.log('no errors');
})().catch((e) => { console.log('FAIL twalks', e); process.exit(1); });
