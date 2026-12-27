// The county sheriff next door (sheriff.js, journey 58): Sgt. Dekker shares the main story's case from the county side
// and wants the credit; three beats inside (the station, a café briefing, the diner with Della Marsh), each with four
// answers written for that moment (similar length, two good, a slip in the file that never pays), a hook the next
// shift, two shifts between beats, one door at a time, and an end that makes the county a partner (mutual aid pays
// every powers' week, a Gazette brief) or a rival that remembers. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const SH = await mod('sheriff.js'), RM = await mod('rooms.js'), { HOOKS } = await mod('cliff.js');
  SH.BEATS.forEach((B, n) => { const len = B.opts.map((o) => o[0].length); if (Math.max(...len) - Math.min(...len) > 8) errs.push('beat ' + n + ': answers differ in length ' + len);
    if (B.opts.filter((o) => o[1] === 'good').length !== 2 || B.opts.some((o) => (o[1] === 'slip') !== !!o[4])) errs.push('beat ' + n + ': two good, a slip in the file');
    if (!HOOKS['sh_' + (n + 1)] || SH.HQ[n].a.length !== 4) errs.push('beat ' + n + ': hook'); });
  for (const t in SH.SIDE) if (!SH.BEATS[0].set({}, t)[0][1].includes(SH.SIDE[t])) errs.push(t + ': the county side is not said');
  const LOTS = [{ name: 'Substation', door: [3, 3] }, { name: 'Night Owl Diner', kind: 'diner', door: [9, 3] }, { name: 'Harbor Café', kind: 'cafe', door: [15, 3] }];
  for (const picks of [[0, 0, 0], [1, 1, 1], [2, 2, 2], [3, 3, 3], [1, 0, 3]]) { const S = { stat: { shifts: 13 }, pow: { v: {}, sc: {} }, cond: { standing: 70, file: [] }, gzB: [] };
    const C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { rp: 0, hk: [], ev: [] }; let pick = 0;
    const H = { S, W: () => ({ did: 2, lots: LOTS }), cues: () => C, award: (n, w) => { out.rp += n; if (/mutual aid/.test(w)) out.aid = (out.aid || 0) + 1; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: () => {}, beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, d) => { l.forEach((x) => { if (x[0] === 'choice') x[1][pick].fx(); }); d(); },
      arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); const h = out.hk.find((x) => 'sher:' + x[0].slice(3) === e); return h ? [HOOKS[h[0]].a(S, null, h[1])] : []; } } } };
    const n0 = RM.SEATS.length, I = SH.installSheriff(H), seats = (lot) => RM.SEATS.slice(n0).map((f) => f({}, lot)).filter(Boolean).flat();
    I.tick(); if (C.list.length) errs.push('came before shift ' + SH.START);
    S.stat.shifts = SH.START; C.list.push({ id: 'pw_ia' }); I.tick(); if (C.list.some((c) => c.id === 'sher')) errs.push('a second door while a power waited'); C.list.length = 0;
    for (let n = 0; n < 3; n++) { I.tick(); const cue = C.list.find((c) => c.id === 'sher'); if (!cue) { errs.push(picks + ' beat ' + n + ': no door at shift ' + S.stat.shifts); break; }
      const lot = LOTS.find((l) => l.name === cue.tag), f = seats(lot); if ((n === 2) !== (f.length === 2)) errs.push('beat ' + n + ': ' + f.map((x) => x.id)); const v0 = JSON.stringify(S.pow.v), sv = I.state().v, file0 = S.cond.file.length;
      pick = picks[n]; f[f.length - 1].act.call({ x: 1, y: 1 }); const o = SH.BEATS[n].opts[pick];
      if ((o[1] === 'slip') !== (S.cond.file.length === file0 + 1)) errs.push('beat ' + n + ' ' + pick + ': file entry wrong');
      if (o[1] === 'slip') { const b = JSON.parse(v0); for (const k in S.pow.v) if (S.pow.v[k] > (b[k] == null ? 50 : b[k])) errs.push('a slip raised ' + k); if (I.state().v > sv) errs.push('a slip warmed the county'); }
      if (!out.hk.some((h) => h[0] === 'sh_' + (n + 1))) errs.push('beat ' + n + ': no hook'); if (C.list.length) errs.push('beat ' + n + ': the door stayed');
      I.tick(); if (C.list.length) errs.push('two beats in one shift'); S.stat.shifts += 1; I.tick(); if (out.ev.filter((e) => e === 'sher:' + (n + 1)).length !== 1) errs.push('beat ' + n + ': hook paid wrong'); I.tick(); if (C.list.length) errs.push('the next beat came a shift early'); S.stat.shifts += 1; }
    const r = I.state(), good = picks.every((p) => SH.BEATS[0].opts[p][1] === 'good'); if (r.n !== 3 || !r.end) { errs.push(picks + ': no end'); continue; }
    if (good !== (r.end === 'ally')) errs.push(picks + ': ended ' + r.end + ' at ' + r.v); if ((r.end === 'ally') !== S.gzB.some((g) => g[0] === SH.GZ[0])) errs.push(picks + ': the Gazette and the end disagree');
    const a0 = out.aid || 0; for (let i = 0; i < 10; i++) { S.stat.shifts += 1; I.tick(); } if ((r.end === 'ally') !== ((out.aid || 0) - a0 >= 2)) errs.push(picks + ': mutual aid ' + r.end + ' paid ' + ((out.aid || 0) - a0)); }
  if (errs.length) { console.log('FAIL tsheriff\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tsheriff: the county next door, three beats'); console.log('no errors');
})().catch((e) => { console.log('FAIL tsheriff', e); process.exit(1); });
