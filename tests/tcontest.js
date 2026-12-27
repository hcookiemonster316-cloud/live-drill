// Two powers want the same evidence (contest.js, journey 45): two pieces of evidence, two powers each, four answers
// written for each (similar length, two lawful, two slips that go in the file), the lawful answer costs both powers at
// first and comes round the next shift (a Gazette brief, standing back), a hook answered the next shift. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const CT = await mod('contest.js'), RM = await mod('rooms.js'), { HOOKS } = await mod('cliff.js');
  for (const id in CT.CASES) { const C = CT.CASES[id], len = C.opts.map((o) => o[0].length); if (Math.max(...len) - Math.min(...len) > 8) errs.push(id + ': answers differ in length ' + len);
    if (C.opts.filter((o) => o[1] === 'good').length !== 2 || C.opts.some((o) => (o[1] === 'slip') !== !!o[4])) errs.push(id + ': two lawful, two slips in the file');
    if (!HOOKS['cst_' + id]) errs.push(id + ': no hook'); }
  const CLOG = [[1001, 4, 'Shoplifter detained at Gas & Go', 'Gas & Go', '', '', '', 1]];
  for (const id of ['memo', 'cam']) for (let pick = 0; pick < 4; pick++) {
    const lot = { name: id === 'memo' ? 'County Records Annex' : 'Patrol HQ', door: [3, 3] }, S = { stat: { shifts: 11 }, mem: { shift: 11 }, clog: CLOG, lore: { 'chr:ax_cabinet': 1 }, pow: { v: { press: 50, brass: 50, def: 50, union: 50, ia: 50 }, sc: {} }, cond: { standing: 70, file: [] }, gzB: [] };
    const C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { rp: 0, lines: [], hk: [], ev: [] };
    const H = { S, W: () => ({ did: 1, lots: [lot] }), cues: () => C, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.lines.push(['jot', t]), beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, d) => { l.forEach((x) => { out.lines.push(x); if (x[0] === 'choice') { const o = x[1][pick]; o.fx(); o.reply.forEach((r) => out.lines.push(r)); } }); d(); },
      arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); return [HOOKS[out.hk[0][0]].a(S, null, out.hk[0][1])]; } } } };
    const n0 = RM.SEATS.length, I = CT.installContest(H), seats = () => RM.SEATS.slice(n0).map((f) => f({}, lot)).filter(Boolean).flat();
    I.tick(); if (C.list.length) errs.push(id + ': came before its time');
    S.stat.shifts = 12; I.tick(); if (!C.list.some((c) => c.id === 'cst_' + id)) { errs.push(id + ': no cue at ' + lot.name + ' ' + C.list.map((c) => c.id)); continue; }
    const all = seats(), f = all.filter((x) => x.id !== 'cst_ada'); if ((id === 'memo') !== all.some((x) => x.id === 'cst_ada')) errs.push(id + ': Ms. Ada belongs at her counter for the memo only'); if (f.length !== 2) { errs.push(id + ': ' + f.length + ' faces'); continue; } f[0].act.call({ x: 1, y: 1 });
    const o = CT.CASES[id].opts[pick], r = S.cst[id]; if (!r || r.k !== pick) errs.push(id + ' ' + pick + ': answer not kept');
    if (o[1] === 'good' && !Object.keys(o[2]).filter((k) => k !== 'ia').every((k) => S.pow.v[k] <= 50)) errs.push(id + ': the lawful answer should disappoint both at first');
    if ((o[1] === 'slip') !== (S.cond.file.length === 1)) errs.push(id + ' ' + pick + ': file entry wrong');
    if (id === 'cam' && !out.lines.some((x) => /Gas & Go/.test(x[1] || ''))) errs.push('the video is not from your real arrest');
    I.tick(); if (C.list.length) errs.push(id + ': the cue stays'); const b0 = JSON.stringify(S.pow.v);
    S.stat.shifts = 13; I.tick(); I.tick(); if (out.ev.length !== 1) errs.push(id + ' ' + pick + ': hook paid ' + out.ev.length + ' times');
    if (o[1] === 'good' && (!S.gzB.length || JSON.stringify(S.pow.v) === b0)) errs.push(id + ': the lawful answer never came round'); if (o[1] === 'slip' && S.gzB.length) errs.push(id + ': a slip came round'); }
  if (errs.length) { console.log('FAIL tcontest\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tcontest: two powers, one piece of evidence, logged'); console.log('no errors');
})().catch((e) => { console.log('FAIL tcontest', e); process.exit(1); });
