// The sergeant's own case (sgtcase.js, journey 86) and the civil matter you say no to (civil.js, journeys 75 and 87),
// both run by hooks2.js: every beat has four answers of similar length (two good, written for it) at a real place in
// its district; nothing opens before the district's first shifts; a door waits only in its district and never beside
// another story's door; each answer is kept, a slip goes in the file, the hook is paid once the next shift; a civil
// matter comes back as a call on the radio only when it wasn't settled; a sergeant's ending changes roll call. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const HK = await mod('hooks2.js'), RM = await mod('rooms.js'), { DISTRICTS } = await mod('data.js'), { HOOKS } = await mod('cliff.js'), { DCAST } = await mod('districts.js');
  const names = (d) => { const n = []; const w = (a) => a.forEach((x) => { if (Array.isArray(x)) n.push(x[1]); else if (x && x.strip) w(x.strip); }); w(DISTRICTS[d].lots); return n; };
  const fakeR = (k) => ({ n: 1, c: [{ k, g: 'good', sh: 0 }] });
  HK.CHAINS.forEach((ch) => ch.beats.forEach((B, n) => { const rs = n === 0 ? [{ n: 0, c: [] }] : [0, 1, 2, 3].map(fakeR).filter((r) => !B.when || B.when(r));
    rs.forEach((r) => { const O = B.opts(r), len = O.map((o) => o[0].length), tag = ch.id + ' beat ' + n + ' (after ' + ((r.c[0] || {}).k) + ')';
      if (O.length !== 4) errs.push(tag + ': four answers'); if (Math.max(...len) - Math.min(...len) > 8) errs.push(tag + ': answers differ in length ' + len);
      if (O.filter((o) => o[1] === 'good').length !== 2) errs.push(tag + ': two good answers'); O.forEach((o) => { if (o[1] === 'slip' && !(o[4] && o[4].what)) errs.push(tag + ': a slip with no file entry'); if (!/^[A-Z][a-z]+/.test(o[0])) errs.push(tag + ': an answer that does not start with what you do: ' + o[0]); });
      const set = B.set({}, r); if (!set.length) errs.push(tag + ': no scene'); if (B.radio && !B.radio(r)) errs.push(tag + ': a call back with no radio line'); });
    (B.street || ch.kind === 'regular' ? [] : ch.d == null ? [0, 1, 2, 3, 4] : [ch.d]).forEach((d) => { /* a regular's case is at their own door (regcase.js): checked in the run below */ const at = typeof B.at === 'function' ? B.at(d) : B.at; if (at !== 'station' && names(d).indexOf(at) < 0) errs.push(ch.id + ': no ' + at + ' in district ' + d); });
    if (B.hq && !HOOKS[HK.hookId(ch, n)]) errs.push(ch.id + ' beat ' + n + ': no hook');
    if (B.hq) [0, 1, 2, 3].forEach((k) => { const a = B.hq.a({ k }); if (!a || a.length < 20) errs.push(ch.id + ' beat ' + n + ': no answer for ' + k); }); }));
  [1, 2, 3, 4].forEach((d) => { if (!HK.CHAINS.some((c) => c.kind === 'sergeant' && c.d === d)) errs.push('no sergeant case in district ' + d); });
  ['walsh', 'park', 'castillo'].forEach((k) => { if (!HK.CHAINS.some((c) => c.pt === k)) errs.push('no case from ' + k); });
  [0, 1, 2, 3, 4].forEach((d) => { if (!HK.CHAINS.some((c) => c.kind === 'civil' && c.d === d)) errs.push('no civil matter in district ' + d); });
  { const HW = await mod('hookwhy.js'), by = {}; HW.cases().forEach((q) => { const w = HW.WHY[q.id]; if (!w || HW.TYPES.indexOf(w[0]) < 0 || !w[1] || w[1].split(' ').length > 14) errs.push(q.id + ': no hook type or reason to care'); (by[q.d] = by[q.d] || new Set()).add(w && w[0]); });
    for (const d in by) HW.TYPES.forEach((t) => { if (!by[d].has(t)) errs.push('district ' + d + ' has no ' + t + ' hook'); });
    const q0 = HW.cases()[0], n0 = q0.offer.length; HW.applyWhy(); HW.applyWhy(); if (q0.offer.length !== n0 + 1 || q0.offer[q0.offer.length - 1][0] !== '@think') errs.push('the reason to care is not said once, last, in the offer'); }
  { const KD = await mod('kids.js'); ['sedan', 'fire', 'staged', 'hour'].forEach((tl) => { const x = KD.DRAW[tl]; if (!x || !x.pic || !x.clue || !x.calls) errs.push('no drawing for ' + tl); }); }
  const mk = (did) => { const S = { stat: { shifts: 2 }, flags: {}, trust: {} }, C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { rp: 0, hk: [], ev: [], radio: [], jot: [] }; let pick = 0;
    const lots = [{ name: 'Substation', door: [1, 1] }].concat(names(did).map((n, j) => ({ name: n, door: [j * 3 + 4, 3] })));
    const H = { S, W: () => ({ did: T.did, lots }), cues: () => C, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f) => f(), sayAs: (x) => x, radio: (w, t) => out.radio.push(t),
      dialogue: (l, d) => { l.forEach((x) => { if (x[0] === 'choice') x[1][pick].fx(); }); d(); }, arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); return ['answered']; } } } };
    const T = { S, C, out, H, did, lots, set: (p) => { pick = p; } }, n0 = RM.SEATS.length; T.I = HK.installHooks2(H); T.seats = (lot) => RM.SEATS.slice(n0).map((f) => f({}, lot)).filter(Boolean).flat(); return T; };
  const enter = (T) => { const cue = T.C.list.find((x) => x.id === 'j12'); if (!cue) return null; const lot = T.lots.find((l) => l.name === cue.tag), p = T.seats(lot); if (!p.length) return 'nobody'; p[0].act.call({ x: 1, y: 1 }); return cue.tag; };
  for (const ch of HK.CHAINS) for (let pick = 0; pick < 4; pick++) { const dd = ch.d == null ? pick % 5 : ch.d, T = mk(dd), { S, C, out, I } = T, tag = ch.id + ' pick ' + pick; T.did = dd; T.set(pick); S.story = { 0: 1, 1: 1 }; if (ch.pt) { globalThis.window = { __pc: { VAR: { partner: () => ({ k: ch.pt }) } } }; S.pmem = { [ch.pt]: { t: 70 } }; S.pcase = { [ch.pt]: { rides: 4 } }; } else delete globalThis.window;
    S.stat.shifts = 1; S.story = {}; I.tick(); S.story = { 0: 1, 1: 1 }; if (C.list.length) { errs.push(tag + ': a door before the district was known'); continue; }
    S.stat.shifts = 9; S.stat['d' + dd + 'shifts'] = 3;
    if (ch.kind === 'pattern') S.j13s = { p: { [ch.id]: [1, 2, 3] } }; /* the call log's three lines were heard (patterns.js, seeds.js) */
    if (ch.kind === 'bg') S.bg = ch.id.slice(3); /* a background's own case opens only for that background (backgrounds.js, journey 71) */
    if (ch.kind === 'regular') { const PS = await mod('personsheet.js'); let rid = null; let role = 'Homeowner'; for (let i = 0; i < 800 && !rid; i++) { role = i % 2 ? 'Corner store owner' : 'Homeowner'; const sh = PS.sheetOf({ id: 'rq' + i, name: 'Pat Ruiz', role }); if (ch.fits.test(sh.want + ' ' + sh.fear)) rid = 'rq' + i; } const lot = T.lots[1]; lot.kind = 'houses'; S.npc = { [rid]: 4 }; delete S.rc260; globalThis.__pc = { S, get W() { return { did: T.did, lots: T.lots }; }, regs: [{ n: { id: rid, name: 'Pat Ruiz', role, kit: { shirt: '#123456', pants: '#222222' } }, x: 5, y: 4, lot }] }; } else delete globalThis.__pc; /* one regular with four hearts and this case's fear, at an enterable house */
    if (ch.kind === 'name') S.j14 = { pin: { [ch.id]: 1 } }; /* the name was pinned in the case file (names.js) */ if (ch.night) S.shift = 'night'; /* a night lure shows only on a night shift (journey 90) */
    C.list.length = 0; T.did = dd; HK.CHAINS.forEach((o) => { if (o !== ch && (o.d === dd || o.d == null)) Object.assign(I.st(o), { end: 'good', said: 1 }); }); /* one chain at a time in this run */ if (ch.from) Object.assign(I.st(HK.CHAINS.find((o) => o.id === ch.from)), { end: 'mixed', c: [{ k: 2, g: 'mixed', sh: 5 }] }); /* a gray return opens after its pattern ended gray (graydata.js) */
    C.list.push({ id: 'sher' }); I.tick(); if (C.list.some((x) => x.id === 'j12')) errs.push(tag + ': a second door while the county waited'); C.list.length = 0;
    I.tick(); const at = ch.kind === 'lure' ? (I.next(ch) && ch.beats[0].street ? (I.scene(ch, [1, 1], ch.at0), ch.at0) : null) : enter(T); /* a lure's first beat is on the street (lures.js plays it) */ if (!at || at === 'nobody') { errs.push(tag + ': no door or nobody at the first beat (' + at + ')'); continue; }
    const r = I.st(ch); if (!r.c[0] || r.c[0].k !== pick) { errs.push(tag + ': the answer was not kept'); continue; }
    const o = ch.beats[0].opts({ n: 0, c: [] })[pick]; if (o[1] === 'slip' && !(S.cond && S.cond.file && S.cond.file.length)) errs.push(tag + ': the slip is not in the file');
    if (o[1] === 'slip' && out.rp) errs.push(tag + ': a slip paid RP');
    if (C.list.some((x) => x.id === 'j12') && !(ch.beats[1] && !ch.beats[1].gap)) errs.push(tag + ': the door stayed after the scene');
    let guard = 0; while (r.n < ch.beats.length && !r.end && guard++ < 6) { const B = ch.beats[r.n]; S.stat.shifts += B.gap ? B.gap : 0; I.tick(); I.tick(); if (r.end) break; const at2 = enter(T); if (!at2) { errs.push(tag + ': beat ' + r.n + ' never opened its door'); break; } if (at2 === 'nobody') { errs.push(tag + ': nobody at beat ' + r.n); break; } }
    S.stat.shifts += 1; I.tick(); I.tick();
    r.c.forEach((c, i) => { if (!ch.beats[i].hq) return; const n = out.ev.filter((e) => e === 'j12:' + ch.id + ':' + i).length; if (n !== 1) errs.push(tag + ': hook ' + i + ' paid ' + n + ' times'); });
    if (ch.kind === 'civil') { const comes = ch.beats[1].when({ c: [{ k: pick }] }); if (comes !== (r.c.length === 2)) errs.push(tag + ': the call came back ' + (r.c.length === 2) + ', expected ' + comes); if (comes && !out.radio.length) errs.push(tag + ': the call back was not on the radio'); if (!comes && out.radio.length) errs.push(tag + ': a radio call for a matter that was settled'); }
    if (ch.kind === 'sergeant') { if (r.c.length !== 2 || !r.end) errs.push(tag + ': the sergeant\'s case did not finish'); const s = DCAST[ch.d].sgt; if (!s.rollcall.includes(ch.rc(r))) errs.push(tag + ': roll call does not say how it ended'); }
    if (ch.d == null && r.d !== dd) errs.push(tag + ': the chain did not stay where it started');
    if (ch.pt && !((S.pmem[ch.pt].t > 70) === (r.c.every((c) => c.g === 'good')))) errs.push(tag + ': partner trust ' + S.pmem[ch.pt].t + ' does not follow the answers');
    if (!r.end) errs.push(tag + ': the chain never ended'); }
  delete globalThis.window;
  { const T = mk(0), { S, C, I } = T; T.did = 0; S.stat.shifts = 9; S.story = { 0: 1, 1: 1 }; S.pmem = { walsh: { t: 90 } }; S.pcase = { walsh: { rides: 9 } }; HK.CHAINS.forEach((o) => { if (o.id !== 'pw') Object.assign(I.st(o), { end: 'good', said: 1 }); }); I.tick(); if (C.list.some((x) => x.id === 'j12')) errs.push('a partner\'s case opened without the partner in the car'); }
  // two chains in one district never play on the same shift
  { const T = mk(1), { S, C, I } = T; T.did = 1; S.stat.shifts = 9; S.stat.d1shifts = 3; I.tick(); enter(T); I.tick(); const second = C.list.find((x) => x.id === 'j12'); if (second) { const lot = T.lots.find((l) => l.name === second.tag); if (lot && T.seats(lot).length) errs.push('a second story door on the same shift'); } }
  if (errs.length) { console.log('FAIL tsgtcivil\n - ' + errs.slice(0, 40).join('\n - ')); process.exit(1); } console.log('tsgtcivil: the sergeant\'s case and the civil matter'); console.log('no errors');
})().catch((e) => { console.log('FAIL tsgtcivil', e); process.exit(1); });
