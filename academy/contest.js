// Two powers want the same evidence (journey rec 45; Dragon Heist's factions deter each other until the balance shifts).
// Two pieces of evidence, each wanted by two powers (powers.js) for opposite reasons, and the lawful answer (it goes
// into evidence, logged, released through records or discovery) disappoints both, each in its own way later:
//   The Mayor's Memo, 1987 (the Records Annex's held cabinet, annex.js, once it opened): Della Marsh of the Ledger wants
//     it printed (her father wrote "No" in its margin); Deputy Chief Hollis wants it sealed (the Cobb family's suit
//     against the city is pending, and the memo is an exhibit). At Ms. Ada's counter, both of them there.
//   The first minute of your body camera (an arrest you really made, powers.js realCall): Attorney Soto wants a copy
//     today for his client; Officer Kerrigan wants it held until the union's rep has seen it. In the property room at
//     the station, Ms. Ida Bell's log on the counter.
// Four answers each, written for that piece of evidence: two lawful ones (log it and send both through the process,
// or log it and tell the one who's owed it how the process gets it to them), and two slips that please one power and
// go in your file. Each leaves a hook (cliff.js cst_*) answered the next shift; a lawful answer comes round later: the
// press runs the process as the story (a Gazette brief) and the brass or the union cites your log (standing back).
// Loop: take a call -> the city remembers -> your career grows. Reads the powers' standing (S.pow), the Annex's pages
// (S.lore), your arrests (S.clog via realCall); feeds the powers' standing, IA, your file, RP, the Gazette and hooks.
// Lazy: truths.js loads it; one cue a shift at most, never on a shift another scene spoke. Save key: S.cst.
import { SEATS } from './rooms.js';
import { FACE, realCall } from './powers.js';
import { face } from './courts.js';

const shiftNow = (S) => ((S.stat || {}).shifts || 0);
const met = (S, k) => ((S.pow || {}).v || {})[k] != null;
export const CASES = {
  memo: { at: /^County Records Annex$/, who: ['marsh', 'hollis'], kick: 'THE MAYOR\'S MEMO · TWO POWERS, ONE PAGE', need: (S) => !!(S.lore || {})['chr:ax_cabinet'] && met(S, 'press') && met(S, 'brass'),
    set: () => [['narr', 'Ms. Ada\'s counter. The 1987 memo lies in a plastic sleeve, tagged HOLD, PENDING CASE. Della Marsh on one side of it, Deputy Chief Hollis on the other.'],
      ['marsh', 'My father wrote "No" in that margin. The city should read it. One copy, cadet. That\'s all I\'m asking.'],
      ['hollis', 'The Cobb family is suing the city. That memo is an exhibit. It stays sealed until a judge says otherwise.'],
      ['ada', '(she doesn\'t look up from her log) Whatever happens to that page, it gets a line in this book first.'],
      ['@think', 'They want the same piece of paper for opposite reasons. Neither of them is the one who decides.']],
    opts: [['Log it into evidence; both of you go through records.', 'good', { press: -3, brass: -2, ia: 3 }, [['hollis', 'Logged. (a nod) I can live with logged.'], ['marsh', 'Logged. Fine. I\'ll file the request tonight, and the one after that.']]],
      ['Log it, and walk Della through a records request.', 'good', { press: -1, brass: -3, ia: 2 }, [['marsh', 'Form, fee, nine business days. (she writes it down) You\'d be amazed who doesn\'t know that.'], ['hollis', 'You told the press how to get it. (a pause) Through the front door. All right.']]],
      ['Make Della a copy. The public paid for that fund.', 'slip', { press: 3, brass: -6, ia: -6 }, [['marsh', '(she slides it into her bag) My father would have liked you. My editor will love you.'], ['@think', 'A sealed exhibit, copied at a counter, for a reporter. That\'s not yours to give.']], { what: 'Copied a sealed exhibit for a reporter.', out: 'Unauthorized release of evidence, formal discipline.', sev: 2 }],
      ['Hand it to Hollis to keep in the chief\'s safe.', 'slip', { brass: 2, press: -6, ia: -4 }, [['hollis', 'The chief\'s safe. (she takes it) Thank you, cadet.'], ['@think', 'No tag, no log, no receipt. A judge will ask where it spent the week.']], { what: 'Handed held evidence to command staff without logging it.', out: 'Broke the chain of custody, written reprimand.', sev: 1 }]],
    close: { good: ['marsh', 'You disappointed both of us at once. My father used to say that\'s how you know it\'s the law.'], slip: ['hollis', 'You picked a side. The law didn\'t have one, and the judge will know it.'] } },
  cam: { at: /^(Patrol HQ|Substation)$/, who: ['soto', 'kerrigan'], kick: 'THE FIRST MINUTE · TWO POWERS, ONE VIDEO', need: (S) => met(S, 'def') && met(S, 'union') && !!realCall(S, 'def'),
    set: (S, c) => [['narr', 'The property room. Your body camera from the ' + c.w + ' arrest sits in its dock, tagged. Ms. Ida Bell\'s log is open on the counter. Attorney Soto by the window, Officer Kerrigan by the door.'],
      ['soto', c.nm + '\'s case turns on the first minute of that video. I\'d like a copy today, not in discovery next month.'],
      ['kerrigan', 'The officer on that call gets a rep before anybody watches it. Hold it until the union sees it.'],
      ['@think', 'The footage belongs to the case. Not to the defense, and not to the union.']],
    opts: [['Tag it and send them both to discovery and records.', 'good', { def: -2, union: -3, ia: 3 }, [['soto', 'Discovery. (he sighs) Nine days if the prosecutor is quick.'], ['kerrigan', 'Records, with the rep at the review. Fine. By the book.']]],
      ['Tag it; tell Soto discovery has to hand it over.', 'good', { union: -3, ia: 2 }, [['soto', 'It does. Most officers don\'t say so out loud. (he writes your name inside the folder)'], ['kerrigan', 'You told the defense where to look. (he shrugs) It\'s where he\'d look anyway.']]],
      ['Burn Soto a copy. He gets it eventually anyway.', 'slip', { def: 2, union: -4, ia: -6 }, [['soto', '(he doesn\'t take it) I can\'t use this, cadet. Not without saying where it came from.'], ['@think', 'Ida Bell\'s log records every burn. Yours is on it now.']], { what: 'Copied body camera footage for a defense attorney outside discovery.', out: 'Unauthorized release of evidence, formal discipline.', sev: 2 }],
      ['Let Kerrigan watch it first, off the record.', 'slip', { union: 3, def: -6, ia: -4 }, [['kerrigan', '(he watches it twice) Good. Nothing there. Thanks, kid.'], ['@think', 'An off-the-record viewing of evidence in a pending case. Ida Bell wrote down who was in the room.']], { what: 'Let a union delegate view case footage off the record.', out: 'Improper access to evidence, written reprimand.', sev: 1 }]],
    close: { good: ['soto', 'Neither of us got what we came for. That\'s usually how I know an officer did it right.'], slip: ['kerrigan', 'That\'ll come back on you. Stuff like that always does.'] } } };
// when a lawful answer comes round: the press writes about the process, the other power cites your log
const LATER = { memo: { gz: ['The Memo Goes Through Records', 'A 1987 memo held for the Cobb suit will be released through a records request, the Ledger reports.'], k: 'brass', n: 3 },
  cam: { gz: ['Video in Nine Days', 'Body camera footage in a Justice Row case went through discovery on schedule, both sides say.'], k: 'union', n: 3 } };
export function installContest(H) {
  const S = H.S, R = () => (S.cst = S.cst || {}), now = () => shiftNow(S);
  const busy = () => { const n = now(), a = (o) => Object.keys(o || {}).some((k) => o[k] && o[k].sh === n); return a((S.pow || {}).sc) || a(S.crt) || a(S.ccr) || a(R()) || (S.porch || {}).sh === n || (S.hal || {}).sh === n || ((S.ovh || {}).last || {}).sh === n || (S.elec || {}).sh === n || ((S.med || {}).last || {}).sh === n || (S.pwl || {}).sh === n; };
  const ready = (id) => !R()[id] && now() >= 12 && CASES[id].need(S);
  const sp = (id) => (H.sayAs ? H.sayAs(id, Object.assign({}, FACE[id], { look: face(FACE[id].look) })) : id);
  const sub = (L) => L.map((l) => [FACE[l[0]] ? sp(l[0]) : l[0], l[1]]);
  // the memo is argued over at Ms. Ada's counter: the Annex's own painted room behind them, not the station's (heirs.js does the same)
  const annexSet = (id) => { const SC = (globalThis.__pc || {}).SC; return id === 'memo' && SC && SC.XS && SC.XS.PAINT && SC.XS.PAINT.annex ? { kind: 'annex', at: 'County Records Annex', who: null, extra: [] } : undefined; };
  function scene(id, at, place) { const C = CASES[id], c = id === 'cam' ? realCall(S, 'def') : null, s = { k: null };
    const lines = sub(C.set(S, c)).concat([['choice', C.opts.map((o, k) => ({ t: o[0], keepT: 1, fx: () => { s.k = k; }, reply: sub(o[3]) }))]]);
    H.dialogue(lines, () => { if (s.k == null) return; finish(id, s.k, c); const o = C.opts[s.k]; H.dialogue(sub([C.close[o[1]]]), () => {}, { kicker: C.kick, ts: { kind: 'talk', place, mood: 'tense', cast: {} }, set: annexSet(id) }); }, { kicker: C.kick, focus: at, ts: { kind: 'talk', place, mood: 'tense', cast: {} }, set: annexSet(id) }); }
  function finish(id, k, c) { const C = CASES[id], o = C.opts[k], r = R(), pw = S.pow = S.pow || { v: {}, sc: {} }; r[id] = Object.assign({ k, sh: now(), g: o[1] }, c ? { w: c.w, nm: c.nm } : {});
    for (const p in o[2]) pw.v[p] = Math.max(0, Math.min(100, (pw.v[p] == null ? 50 : pw.v[p]) + o[2][p]));
    if (o[4]) { const d = S.cond = S.cond || {}; d.standing = Math.max(0, (d.standing == null ? 70 : d.standing) - (o[4].sev === 2 ? 10 : 6)); (d.file = d.file || []).push({ id: 'cst_' + id, kind: 'evidence', sev: o[4].sev, what: o[4].what, owned: true, ans: 'owned', out: o[4].out, sh: now(), when: Date.now() }); }
    if (H.award) H.award(o[1] === 'good' ? 30 : 5, o[1] === 'good' ? 'evidence, logged' : 'evidence'); if (H.stat) H.stat('contest'); if (H.buzz) H.buzz(o[1] === 'good' ? 'ok' : 'bad');
    const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('cst_' + id, r[id]) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'cstq' + id });
    if (H.saveS) H.saveS(); }
  let pend = null;
  SEATS.push((I, lot) => { const nm = lot && lot.name; const id = Object.keys(CASES).find((k) => CASES[k].at.test(nm || '') && ((pend === k && ready(k)) || (R()[k] && R()[k].sh === now()))); if (!id) return null;
    const ada = id === 'memo' ? [{ id: 'cst_ada', name: 'Ms. Ada', icon: '🗃', look: { sex: 'f', shirt: '#6b4f7a', pants: '#3f3a33', hair: '#d1d5db', skin: '#8d5524', glasses: true }, at: [[5, 4], [6, 4], [5, 5]], act() { const r = R().memo; H.dialogue([['ada', !r ? 'They\'re both waiting on you, officer. The log is right here.' : r.g === 'good' ? 'Line forty-one in my book: the memo, tagged and held. Your initials. Good.' : 'My book has a gap where that memo should be. I don\'t like gaps.']], () => {}, { focus: [this.x, this.y] }); } }] : []; /* Ms. Ada at her own counter, her log open (below-bar note) */
    return ada.concat(CASES[id].who.map((w, n) => ({ id: 'cst_' + w, name: FACE[w].name, icon: FACE[w].icon, look: FACE[w].look, at: [[8 + n * 2, 6], [9 + n * 2, 7]], act() { if (R()[id]) H.dialogue(sub([CASES[id].close[R()[id].g]]), () => {}, { kicker: CASES[id].kick, focus: [this.x, this.y] }); else scene(id, [this.x, this.y], nm); } }))); });
  let shown = -1;
  function tick() { const W = H.W && H.W(), n = now(); let ch = false;
    for (const id in R()) { const s = R()[id]; if (s.p || n <= s.sh) continue; s.p = 1; ch = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('cst:' + id) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 12, key: 'csta' + id }); });
      if (s.g === 'good') { const L = LATER[id], G = (S.gzB = S.gzB || []), pw = S.pow = S.pow || { v: {}, sc: {} }; if (!G.some((x) => x[0] === L.gz[0])) { G.push(L.gz.slice()); while (G.length > 3) G.shift(); } pw.v[L.k] = Math.min(100, (pw.v[L.k] == null ? 50 : pw.v[L.k]) + L.n); } } /* the lawful answer comes round */
    const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((c) => /^cst_/.test(c.id) && !ready(c.id.slice(4))).forEach((c) => C.drop(c));
    if (W && W.did != null && !W.inside && C && shown !== n && !busy()) for (const id in CASES) { if (!ready(id)) continue; const l = (W.lots || []).find((x) => x.door && CASES[id].at.test(x.name || '')); if (!l) continue; const G = globalThis.__pc; if (G && G.shopShut && G.shopShut(l) != null) continue;
      shown = n; pend = id; ch = true; const f = FACE[CASES[id].who[0]];
      if (!C.list.some((c) => c.id === 'cst_' + id)) C.add({ id: 'cst_' + id, x: l.door[0] + .5, y: l.door[1] + 1.4, icon: f.icon, label: 'Two people want one thing, inside', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(l); } });
      break; }
    if (ch && H.saveS) H.saveS(); }
  return { tick, scene, finish, ready };
}
