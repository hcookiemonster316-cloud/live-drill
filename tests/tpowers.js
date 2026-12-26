// The powers (powers.js, journey recs 36, 37, 40, 46, 47, 48, 52, 55, 61): IA, the union and the brass, the press and the
// defense bar each have a face, a want, a symbol and a place; each scene has four answers of its own (similar length,
// none reused, at least two right, one slip that goes in the file); the powers pull against each other; a good answer
// earns the secret page; a hook opens and the face answers it next shift; Soto remembers the block party; the case file
// rows show where you stand. Runs without a browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const PW = await mod('powers.js'), RM = await mod('rooms.js'), { HOOKS } = await mod('cliff.js'), { LORE } = await mod('story.js'); const all = [];
  for (const id in PW.POWERS) { const P = PW.POWERS[id]; if (!P.want || !P.symbol || !P.who.every((w) => PW.FACE[w] && PW.FACE[w].look)) errs.push(id + ': a power needs a want, a symbol and faces');
    if (P.opts.length !== 4) errs.push(id + ': four answers'); const g = P.opts.map((o) => o[1]); if (g.filter((x) => x === 'good').length < 2 || g.filter((x) => x === 'slip').length !== 1) errs.push(id + ': at least two right and one slip: ' + g);
    const len = P.opts.map((o) => o[0].length); if (Math.max(...len) - Math.min(...len) > 8) errs.push(id + ': answers differ in length: ' + len);
    P.opts.forEach((o) => { if (all.indexOf(o[0]) >= 0) errs.push('reused: ' + o[0]); all.push(o[0]); if ((o[1] === 'slip') !== !!o[4]) errs.push(id + ': only the slip goes in the file'); });
    const hk = HOOKS['pw_' + id]; if (!hk) errs.push(id + ': no hook'); else [0, 1, 2, 3].forEach((k) => { if (!hk.a({}, null, { k })) errs.push(id + ': no answer ' + k); }); }
  for (const id in PW.POWERS) for (let pick = 0; pick < 4; pick++) { const P = PW.POWERS[id], at = P.at === 'station' ? 'Substation' : P.at === 'diner' ? 'Pelican Diner' : P.at;
    const lot = { name: at, kind: P.at === 'diner' ? 'diner' : 'x', door: [4, 4] }, S = { stat: { shifts: 6, report: 5, reportPerfect: 4 }, mem: { shift: 11 }, clog: [[1000, 3, 'Range day at the academy', 'Patrol HQ', '', '', ''], [1001, 4, 'Man refusing to leave the laundromat', 'Suds City', '', 'talk', 'A', 0], [1003, 5, 'Pursuit and arrest', 'Gas & Go', '', 'enforce', 'B', 1], [1005, 6, 'Lost dog near the park', 'Eastside Dog Park', '', 'talk', 'A', 0], [1007, 11, 'Noise complaint', 'Tonight Bar', '', '', '', 0]], gzB: [['x', 'y']], cond: { standing: 70, file: [] }, eve: { ray: { k: 1 } }, lore: {}, pow: { v: {}, sc: Object.fromEntries(Object.keys(PW.POWERS).filter((k) => k !== id).map((k) => [k, { k: 0, g: 'good', sh: 0, p: 1 }])) } }, out = { rp: 0, lines: [], hk: [], ev: [], jot: [] };
    const C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) };
    const H = { S, W: () => ({ did: 4, lots: [lot] }), cues: () => C, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, d) => { l.forEach((x) => { out.lines.push(x); if (x[0] === 'choice') { const o = x[1][pick]; o.fx(); o.reply.forEach((r) => out.lines.push(r)); } }); d(); },
      arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); return [HOOKS['pw_' + id].a(S, null, out.hk[0][1])]; } } } };
    const n0 = RM.SEATS.length, I = PW.installPowers(H), seats = () => RM.SEATS.slice(n0).map((f) => f({ key: 'x' }, lot)).filter(Boolean).flat();
    I.tick(); if (C.list.length || seats().length) errs.push(id + ': came before its time');
    S.stat.shifts = 12; I.tick(); const c = C.list.find((x) => x.id === 'pw_' + id); if (!c || !/inside/.test(c.label)) { errs.push(id + ': no cue at its door'); continue; }
    I.tick(); if (C.list.length !== 1) errs.push(id + ': more than one power a shift');
    const Pp = seats(); if (Pp.length !== P.who.length) errs.push(id + ': ' + Pp.length + ' faces placed'); Pp[0].act.call({ x: 1, y: 1 });
    const s = S.pow.sc[id], o = P.opts[pick]; if (s.k !== pick) errs.push(id + ' ' + pick + ': answer not kept');
    for (const k in o[3]) if (S.pow.v[k] !== Math.max(0, Math.min(100, 50 + o[3][k]))) errs.push(id + ' ' + pick + ': ' + k + ' standing ' + S.pow.v[k]);
    if ((o[1] === 'slip') !== (S.cond.file.length === 1)) errs.push(id + ' ' + pick + ': file entry wrong');
    const sc = typeof P.secret === 'function' ? P.secret(pick) : P.secret; if ((o[1] === 'good') !== !!S.lore['chr:' + sc.id]) errs.push(id + ' ' + pick + ': the secret follows the wrong answers'); if (o[1] === 'good' && !LORE.some((e) => e.id === sc.id)) errs.push(id + ': secret not on the timeline');
    if (!out.hk.length || out.hk[0][1].k !== pick) errs.push(id + ' ' + pick + ': no hook'); if (id === 'def' && !out.lines.some((x) => /subpoena you, at Ray/.test(x[1]))) errs.push('Soto does not remember the block party');
    if (id === 'ia' && !out.lines.some((x) => /Eastside Dog Park, shift 7/.test(x[1]))) errs.push('IA does not ask about the newest real call from an earlier shift');
    if (id === 'def' && !out.lines.some((x) => /arrest at Gas & Go, shift 6/.test(x[1]))) errs.push('Soto does not ask about your real arrest');
    if ((id === 'ia' || id === 'def') && out.hk[0] && !/(Eastside Dog Park|Gas & Go|Pryor|Quarles|Banfield|Stroud|Corriveau|Ostrow|Treadway|Lusk)/.test(String(out.hk[0][1].w) + HOOKS['pw_' + id].q(out.hk[0][1]))) errs.push(id + ': the hook forgets the call');
    if (!(S.pow.epi || []).length) errs.push(id + ': no finale line after the scene');
    if (!I.rows().some((r) => r.name)) errs.push(id + ': no case file row');
    I.tick(); if (C.list.length) errs.push(id + ': the cue stays after the scene'); if (!seats().length) errs.push(id + ': gone the same shift');
    S.stat.shifts = 13; I.tick(); I.tick(); if (out.ev.length !== 1) errs.push(id + ' ' + pick + ': hook paid ' + out.ev.length + ' times'); if (!out.jot.some((t) => t.indexOf(HOOKS['pw_' + id].a(S, null, out.hk[0][1])) >= 0)) errs.push(id + ' ' + pick + ': the answer never came');
    if (seats().length) errs.push(id + ': still there a shift later'); }
  // no real call to ask about, no IA or defense bar scene: a save with no closed call from an earlier shift waits
  { const S0 = { stat: { shifts: 12, report: 5 }, mem: { shift: 2 }, clog: [[1, 2, 'Noise complaint', 'Tonight Bar', '', '', '', 1]] }; if (PW.POWERS.ia.need(S0) || PW.POWERS.def.need(S0)) errs.push('IA or Soto came with no earlier call to ask about');
    S0.clog.push([2, 1, 'Lost dog near the park', 'Eastside Dog Park', '', '', '', 0]); if (!PW.POWERS.ia.need(S0) || PW.POWERS.def.need(S0)) errs.push('IA needs any earlier call with people; Soto needs an arrest'); }
  // the powers' week (powerturn.js, journey 38 and 41): every five shifts each power you know moves or loses ground; the
  // union and the brass never both move; the week's biggest move runs in the Gazette; standing pays a perk by level
  { const PT = await mod('powerturn.js'), S = { stat: { shifts: 10, reportPerfect: 0 }, cond: { standing: 60, file: [] }, gzB: [], pow: { v: { ia: 72, union: 60, brass: 55, press: 40, def: 50 }, sc: {} } }, v = (k) => S.pow.v[k], met = ['ia', 'union', 'brass', 'press', 'def'], aw = [];
    const H = { W: () => ({ did: 2 }), award: (n) => aw.push(n) };
    if (PT.weekTurn(S, v, met, H)) errs.push('the first look should only set the week');
    if (PT.weekTurn(S, v, met, H)) errs.push('the same week turned twice');
    S.stat.shifts = 15; S.stat.reportPerfect = 1; const t = PT.weekTurn(S, v, met, H); if (!t) errs.push('no turn a week later'); else {
      const mv = Object.fromEntries(t.moves.map((m) => [m.k, m])); if (mv.union.lost || !mv.brass.lost) errs.push('the union thinks better of you and should move, not the brass');
      if (mv.ia.lost || mv.def.lost || !mv.press.lost) errs.push('IA (clean), the defense bar (a report held) move; the press (nothing in the paper) loses ground');
      if (!S.gzB.length) errs.push('the week did not run in the Gazette'); if (S.cond.standing !== 64) errs.push('IA trusts you on a clean week: +4 standing, got ' + S.cond.standing);
      if (aw[0] !== 15) errs.push('the union\'s perk at 58: 15 RP, got ' + aw); }
    S.pow.v.brass = 61; S.cond.file.push({ sev: 1 }); S.stat.shifts = 20; const t2 = PT.weekTurn(S, v, met, H), m2 = Object.fromEntries(t2.moves.map((m) => [m.k, m]));
    if (!m2.union.lost || m2.brass.lost) errs.push('the brass thinks better of you now: it moves and the union doesn\'t'); if (S.cond.standing !== 66) errs.push('after a file entry only the brass pays (+2): ' + S.cond.standing); if (!m2.ia.n) errs.push('IA trusts you: it still moves');
    if (!/step \d of 4/.test(PT.boardLine(S, 'union', 60)) || !/You get/.test(PT.boardLine(S, 'union', 60)) || !/At 58/.test(PT.boardLine(S, 'press', 40))) errs.push('board line: ' + PT.boardLine(S, 'union', 60) + ' | ' + PT.boardLine(S, 'press', 40));
    for (let w = 5; w < 12; w++) { S.stat.shifts = w * 5; PT.weekTurn(S, v, met, H); } if (S.pow.g.ia !== 4 || !/Won/.test(PT.boardLine(S, 'ia', 72))) errs.push('IA\'s goal should be won after four moves: ' + S.pow.g.ia);
    if (!S.gzB.some((x) => x[0] === PT.TRACK.ia.head[0])) errs.push('a goal won makes the Gazette\'s headline');
    if (!S.pow.epi || S.pow.epi.length !== 5 || !/^Won: early review/.test(S.pow.epi.find((x) => x[1] === 'Internal Affairs')[2]) || !/by name/.test(S.pow.epi[0][2])) errs.push('the finale lines for the powers: ' + JSON.stringify(S.pow.epi));
    for (const k in PT.TRACK) if (PT.TRACK[k].steps.length !== 4 || !PT.PERK[k] || PT.PERK[k].length !== 2) errs.push(k + ': four steps and two perks'); }
  // one power a shift, in order, at a shared station: IA first, then the union and the brass
  { const S = { stat: { shifts: 12 }, mem: { shift: 5 }, clog: [[1, 2, 'Noise complaint', 'Tonight Bar', '', '', '', 0]], cond: {}, lore: {} }, C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, H = { S, W: () => ({ did: 1, lots: [{ name: 'Substation', door: [1, 1] }] }), cues: () => C, saveS: () => {} };
    const I = PW.installPowers(H); I.tick(); I.tick(); if (C.list.length !== 1 || C.list[0].id !== 'pw_ia') errs.push('two powers at once, or IA not first: ' + C.list.map((c) => c.id)); }
  if (errs.length) { console.log('FAIL tpowers\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tpowers: four powers, their wants and secrets, the pull between them'); console.log('no errors');
})().catch((e) => { console.log('FAIL tpowers', e); process.exit(1); });
