// Around town (aroundtown.js, journey 77): the Gazette's column has three items a week, one a real hook; reading the
// paper circles it; the place in the ad waits only in its district, one door at a time; four answers written for it
// (similar length, two good); the answer the next shift; an ad nobody circled is replaced the next week; one circled and
// left goes after two weeks. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const AT = await mod('aroundtown.js'), RM = await mod('rooms.js'), { DISTRICTS } = await mod('data.js'), { HOOKS } = await mod('cliff.js');
  const names = (d) => { const n = []; const w = (a) => a.forEach((x) => { if (Array.isArray(x)) n.push(x[1]); else if (x && x.strip) w(x.strip); }); w(DISTRICTS[d].lots); return n; };
  AT.ITEMS.forEach((I, i) => { const len = I.opts.map((o) => o[0].length); if (Math.max(...len) - Math.min(...len) > 8) errs.push(i + ': answers differ in length ' + len); if (I.opts.filter((o) => o[1] === 'good').length !== 2) errs.push(i + ': two good answers');
    if (names(I.d).indexOf(I.at) < 0) errs.push(i + ': no ' + I.at + ' in district ' + I.d); if (!HOOKS['atn_' + i] || I.a.length !== 4) errs.push(i + ': hook'); });
  if (new Set(AT.ITEMS.map((I) => I.d)).size !== 5) errs.push('one hook a district');
  const mk = (did) => { const S = { stat: { shifts: 10 }, flags: {}, trust: {} }, C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { rp: 0, hk: [], ev: [], jot: [] }; let pick = 0;
    const H = { S, W: () => ({ did: T.did, lots: AT.ITEMS.map((I, j) => ({ name: I.at, door: [j * 4, 3] })) }), cues: () => C, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, d) => { l.forEach((x) => { if (x[0] === 'choice') x[1][pick].fx(); }); d(); }, arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); return ['answered']; } } } };
    const T = { S, C, out, H, did, set: (p) => { pick = p; } }, n0 = RM.SEATS.length; T.I = AT.installAround(H); T.seats = (lot) => RM.SEATS.slice(n0).map((f) => f({}, lot)).filter(Boolean).flat(); return T; };
  for (let pick = 0; pick < 4; pick++) { const T = mk(0), { S, C, out, I } = T, c = I.cur(), it = AT.ITEMS[c.i];
    T.did = (it.d + 1) % 5; I.tick(); if (C.list.length) errs.push('a door before the paper was read');
    const html = globalThis.__pcAround((t) => t); if (!html.includes(it.ad) || (html.match(/<span/g) || []).length !== 3) errs.push('the column does not have three items with the ad: ' + html.slice(0, 120)); if (!I.pending()) errs.push('reading the paper did not circle the ad');
    I.tick(); if (C.list.length) errs.push('the ad\'s door opened in another district'); T.did = it.d; C.list.push({ id: 'pw_ia' }); I.tick(); if (C.list.some((x) => x.id === 'atn')) errs.push('a second door while a power waited'); C.list.length = 0;
    I.tick(); const cue = C.list.find((x) => x.id === 'atn'); if (!cue || cue.tag !== it.at) { errs.push('no door at ' + it.at); continue; }
    const p = T.seats({ name: it.at, door: [0, 3] }); if (p.length !== 1) { errs.push('nobody at ' + it.at); continue; } T.set(pick); p[0].act.call({ x: 1, y: 1 });
    if (S.atn.cur.k !== pick || !out.hk.some((h) => h[0] === 'atn_' + c.i)) errs.push('the answer or hook was not kept'); if (C.list.length) errs.push('the door stayed');
    if ((it.opts[pick][1] === 'good') !== ((S.trust[it.d] || 50) > 50)) errs.push('trust and the answer disagree');
    S.stat.shifts += 1; I.tick(); I.tick(); if (out.ev.filter((e) => e === 'atn:' + c.i).length !== 1) errs.push('hook paid ' + out.ev.length + ' times');
    S.stat.shifts = 15; const n2 = I.cur(); if (!n2 || n2.i === c.i) errs.push('the next paper has the same ad'); }
  { const T = mk(0), { S, I } = T, c = I.cur(); S.stat.shifts = 15; if (I.cur().i === c.i && AT.ITEMS.length > 1 && I.cur() === c) errs.push('an unread ad was not replaced the next week'); }
  { const T = mk(0), { S, C, I } = T, c = I.cur(); globalThis.__pcAround((t) => t); S.stat.shifts = 21; I.tick(); if (I.pending()) errs.push('a circled ad stayed past two weeks'); }
  { const S = { stat: { shifts: 3 }, flags: { porchModel: 1 }, elec: { won: 'albright' } }; const col = AT.column(S); if (!col.some((x) => /We call/.test(x[1])) || !col.some((x) => /Albright/.test(x[1]))) errs.push('the column does not carry what you changed'); }
  if (errs.length) { console.log('FAIL taround\n - ' + errs.join('\n - ')); process.exit(1); } console.log('taround: a hook in the Gazette'); console.log('no errors');
})().catch((e) => { console.log('FAIL taround', e); process.exit(1); });
