// Their evening, your seat (evenings.js): a community builder's invitation is an evening in the host's own room. The
// shift after the invitation, in that district, the host, the person the moment is about and the guests are placed in
// the room; the host greets you by the answer you gave; the moment has four answers of its own (two right, one that
// half works, one slip; similar length, none reused across evenings); each answer pays its own way, opens its hook
// (cliff.js ev_*), and the host answers it the next shift. The slip at fight night goes in your file. Runs without a
// browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const EV = await mod('evenings.js'), RM = await mod('rooms.js'), IN = await mod('interiors.js'), { DISTRICTS, NPCS } = await mod('data.js'), { HOOKS } = await mod('cliff.js'), { REG } = await mod('styletalk.js'), { GROUPS } = await mod('groups.js');
  // the chapel's hall
  { const p = EV.HALL.plan.plan; if (IN.BYNAME[EV.HALL.lot] !== EV.HALL.key || IN.PLANS[EV.HALL.key] !== EV.HALL.plan) errs.push('the chapel hall is not registered');
    if (new Set(p.map((r) => r.length)).size !== 1) errs.push('the hall plan has rows of different lengths'); if ((p.join('').match(/\*/g) || []).length !== EV.HALL.spots.length) errs.push('the hall: spots and * differ'); if (!/D/.test(p[p.length - 1])) errs.push('the hall has no door'); }
  const all = [];
  for (const id in EV.EVE) { const E = EV.EVE[id], h = NPCS.find((n) => n.id === id);
    if (!h || h.d !== E.d) errs.push(id + ': the host is not a regular of district ' + E.d);
    const names = JSON.stringify(DISTRICTS[E.d].lots); if (names.indexOf("'" + E.at + "'") < 0 && names.indexOf('"' + E.at + '"') < 0) errs.push(id + ': no lot named ' + E.at + ' in ' + DISTRICTS[E.d].name);
    if (!GROUPS[+E.grp[0]] || +E.grp[0] !== E.d) errs.push(id + ': its group ' + E.grp + ' is not in its district');
    const reg = REG.find((r) => r[0] === id && r[1] === 'community'); if (!reg) errs.push(id + ': no community talk to invite you'); else if (reg[2].a.join(' ').indexOf(E.at.replace(/^The /, '').split(' ').slice(0, 2).join(' ')) < 0) errs.push(id + ': the invitation does not say where (' + E.at + ')');
    ['w', 'c', 's'].forEach((t) => { if (!E.greet[t]) errs.push(id + ': no greeting for the ' + t + ' answer'); });
    if (E.opts.length !== 4) errs.push(id + ': needs four answers'); const gr = E.opts.map((o) => o[1]);
    if (gr.filter((g) => g === 'good').length < 2 || gr.filter((g) => g === 'slip').length !== 1 || gr.filter((g) => g === 'mixed').length !== 1) errs.push(id + ': answers should be two right, one half right, one slip: ' + gr);
    const len = E.opts.map((o) => o[0].length); if (Math.max(...len) - Math.min(...len) > 8) errs.push(id + ': the answers differ in length too much: ' + len);
    E.opts.forEach((o) => { if (all.indexOf(o[0]) >= 0) errs.push('an answer is reused: ' + o[0]); all.push(o[0]); if (!o[2].length) errs.push(id + ': an answer with no reply'); });
    E.guests.forEach((g) => { if (!/^ev_/.test(g[0]) && !NPCS.find((n) => n.id === g[0])) errs.push(id + ': guest ' + g[0] + ' is not a regular'); if (/^ev_/.test(g[0]) && !(g[4] && g[4].name && g[4].look)) errs.push(id + ': new face ' + g[0] + ' has no name or look'); EV.GRADES.forEach((k) => { if (!g[3][k]) errs.push(id + ': guest ' + g[0] + ' says nothing after a ' + k + ' answer'); }); });
    EV.GRADES.forEach((k) => { if (!E.close[k]) errs.push(id + ': the host does not close a ' + k + ' evening'); });
    const hk = HOOKS['ev_' + id]; if (!hk) errs.push(id + ': no hook'); else { EV.GRADES.forEach((g) => { const q = hk.q({ g }); if (!q || q.length > 190) errs.push(id + ': hook question for ' + g + ' missing or too long'); }); [0, 1, 2, 3].forEach((k) => { if (!hk.a({}, null, { k })) errs.push(id + ': no answer ' + k); }); } }
  // play every answer of every evening
  for (const id in EV.EVE) for (let pick = 0; pick < 4; pick++) { const E = EV.EVE[id];
    const S = { stat: { shifts: 3 }, thDone: { [id + ':sty_community']: 3 }, thR: { [id + ':sty_community']: 'c' }, npc: {}, grp: {}, gzB: [], cond: { standing: 70, file: [] } }, out = { rp: 0, jot: [], lines: [], hk: [], ev: [] };
    const C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, lot = { name: E.at, door: [10, 10], kind: 'x' };
    const H = { S, W: () => ({ did: E.d, lots: [lot] }), cues: () => C, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, d) => { l.forEach((x) => { out.lines.push(x); if (x[0] === 'choice') { const o = x[1][pick]; o.fx(); o.reply.forEach((r) => out.lines.push(r)); } }); d(); },
      arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); return [HOOKS['ev_' + id].a(S, null, out.hk[0][1])]; } } } };
    const n0 = RM.SEATS.length, I = EV.installEvenings(H), seats = () => RM.SEATS.slice(n0).map((f) => f({ key: 'x' }, lot)).filter(Boolean).flat();
    I.tick(); if (seats().length) errs.push(id + ': people are in the room the shift of the invitation'); if (C.list.length) errs.push(id + ': the door cue came the same shift');
    S.stat.shifts = 4; I.tick(); if (!C.list.some((c) => c.id === 'ev_' + id)) errs.push(id + ': no cue at the door the next shift'); if (!out.jot.some((t) => /Tonight/.test(t))) errs.push(id + ': nothing says it\'s tonight');
    const P = seats(); if (P.length !== 2 + E.guests.length) errs.push(id + ': ' + P.length + ' people placed'); if (P.some((p) => !p.look || !p.at || !p.act)) errs.push(id + ': someone placed without a look, a spot or a talk');
    const host = P.find((p) => p.id === id), who = P.find((p) => p.id === E.who.id); who.act.call({ x: 1, y: 1 }); if (out.lines.some((x) => x[0] === 'choice')) errs.push(id + ': the moment plays before the host points you to it');
    host.act.call({ x: 1, y: 1 }); if (!out.lines.some((x) => x[1] === E.greet.c)) errs.push(id + ': the host did not greet the curious answer');
    const rp0 = out.rp; P.filter((p) => p !== host && p !== who && p.id !== 'ev_liu').forEach((p) => p.act.call({ x: 1, y: 1 })); if (out.rp - rp0 !== 5 * E.guests.filter((g) => g[0] !== 'ev_liu').length) errs.push(id + ': the guests\' words paid ' + (out.rp - rp0));
    const rp1 = out.rp; who.act.call({ x: 1, y: 1 }); const g = E.opts[pick][1], s = S.eve[id];
    if (s.k !== pick || s.g !== g) errs.push(id + ' ' + pick + ': the answer was not kept'); const paid = out.rp - rp1; if (paid !== { good: 30, mixed: 20, slip: 5 }[g]) errs.push(id + ' ' + pick + ': paid ' + paid);
    const gv = S.grp[E.d].v[E.grp[1] === 'a' ? 0 : 1]; if (gv !== 50 + { good: 4, mixed: 1, slip: -3 }[g]) errs.push(id + ' ' + pick + ': the group moved to ' + gv);
    if ((g === 'good') !== S.gzB.some((x) => x[0] === E.gz[0])) errs.push(id + ' ' + pick + ': the Gazette story follows the wrong answers');
    if (!out.hk.length || out.hk[0][0] !== 'ev_' + id || out.hk[0][1].k !== pick) errs.push(id + ' ' + pick + ': no hook opened'); if (!out.lines.some((x) => x[1] === E.close[g])) errs.push(id + ' ' + pick + ': the host did not close the evening');
    if ((id === 'reyes' && g === 'slip') !== S.cond.file.length > 0) errs.push(id + ' ' + pick + ': the file entry follows the wrong answer');
    out.lines = []; P.filter((p) => p.id === E.guests[0][0]).forEach((p) => p.act.call({ x: 1, y: 1 })); if (!out.lines.some((x) => x[1] === E.guests[0][3][g])) errs.push(id + ' ' + pick + ': the first guest does not react to the answer');
    I.tick(); if (!seats().length) errs.push(id + ': the room empties the same shift'); if (C.list.some((c) => c.id === 'ev_' + id)) errs.push(id + ': the door cue stays after the evening');
    S.stat.shifts = 5; I.tick(); I.tick(); if (out.ev.filter((e) => e === 'eve:' + id).length !== 1) errs.push(id + ' ' + pick + ': the hook was paid ' + out.ev.length + ' times'); if (!out.jot.some((t) => t.indexOf(HOOKS['ev_' + id].a(S, null, { k: pick })) >= 0)) errs.push(id + ' ' + pick + ': the host\'s answer never came');
    if (seats().length) errs.push(id + ': people still in the room a shift later'); }
  if (errs.length) { console.log('FAIL tevenings\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tevenings: five evenings, four answers each, the room, the hook and the host\'s answer'); console.log('no errors');
})().catch((e) => { console.log('FAIL tevenings', e); process.exit(1); });
