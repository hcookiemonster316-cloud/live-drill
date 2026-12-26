// Rooms of their own (rooms.js, owner's call 2026-12-26: inside as well as outside): six rooms with plans of their own
// (equal rows, one search spot per spot line, a door), the heirs' meetings and Ramos's review seat their people in the
// room they're about (heirs.js, redeem.js), and three locked doors: finding the lock sends one word through the pacing
// director, the keyholder's talk opens for any style, and the opened spot pays a page, RP and that regular's trust.
// An explorer who heard the place already finds the door open. Runs without a browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const RM = await mod('rooms.js'), IN = await mod('interiors.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js'), HR = await mod('heirs.js');
  for (const k in RM.ROOMS) { const o = RM.ROOMS[k], p = o.plan.plan; if (IN.BYNAME[o.lot] !== k || IN.PLANS[k] !== o.plan) errs.push(k + ' is not registered for ' + o.lot);
    if (new Set(p.map((r) => r.length)).size !== 1) errs.push(k + ': rows of different lengths'); if ((p.join('').match(/\*/g) || []).length !== o.spots.length) errs.push(k + ': spots and * differ');
    if (!/D/.test(p[p.length - 1])) errs.push(k + ': no door'); if (o.lock && !THREADS[o.who]) errs.push(k + ': its keyholder ' + o.who + ' is not a regular'); if (!IN.STAFF[k]) errs.push(k + ': no staff lines'); }
  ['cobb', 'route', 'mill'].forEach((w) => { const W0 = HR.WRONGS[w]; if (!RM.ROOMS[W0.room] || RM.ROOMS[W0.room].lot !== W0.at) errs.push(w + ': the meeting has no room at ' + W0.at); if (!W0.inNarr) errs.push(w + ': no line for the room'); });
  // the locks
  const S = { stat: { shifts: 4 }, thDone: {}, found: {}, npc: {}, lore: {} }, out = { award: 0, jot: [], beat: [] };
  const H = { S, award: (n) => { out.award += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f, o) => { out.beat.push(o.key); f(); } };
  const I = RM.installRooms(H), keys = (id) => THREADS[id].filter(() => true).map((x) => x.k);
  const built = (key) => { const R0 = { key, secrets: [{ id: 'in:2:' + key + ':7:0', name: 'x', text: 'y' }, { id: 'in:2:' + key + ':7:1', name: 'x', text: 'y' }] }; IN.BUILT.forEach((f) => { try { f(R0, { name: RM.ROOMS[key].lot }); } catch (e) { errs.push('a BUILT hook threw: ' + e.message); } }); return R0; };
  let R0 = built('st3'); if (!/:lock$/.test(R0.secrets[0].id) || !/ASK THE ENGINEER/.test(R0.secrets[0].text)) errs.push('the cistern hatch is not locked at first');
  if (keys('sam').indexOf('rm_st3') >= 0) errs.push('Sam offers the key before you found the hatch');
  S.found[R0.secrets[0].id] = 1; I.tick(); I.tick(); if (out.beat.filter((k) => k === 'rmlst3').length !== 1 || !/Sam/.test(out.jot.join(' '))) errs.push('finding the lock sent no word (or two)');
  if (keys('sam').indexOf('rm_st3') < 0) errs.push('Sam has no talk about the hatch'); const t = THREADS.sam.find((x) => x.k === 'rm_st3'); if (!t || t.r.length !== 3) errs.push('the key talk needs three replies');
  S.thDone['sam:rm_st3'] = 4; I.tick(); if (keys('sam').indexOf('rm_st3') >= 0) errs.push('Sam offers the key twice');
  R0 = built('st3'); if (/:lock$/.test(R0.secrets[0].id)) errs.push('the hatch is still locked after Sam'); const a0 = out.award, n0 = S.npc.sam || 0;
  S.found[R0.secrets[0].id] = 1; I.tick(); if (!S.lore['chr:rm_cistern'] || !LORE.some((e) => e.id === 'rm_cistern') || out.award - a0 !== 20 || S.npc.sam !== n0 + 1) errs.push('the open hatch paid nothing');
  I.tick(); if (out.award - a0 !== 20) errs.push('paid twice');
  // the explorer heard it from Hector: the roof is open from the start
  S.thDone['hector:sty_explorer'] = 3; R0 = built('bottling'); if (/:lock$/.test(R0.secrets[0].id)) errs.push('the explorer found a padlock Hector already told them about');
  R0 = built('clerkofc'); if (!/STAFF ONLY/.test(R0.secrets[0].text)) errs.push('the dumbwaiter is not staff only');
  // people in the room: Claire waits in her front room when her meeting is due, not before
  const S2 = { stat: { shifts: 2 }, thDone: {}, side: {}, flags: {}, heirs: {} }, C = { list: [], add: (c) => C.list.push(c) }; const { MYSTERY } = await mod('epicdata.js');
  const HH = { S: S2, W: () => ({ did: 4, lots: [] }), cues: () => C, award: () => {}, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: () => {}, beat: (f) => f(), dialogue: (l, d) => { const ch = l.find((x) => x[0] === 'choice'); if (ch && ch[1][0].fx) ch[1][0].fx(); d(); }, arcs: { hooks: { open: () => '', event: () => [] } } };
  const before = IN.BUILT.length; HR.installHeirs(HH); const seat = (k) => RM.SEATS.map((f) => f({ key: k }, { name: '' })).filter(Boolean).flat();
  if (seat('cobbhome').some((p) => p.id === 'claire')) errs.push('Claire waits before the Ledger is closed');
  S2.side.ledger5 = MYSTERY.find((m) => m.id === 'ledger5').steps.length; HH.W = () => ({ did: 4, lots: [] }); const HI = HR.installHeirs(HH); HI.tick(); S2.stat.shifts = 3;
  const cl = seat('cobbhome').find((p) => p.id === 'claire'); if (!cl || !cl.look || !cl.at) errs.push('Claire is not in her front room when the meeting is due'); else cl.act.call({ x: 1, y: 1 });
  if (!(S2.heirs.cobb || {}).k) errs.push('talking to Claire in the room is not the meeting');
  if (IN.BUILT.length !== before) errs.push('heirs added a BUILT hook per install');
  // the other family comes back into the room once the meeting sent them: Della at Claire's from the next shift
  if (seat('cobbhome').some((p) => p.id === 'marsh')) errs.push('Della is at the Cobb house the shift of the meeting');
  S2.stat.shifts = 4; const dl = seat('cobbhome').find((p) => p.id === 'marsh'); if (!dl || !dl.look) errs.push('Della is not at Claire\'s the shift after "tell her yourself"');
  else { let said = ''; const d0 = HH.dialogue; HH.dialogue = (l, d) => { said = l[0][1]; d(); }; dl.act.call({ x: 1, y: 1 }); HH.dialogue = d0; if (!/Thursday/.test(said)) errs.push('Della has nothing to say about the coffee'); }
  S2.stat.shifts = 9; if (seat('cobbhome').length) errs.push('the Cobb house is still full long after');
  if (errs.length) { console.log('FAIL trooms\n - ' + errs.join('\n - ')); process.exit(1); } console.log('trooms: six rooms, people in them, three locked doors and their keys'); console.log('no errors');
})().catch((e) => { console.log('FAIL trooms', e); process.exit(1); });
