// The crews court you (crewcourt.js): each crew courts styles it could use, asks once, indoors in its district, only
// once its front is moving and it isn't broken; four answers of its own (similar length, none reused, two right, one
// gray, one slip that goes in the file); a report takes a step off the front and IA hears it; the hook opens and your
// FTO answers it the next shift; one scene a shift with the powers and the groups. Runs without a browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const CC = await mod('crewcourt.js'), RM = await mod('rooms.js'), { HOOKS } = await mod('cliff.js'), PS = await mod('playstyle.js'); const all = [], styled = new Set();
  for (const id in CC.CREW) { const C = CC.CREW[id]; C.st.forEach((s) => { styled.add(s); if (!C.notice[s]) errs.push(id + ': nothing noticed for ' + s); if (!PS.STYLE_NAME[s]) errs.push(id + ': no such style ' + s); });
    if (C.opts.length !== 4 || CC.KEYS.some((k) => !C.opts.some((o) => o[1] === k))) errs.push(id + ': four answers, one of each kind');
    const len = C.opts.map((o) => o[0].length); if (Math.max(...len) - Math.min(...len) > 8) errs.push(id + ': answers differ in length: ' + len);
    C.opts.forEach((o) => { if (all.indexOf(o[0]) >= 0) errs.push('reused: ' + o[0]); all.push(o[0]); });
    if (CC.KEYS.some((k) => !C.q[k] || !C.a[k])) errs.push(id + ': a hook question and answer for every answer'); if (!HOOKS['cc_' + id]) errs.push(id + ': no hook in cliff.js'); }
  if (CC.KEYS.map((k) => Object.values(CC.CREW).map((C) => C.opts.findIndex((o) => o[1] === k)).join('')).some((x) => new Set(x).size === 1)) errs.push('an answer kind sits in the same place for every crew');
  ['driver', 'observer', 'talker', 'community', 'book', 'explorer'].forEach((s) => { if (!styled.has(s)) errs.push('no crew courts ' + s); });
  for (const id in CC.CREW) for (const k of CC.KEYS) { const C = CC.CREW[id], lot = { name: C.in, kind: 'x', door: [4, 4] }, st = C.st[0];
    const S = { build: st, stat: { shifts: 5 }, fronts: { [C.d]: { sh: 0, n: 3 } }, ever: { fac: {} }, cond: { standing: 70, file: [] }, pow: { v: {}, sc: {} } }, out = { rp: 0, lines: [], hk: [], ev: [], jot: [], bump: [] };
    globalThis.__pc = { UC: { FR: { bump: (d, n) => out.bump.push([d, n]) } }, enterBuilding: () => {} };
    const C0 = { list: [], add: (c) => C0.list.push(c), drop: (c) => C0.list.splice(C0.list.indexOf(c), 1) };
    const H = { S, W: () => ({ did: C.d, lots: [lot] }), cues: () => C0, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, d) => { l.forEach((x) => { out.lines.push(x); if (x[0] === 'choice') { const o = x[1].find((y, n) => C.opts[n][1] === k); o.fx(); o.reply.forEach((r) => out.lines.push(r)); } }); d(); },
      arcs: { hooks: { open: (h, o) => { out.hk.push([h, o]); return HOOKS[h].q(o); }, event: (e) => { out.ev.push(e); return [HOOKS['cc_' + id].a(S, null, out.hk[0][1])]; } } } };
    const n0 = RM.SEATS.length, I = CC.installCrewCourt(H), seats = () => RM.SEATS.slice(n0).map((f) => f({ key: 'x' }, lot)).filter(Boolean).flat();
    I.tick(); if (C0.list.length) errs.push(id + ': came before its time');
    S.stat.shifts = 8; S.ever.fac[id] = { st: 'broken' }; I.tick(); if (C0.list.length) errs.push(id + ': a broken crew courts nobody'); delete S.ever.fac[id];
    S.pow.sc.ia = { k: 0, sh: 8 }; I.tick(); if (C0.list.length) errs.push(id + ': came on a shift a power already spoke'); S.pow.sc.ia.sh = 2;
    I.tick(); const c = C0.list.find((x) => x.id === 'cc_' + id); if (!c || !/inside/.test(c.label)) { errs.push(id + ': no cue at its door'); continue; }
    const P = seats(); if (P.length !== 1) { errs.push(id + ': go-between not placed'); continue; } P[0].act.call({ x: 1, y: 1 });
    if (!out.lines.some((x) => x[1] === C.notice[st])) errs.push(id + ': the offer does not read your style');
    const s = S.ccr[id]; if (!s || s.k !== k) errs.push(id + ' ' + k + ': answer not kept');
    const fx = { report: -1, listen: -1, slip: 1, refuse: 0 }[k]; if (fx ? !(out.bump.length === 1 && out.bump[0][0] === C.d && out.bump[0][1] === fx) : out.bump.length) errs.push(id + ' ' + k + ': front moved wrong ' + JSON.stringify(out.bump));
    if ((k === 'slip') !== (S.cond.file.length === 1)) errs.push(id + ' ' + k + ': file entry wrong'); if (k === 'slip' && out.rp) errs.push(id + ': a slip paid RP'); if ((S.pow.v.ia > 50) !== (k === 'report' || k === 'refuse')) errs.push(id + ' ' + k + ': IA standing ' + S.pow.v.ia);
    if (!out.hk.length || out.hk[0][0] !== 'cc_' + id) errs.push(id + ': no hook');
    I.tick(); if (C0.list.length) errs.push(id + ': the cue stays after'); if (!seats().length) errs.push(id + ': gone the same shift');
    S.stat.shifts = 9; I.tick(); I.tick(); if (out.ev.length !== 1) errs.push(id + ' ' + k + ': hook paid ' + out.ev.length + ' times'); if (!out.jot.some((t) => t.indexOf(C.a[k]) >= 0)) errs.push(id + ' ' + k + ': the answer never came');
    if (seats().length) errs.push(id + ': still there a shift later'); }
  // a style no crew in this district wants: nobody comes
  { const S = { build: 'talker', stat: { shifts: 9 }, fronts: { 3: { sh: 0 } }, ever: { fac: {} }, pow: { v: {}, sc: {} } }, C0 = { list: [], add: (c) => C0.list.push(c), drop: () => {} };
    const I = CC.installCrewCourt({ S, W: () => ({ did: 3, lots: [{ name: CC.CREW.spool.in, door: [1, 1] }] }), cues: () => C0, saveS: () => {} }); I.tick(); if (C0.list.length) errs.push('the Spool Men courted a talker'); }
  if (errs.length) { console.log('FAIL tcrewcourt\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tcrewcourt: five crews court the styles they could use, from the wrong side'); console.log('no errors');
})().catch((e) => { console.log('FAIL tcrewcourt', e); process.exit(1); });
