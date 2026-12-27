// The Porch Watch could go too far (porchwatch.js, journey rec 39) and the allies court the officer they want: three
// beats a few shifts apart, four answers each written for the scene (similar length, none reused), the drift decides
// the morning after (model, close call, bad night), sending Glen away changes beat two, every ending changes the ally,
// the Gazette and leaves a hook Ruth answers; Ruth reads your style; Captain Hal courts at the marina; one scene a shift.
// Runs without a browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const PO = await mod('porchwatch.js'), RM = await mod('rooms.js'), { HOOKS } = await mod('cliff.js'), seen = [];
  const lenOk = (L, nm) => { const len = L.map((o) => o[0].length); if (Math.max(...len) - Math.min(...len) > 8) errs.push(nm + ': answers differ in length: ' + len); L.forEach((o) => { if (seen.indexOf(o[0]) >= 0) errs.push('reused: ' + o[0]); seen.push(o[0]); }); };
  lenOk(PO.BEATS[0].opts, 'beat 1'); lenOk(PO.BEATS[1].opts.concat([PO.BEATS[1].alt[1]]), 'beat 2'); for (const e in PO.BEATS[2].opts) lenOk(PO.BEATS[2].opts[e], 'morning ' + e); lenOk(PO.HAL.opts, 'Hal');
  for (const n of ['1', '2', '3', 'hal']) if (!HOOKS['pch_' + n]) errs.push('no hook pch_' + n);
  // a run: picks for beats 1 and 2 (and the morning after), the ending it should reach
  const run = (p1, p2, p3, want, style, c30) => { const lot = (n) => ({ name: n, door: [3, 3] }), lots = ['Maple Court', 'Eastside Community Center', 'Riverside Marina'].map(lot);
    const S = { stat: { shifts: 9 }, flags: { ruthWatch: 1 }, build: style || 'observer', trust: {}, gzB: [], ever: {}, c30 }, C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { rp: 0, lines: [], hk: [], ev: [] };
    let did = 1; const picks = [p1, p2, p3];
    const H = { S, W: () => ({ did, lots }), cues: () => C, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.lines.push(['jot', t]), beat: (f) => f(), sayAs: (id) => id,
      dialogue: (l, d) => { l.forEach((x) => { out.lines.push(x); if (x[0] === 'choice') { const o = x[1][picks[S.porch.n]]; o.fx(); o.reply.forEach((r) => out.lines.push(r)); } }); d(); },
      arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); const h = out.hk[out.hk.length - 1]; return [HOOKS[h[0]].a(S, null, h[1])]; } } } };
    const n0 = RM.SEATS.length, I = PO.installPorch(H), seats = (n) => RM.SEATS.slice(n0).map((f) => f({}, lot(n))).filter(Boolean).flat();
    S.stat.shifts = 8; I.tick(); if (C.list.length) errs.push('came before its time');
    for (let b = 0; b < 3; b++) { S.stat.shifts = 9 + b * 3; I.tick(); const c = C.list.find((x) => x.id === 'pch'); if (!c) { errs.push('beat ' + (b + 1) + ': no cue'); return S; }
      I.tick(); if (C.list.length !== 1) errs.push('more than one cue');
      if (b < 2) { const f = seats(PO.BEATS[b].at); if (f.length !== 2) { errs.push('beat ' + (b + 1) + ': ' + f.length + ' people in the room'); return S; } f[1].act.call({ x: 1, y: 1 }); } else c.act();
      if (S.porch.n !== b + 1) { errs.push('beat ' + (b + 1) + ' not kept'); return S; } I.tick(); if (C.list.some((x) => x.id === 'pch')) errs.push('cue stays after beat ' + (b + 1));
      S.stat.shifts++; I.tick(); if (out.ev.length !== b + 1) errs.push('beat ' + (b + 1) + ' hook paid ' + out.ev.length + ' times'); }
    if (S.porch.end !== want) errs.push('picks ' + picks + ' should end ' + want + ', got ' + S.porch.end);
    if (!S.gzB.some((g) => g[0] === PO.BEATS[2].gz[want][0])) errs.push(want + ': no Gazette story');
    if (want === 'model' && (!S.flags.porchModel || S.ever.fac.porch.s < 2)) errs.push('model watch does not raise the ally');
    if (want === 'bad' && p3 !== 1 && (!S.flags.porchGone || S.ever.fac.porch.st !== 'split')) errs.push('bad night does not split the ally');
    if (style === 'observer' && !out.lines.some((x) => x[1] === PO.NOTICE.observer)) errs.push('Ruth does not read your style');
    return Object.assign(S, { out }); };
  run(2, 0, 0, 'model', 'observer'); run(0, 2, 1, 'close', 'community'); const B = run(3, 2, 3, 'bad', 'talker'); if (!B.cond || !B.cond.file.length) errs.push('the bad night\'s slip should go in the file');
  run(2, 2, 1, 'model', 'book', { w: { 1: { t: 'trained' } } }); run(0, 2, 1, 'bad', 'book', { w: { 1: { t: 'loose' } } }); run(2, 2, 1, 'close', 'book'); /* the Eastside watch meeting (city30.js) counts */
  const G = run(1, 0, 0, 'model'); run(1, 3, 1, 'bad'); if (G.porch.glen !== 'out' || !G.out.lines.some((x) => /Glen's bunch/.test(x[1]))) errs.push('sending Glen away should change beat two');
  const G2 = run(1, 2, 0, 'model'); if (G2.porch.glen !== 'warned') errs.push('the warning on the record should replace the defend answer when Glen is out');
  // Hal, and one scene a shift
  { const lots = [{ name: 'Riverside Marina', door: [3, 3] }], S = { stat: { shifts: 10 }, build: 'explorer', ever: {}, pow: { sc: { ia: { sh: 10 } } } }, C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { rp: 0 };
    const H = { S, W: () => ({ did: 2, lots }), cues: () => C, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, sayAs: (x) => x, dialogue: (l, d) => { l.forEach((x) => { if (x[0] === 'choice') x[1][1].fx(); }); d(); } };
    const n0 = RM.SEATS.length, I = PO.installPorch(H); I.tick(); if (C.list.length) errs.push('Hal came on a shift a power already spoke');
    S.stat.shifts = 11; I.tick(); const c = C.list.find((x) => x.id === 'pchh'); if (!c) errs.push('no Hal cue'); else { const f = RM.SEATS.slice(n0).map((g) => g({}, lots[0])).filter(Boolean).flat(); f[0].act.call({ x: 1, y: 1 }); if (!S.hal || !S.hal.fit || out.rp !== 35 || S.ever.fac.coop.s !== 2) errs.push('Hal should court the explorer: ' + JSON.stringify(S.hal) + ' ' + out.rp); } }
  if (errs.length) { console.log('FAIL tporch\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tporch: the watch drifts three ways, Glen out changes it, Hal courts'); console.log('no errors');
})().catch((e) => { console.log('FAIL tporch', e); process.exit(1); });
