// The powers' three-case lines (powerline.js, journey 53): each power you have met comes back with three cases, opened by
// standing (50, 58, 64); the face asks where it lives (take it or turn it down), the work waits at a café or diner in
// whatever district you are in, four answers written for that person (similar length, two you can stand behind, slips
// in the file and never paying), a hook the face answers the next shift, a case left three shifts lapses, and the third
// case moves the power's goal and (done right) keeps its first perk paying whatever your standing. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const PL = await mod('powerline.js'), D = await mod('powerlined.js'), RM = await mod('rooms.js'), PT = await mod('powerturn.js'), { HOOKS } = await mod('cliff.js');
  for (const id in D.LINES) D.LINES[id].forEach((C, n) => { const len = C.opts.map((o) => o[0].length), a = [C.take[0].length, C.no[0].length];
    if (Math.max(...len) - Math.min(...len) > 8) errs.push(id + n + ': answers differ in length ' + len); if (Math.abs(a[0] - a[1]) > 8) errs.push(id + n + ': take and turn down differ in length ' + a);
    if (C.opts.filter((o) => o[1] === 'good').length !== 2) errs.push(id + n + ': two answers you can stand behind');
    if (C.opts.some((o) => (o[1] === 'slip') !== !!o[4])) errs.push(id + n + ': a slip goes in the file, and only a slip');
    if (C.opts.some((o) => !/^[A-Z][a-z]+ /.test(o[0]))) errs.push(id + n + ': every answer starts with what you do');
    if (n === 2 && !C.opts.some((o) => o[5] && o[5].ally)) errs.push(id + ': the third case keeps nobody\'s name on a list');
    if (!HOOKS['pl_' + id + n]) errs.push(id + n + ': no hook'); const e = D.HQ[id + n]; if (!e || e.a.length !== 6 || ['good', 'mixed', 'slip', 'ref', 'lapse'].some((g) => !e.q[g])) errs.push(id + n + ': the hook needs a question for each grade and six answers');
    if (!D.PEOPLE[C.with] && C.with !== 'marsh') errs.push(id + n + ': nobody to meet'); if (['cafe', 'diner'].indexOf(C.go) < 0) errs.push(id + n + ': the work happens in a café or a diner (every district has both)'); });
  const LOTS = [{ name: 'Patrol HQ', door: [3, 3] }, { name: 'Night Owl Diner', kind: 'diner', door: [9, 3] }, { name: 'Harbor Café', kind: 'cafe', door: [15, 3] }, { name: 'Public Defender', door: [21, 3] }];
  const run = (id, picks, did) => { const S = { stat: { shifts: 10 }, pow: { v: { ia: 50, union: 50, brass: 50, press: 50, def: 50 }, sc: { [id]: { k: 0, g: 'good', sh: 9 } } }, cond: { standing: 70, file: [] }, gzB: [] };
    const C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { rp: 0, hk: [], ev: [], jot: [] }; let q = picks.slice();
    const H = { S, W: () => ({ did, lots: LOTS }), cues: () => C, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, d) => { l.forEach((x) => { if (x[0] === 'choice') { const o = x[1][q.shift()]; o.fx(); } }); d(); },
      arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); const h = out.hk.find((x) => 'pl:' + x[0].slice(3) === e); return h ? [HOOKS[h[0]].a(S, null, h[1])] : []; } } } };
    const n0 = RM.SEATS.length, I = PL.installPowerLine(H), seats = (lot) => RM.SEATS.slice(n0).map((f) => f({}, lot)).filter(Boolean).flat();
    return { S, C, out, I, seats, H, setPicks: (p) => { q = p.slice(); } }; };
  const lotOf = (k) => LOTS.find((l) => l.kind === k);
  for (const id in D.LINES) for (let pick = 0; pick < 4; pick++) for (const did of [0, 3]) { const T = run(id, [0, pick], did), { S, C, out, I } = T, keys = PL.KEYS[id];
    S.stat.shifts = 9; I.tick(); if (C.list.length) errs.push(id + ': came before the power was met a shift ago');
    S.stat.shifts = 10; for (let n = 0; n < 3; n++) { keys.forEach((k) => { S.pow.v[k] = Math.max(S.pow.v[k], D.BAR[n]); }); I.tick();
      const cue = C.list.find((c) => c.id === 'pl_ask'); if (!cue) { errs.push(id + ' case ' + (n + 1) + ' (district ' + did + '): no ask at shift ' + S.stat.shifts); break; }
      const ask = LOTS.find((l) => l.name === cue.tag), f = T.seats(ask).filter((x) => /^pla_/.test(x.id)); if (!f.length) { errs.push(id + n + ': nobody waiting at ' + cue.tag); break; } T.setPicks([0]); f[0].act.call({ x: 1, y: 1 });
      if (!I.open(id)) { errs.push(id + n + ': taking it opened nothing'); break; } I.tick(); const C2 = D.LINES[id][n];
      if (!C.list.some((c) => c.id === 'pl_task' + id)) errs.push(id + n + ': no door for the work'); if (C.list.some((c) => c.id === 'pl_ask')) errs.push(id + n + ': the ask stayed');
      const before = JSON.stringify(S.pow.v), file0 = S.cond.file.length, p = T.seats(lotOf(C2.go)).filter((x) => /^plt_/.test(x.id)); if (p.length !== 1) { errs.push(id + n + ': ' + p.length + ' people at the ' + C2.go); break; } T.setPicks([pick]); p[0].act.call({ x: 1, y: 1 });
      const o = C2.opts[pick], c = I.state(id).c[n]; if (!c || c.k !== pick || c.st !== 'done') errs.push(id + n + ': the answer was not kept');
      if ((o[1] === 'slip') !== (S.cond.file.length === file0 + 1)) errs.push(id + n + ' ' + pick + ': file entry wrong');
      if (o[1] === 'slip') { const b = JSON.parse(before); for (const k in S.pow.v) if (S.pow.v[k] > b[k]) errs.push(id + n + ' ' + pick + ': a slip raised ' + k); }
      if (!out.hk.some((h) => h[0] === 'pl_' + id + n)) errs.push(id + n + ': no hook opened'); if (C.list.length) errs.push(id + n + ': a cue stayed: ' + C.list.map((x) => x.id));
      I.tick(); if (C.list.length) errs.push(id + n + ': a second case the same shift');
      S.stat.shifts += 1; I.tick(); I.tick(); if (out.ev.filter((e) => e === 'pl:' + id + n).length !== 1) errs.push(id + n + ': hook paid ' + out.ev.filter((e) => e === 'pl:' + id + n).length + ' times');
      if (n === 2) { const fx = o[5] || {}; if (fx.g) for (const k in fx.g) { if (((S.pow.g || {})[k] || 0) !== Math.max(0, fx.g[k])) errs.push(id + ': the climax did not move ' + k + '\'s goal'); }
        if (fx.ally && o[1] === 'good' && !(S.pow.ally || {})[fx.ally]) errs.push(id + ': no name on the list'); if (o[1] === 'slip' && Object.keys(S.pow.ally || {}).length) errs.push(id + ': a slip kept a name on the list');
        if ((o[1] === 'good') !== S.gzB.some((g) => g[0] === D.GZ[id][0])) errs.push(id + ' ' + pick + ': the Gazette and the climax disagree');
        if (!/Their cases: done/.test(((S.pwl || {}).bd || {})[keys[0]] || '')) errs.push(id + ': the board does not show the line done'); }
      S.stat.shifts += 1; }
    if (pick === 0 && did === 0 && I.state(id).n !== 3) errs.push(id + ': the line did not finish'); }
  // turned down, and left three shifts
  { const T = run('ia', [1], 2), { S, C, out, I } = T; I.tick(); const f = T.seats(LOTS[0]).filter((x) => /^pla_/.test(x.id)); f[0].act.call({ x: 1, y: 1 });
    if (I.state('ia').n !== 1 || I.state('ia').c[0].g !== 'ref' || S.pow.v.ia !== 48) errs.push('turning a case down is not a real answer: ' + JSON.stringify(I.state('ia')) + ' ' + S.pow.v.ia);
    if (!out.hk.some((h) => h[0] === 'pl_ia0' && h[1].k === 4)) errs.push('turning it down left no hook'); }
  { const T = run('press', [0], 1), { S, C, out, I } = T; I.tick(); T.seats(LOTS[1]).filter((x) => /^pla_/.test(x.id))[0].act.call({ x: 1, y: 1 });
    S.stat.shifts = 12; I.tick(); if (!I.open('press')) errs.push('lapsed too soon'); S.stat.shifts = 13; I.tick(); if (I.open('press') || I.state('press').c[0].g !== 'lapse') errs.push('a case left three shifts did not go to someone else');
    if (!out.hk.some((h) => h[0] === 'pl_press0' && h[1].k === 5)) errs.push('the lapse left no hook'); if (C.list.some((c) => /^pl_task/.test(c.id))) errs.push('the lapsed case kept its door'); }
  // Soto's office is in one district; anywhere else he is at the diner
  { const T = run('def', [0], 1), { C, I } = T; T.H.W = () => ({ did: 1, lots: LOTS.filter((l) => l.name !== 'Public Defender') }); I.tick(); const c = C.list.find((x) => x.id === 'pl_ask'); if (!c || c.tag !== 'Night Owl Diner') errs.push('Soto\'s case waits only on Justice Row: ' + (c && c.tag)); }
  { const T = run('ia', [0], 0), { C, I } = T; C.list.push({ id: 'pw_ub' }); I.tick(); if (C.list.some((c) => c.id === 'pl_ask')) errs.push('a case asked while another power waited inside'); }
  // another power scene this shift: no ask
  { const T = run('def', [0], 4), { S, C, I } = T; S.cst = { memo: { sh: 10 } }; I.tick(); if (C.list.length) errs.push('a case asked on a shift another power spoke'); }
  // the ally perk: a finished line's first perk pays whatever the standing
  { const S = { stat: { shifts: 5 }, pow: { v: { ia: 20 }, wk: 0, w0: { file: 0, rp: 0, gz: '' }, ally: { ia: 3 } }, cond: { standing: 60, file: [] }, gzB: [] }; const vv = (k) => S.pow.v[k];
    PT.weekTurn(S, vv, ['ia'], { award: () => {} }); if (S.cond.standing !== 62) errs.push('the list did not pay the first perk: ' + S.cond.standing);
    if (!/You get/.test(PT.boardLine(S, 'ia', 20))) errs.push('the board does not show the perk the list pays'); }
  if (errs.length) { console.log('FAIL tpowerline\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tpowerline: four powers, three cases each'); console.log('no errors');
})().catch((e) => { console.log('FAIL tpowerline', e); process.exit(1); });
