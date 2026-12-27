// The District 2 election (election.js, journey 51): three campaign events worked in uniform, a few shifts apart and
// indoors, four answers each (similar length, two lawful, two slips in the file); the district's trust (not the player)
// picks the winner the shift after Election Day; the winner moves the Eastside front and makes the Gazette; staying out
// of it all three times pays both groups; the hook is answered by the count. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const EL = await mod('election.js'), RM = await mod('rooms.js'), { HOOKS } = await mod('cliff.js');
  EL.STAGES.forEach((St, n) => { const len = St.opts.map((o) => o[0].length); if (Math.max(...len) - Math.min(...len) > 8) errs.push(n + ': answers differ in length ' + len);
    if (St.opts.filter((o) => o[1] === 'good').length !== 2 || St.opts.some((o) => (o[1] === 'slip') !== !!o[3])) errs.push(n + ': two lawful, two slips in the file'); });
  if (!HOOKS.el_vote) errs.push('no hook');
  for (const [tenants, parents, pick] of [[60, 50, 0], [50, 60, 1], [55, 50, 2], [50, 55, 3]]) {
    const lots = EL.STAGES.map((St, i) => ({ name: St.at, door: [3 + i * 4, 3] })), fr = [];
    const S = { stat: { shifts: 11 }, grp: { 1: { v: [tenants, parents], met: 1 } }, pow: { v: { ia: 50 }, sc: {} }, cond: { standing: 70, file: [] }, gzB: [], ovh: { done: { '1pol': 1 } } };
    globalThis.__pc = { UC: { FR: { bump: (d, k) => fr.push([d, k]) } } };
    const C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { lines: [], hk: [], ev: [] };
    const H = { S, W: () => ({ did: 1, lots }), cues: () => C, award: () => {}, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.lines.push(['jot', t]), beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, d) => { l.forEach((x) => { out.lines.push(x); if (x[0] === 'choice') { const o = x[1][pick]; o.fx(); o.reply.forEach((r) => out.lines.push(r)); } }); d(); },
      arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); return [HOOKS.el_vote.a(S)]; } } } };
    const n0 = RM.SEATS.length, I = EL.installElection(H), seats = (l) => RM.SEATS.slice(n0).map((f) => f({}, l)).filter(Boolean).flat();
    I.tick(); if (C.list.length) errs.push('came before its time');
    for (let n = 0; n < 3; n++) { S.stat.shifts = 12 + n * EL.STAGE_GAP; I.tick(); const cue = C.list.find((c) => c.id === 'elec'); if (!cue || cue.tag !== EL.STAGES[n].at) { errs.push(pick + ': stage ' + n + ' cue ' + (cue && cue.tag)); break; }
      if (seats(lots[(n + 1) % 3]).length) errs.push(pick + ': people at the wrong place in stage ' + n);
      const f = seats(lots[n]); if (f.length !== 2) { errs.push(pick + ': stage ' + n + ' has ' + f.length + ' people'); break; } f[0].act.call({ x: 1, y: 1 });
      if (S.elec.st !== n + 1) errs.push(pick + ': stage ' + n + ' did not move on'); I.tick(); if (C.list.length) errs.push(pick + ': cue stays after stage ' + n);
      S.stat.shifts++; I.tick(); if (n < 2 && C.list.length) errs.push(pick + ': the next event came too soon'); }
    if (pick === 0 && !out.lines.some((x) => /back booth/.test(x[1] || ''))) errs.push('the diner\'s booth is not remembered at the rally');
    const slip = EL.STAGES[0].opts[pick][1] === 'slip'; if (slip !== (S.cond.file.length === 3)) errs.push(pick + ': file ' + S.cond.file.length);
    const want = tenants > parents ? 'beckett' : 'albright'; if (S.elec.won !== want) errs.push(pick + ': ' + S.elec.won + ' won, the district trusted ' + want);
    if (fr.length !== 1 || fr[0][0] !== 1 || fr[0][1] !== EL.RESULT[want].front) errs.push(pick + ': the front ' + JSON.stringify(fr));
    if (!S.gzB.some((z) => z[0] === EL.RESULT[want].gz[0])) errs.push(pick + ': no Gazette for the winner');
    if (!slip && !S.gzB.some((z) => /Kept Out/.test(z[0]))) errs.push(pick + ': staying out of it never made the Gazette'); if (slip && S.gzB.some((z) => /Kept Out/.test(z[0]))) errs.push(pick + ': slips made the Gazette');
    if (out.ev.length !== 1 || out.hk.length !== 1) errs.push(pick + ': hook opened ' + out.hk.length + ', paid ' + out.ev.length);
    S.stat.shifts += 5; I.tick(); I.tick(); if (C.list.length || out.ev.length !== 1) errs.push(pick + ': the election ran twice'); }
  if (errs.length) { console.log('FAIL telection\n - ' + errs.join('\n - ')); process.exit(1); } console.log('telection: three events, equal treatment, the district decides'); console.log('no errors');
})().catch((e) => { console.log('FAIL telection', e); process.exit(1); });
