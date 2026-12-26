// The long way back (redeem.js): only a cadet with a wrong in the file and standing down meets Ramos at the van, at
// whatever station they work from (any district); a no keeps the offer for later; the ride waits a shift, every answer
// reports the watch (policy) and pays standing; the review waits two more, its three answers each leave their own
// city (the Gazette, Ramos's talk) and the file's own entry; both hooks open and are paid. Runs without a browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const RD = await mod('redeem.js'), { SEATS } = await mod('rooms.js'), { THREADS } = await mod('convo.js'), { HOOKS } = await mod('cliff.js');
  ['rd1', 'rd2'].forEach((k) => { if (!HOOKS[k] || !HOOKS[k].sure) errs.push(k + ' is not a registered hook'); });
  Object.values(RD.RIDE).forEach((o) => { if (!/report|log|property|call/i.test(o.t + o.out)) errs.push('a ride answer that does not report the watch: ' + o.t); });
  const lens = Object.values(RD.REVIEW).map((o) => o.t.length); if (Math.max(...lens) > Math.min(...lens) * 1.6) errs.push('review options differ too much in length: ' + lens);
  for (const pick of Object.keys(RD.REVIEW)) {
    const S = { stat: { shifts: 5 }, cond: { standing: 70, file: [] }, npc: {} }, out = { open: [], ev: [], award: 0 }, C = { list: [], add: (c) => C.list.push(c) }; let choose = 0;
    const H = { S, W: () => ({ did: 3, lots: [{ name: 'Substation', door: [4, 4] }, { name: 'The Lunch Pail', door: [9, 4] }] }), cues: () => C, award: (n) => { out.award += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: () => {}, beat: (f) => f(),
      arcs: { hooks: { open: (k) => { out.open.push(k); return HOOKS[k].q; }, event: (e) => { out.ev.push(e); return ['paid']; } } },
      dialogue: (lines, done) => { const ch = lines.find((l) => l[0] === 'choice'); if (ch) { const o = typeof choose === 'string' ? ch[1].find((x) => x.t === RD.REVIEW[choose].t) : ch[1][choose]; if (o && o.fx) o.fx(); } done(); } };
    const I = RD.installRedeem(H), take = () => { I.tick(); const c = C.list.pop(); if (c) c.act(); return c; };
    I.tick(); if (C.list.length) errs.push('the van came to a clean file');
    S.cond.file.push({ id: 'bribe', kind: 'corruption', sev: 2 }); S.cond.standing = 58; choose = 1; if (!take()) { errs.push('no van for a cadet with a file'); continue; }
    if (S.redeem.st) errs.push('a no started the arc'); I.tick(); if (C.list.length) errs.push('the van came back right after a no');
    S.stat.shifts = 8; choose = 0; if (!take()) errs.push('the offer did not come back'); if (out.open.indexOf('rd1') < 0) errs.push('the offer opened no hook');
    I.tick(); if (C.list.length) errs.push('the ride the same shift');
    S.stat.shifts = 9; const s0 = S.cond.standing; if (!take()) errs.push('no ride next shift'); if (out.ev.indexOf('redeem:1') < 0 || out.open.indexOf('rd2') < 0) errs.push('the ride paid or opened no hook'); if (S.cond.standing <= s0) errs.push('the ride gave no standing');
    S.stat.shifts = 10; I.tick(); if (C.list.length) errs.push('the review one shift after the ride');
    S.stat.shifts = 11; choose = pick; const s1 = S.cond.standing; I.tick(); const rc = C.list.pop(); if (!rc || !/inside/.test(rc.label)) { errs.push('no review cue at the station door'); continue; }
    // the board sits in a side room (rooms.js SEATS): Lt. Croft and Ramos stand in the station's room; talking to either is the review
    const ppl = SEATS.map((f) => f({ key: 'substation' }, { name: 'Substation' })).filter(Boolean).flat(); if (ppl.length !== 2 || ppl.some((p) => !p.at || !p.look)) { errs.push('the board is not in the room'); continue; }
    if (SEATS.map((f) => f({ key: 'diner' }, { name: 'The Lunch Pail' })).filter(Boolean).length) errs.push('the board sat in a diner'); ppl[0].act.call({ x: 3, y: 3 });
    if (S.redeem.rv !== pick || out.ev.indexOf('redeem:2') < 0) errs.push(pick + ': the review did not land'); if (S.cond.standing - s1 !== 6) errs.push(pick + ': standing ' + (S.cond.standing - s1));
    if (!S.cond.file.some((x) => x.id === 'longway' && x.kind === 'record')) errs.push(pick + ': no file entry'); if (!(S.gzB || []).some((g) => g[0] === RD.REVIEW[pick].gz[0])) errs.push(pick + ': no Gazette');
    if (typeof HOOKS.rd2.a !== 'function' || !/board/.test(HOOKS.rd2.a(S))) errs.push('the hook\'s answer does not follow the review');
    const th = THREADS.ramos.filter(() => true).find((x) => x.k === 'rd'); THREADS.ramos._S = S; if (!th || th.a !== RD.REVIEW[pick].line) errs.push(pick + ': Ramos does not talk about it after');
    I.tick(); if (C.list.length) errs.push('the van came back after the review'); }
  if (errs.length) { console.log('FAIL tredeem\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tredeem: an offer, a ride, a review with three outcomes'); console.log('no errors');
})().catch((e) => { console.log('FAIL tredeem', e); process.exit(1); });
