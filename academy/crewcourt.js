// The crews court you too (owner's call, 2026-12-26: every playstyle is catered to; below-bar note: the crews in
// factions.js didn't court playstyles). The community groups court the officer they want (courts.js); the five crews
// behind the district fronts read the same thing and come at it from the wrong side. Each crew courts the styles it
// could use (playstyle.js): the strip crew a fast responder or an explorer (be five minutes late, walk a different
// alley), the car ring a fast responder or an observer (don't run one plate), Kittredge Bay Partners a talker or a
// community builder (vouch for their offer, as a friend), the Spool Men an observer or an explorer (which signal boxes
// get checked), the Gray Coats a by-the-book officer or an observer (which witness statements are weak). A go-between
// asks you once, indoors, in that crew's district, with four answers written for that offer:
//   report it to your sergeant (the front loses a step, IA hears it from you),
//   turn it down to their face (clean, and the crew takes the offer somewhere else),
//   hear the details out and report them after (gray: the detectives get more and the front loses a step, but the crew
//     now has a cadet who asked, and IA would rather you'd walked),
//   keep it to yourself (a slip: it goes in your file, the front gains a step, and it never pays).
// The choice comes back the next shift (cliff.js cc_*), from your FTO, by what you said.
// Loop: take a call -> the city remembers -> your career grows. Reads your style, the fronts (S.fronts) and the crews'
// state (S.ever.fac); feeds the front's clock (fronts.js bump), IA's standing (S.pow, powers.js), your file and
// standing, RP and the hooks. Lazy: powers.js loads it; its check rides the same tick and adds at most one cue a shift,
// never on a shift a power, a group or another crew already spoke to you.
// Save key: S.ccr (not used anywhere else).
import { styles, STYLE_NAME } from './playstyle.js';
import { SEATS } from './rooms.js';
import { face } from './courts.js';
import { CREW, KEYS } from './crewcourtd.js';
export { CREW, KEYS };

const FX = { report: { front: -1, ia: 3, rp: 30, g: 'good' }, refuse: { front: 0, ia: 1, rp: 20, g: 'good' }, listen: { front: -1, ia: -1, rp: 20, g: 'mixed' }, slip: { front: 1, ia: -8, rp: 0, g: 'slip' } };
const shiftNow = (S) => ((S.stat || {}).shifts || 0);
const crewState = (S, id) => ((((S.ever || {}).fac) || {})[id] || {}).st || 'rising';
export const courtsYou = (S, id) => { const st = styles(S); return CREW[id].st.filter((k) => st.indexOf(k) >= 0); };

export function installCrewCourt(H) {
  const S = H.S, R = () => (S.ccr = S.ccr || {});
  const ready = (id) => { const C = CREW[id], f = (S.fronts || {})[C.d]; return !R()[id] && shiftNow(S) >= 7 && !!f && f.sh >= 0 && crewState(S, id) !== 'broken' && courtsYou(S, id).length > 0; };
  const busy = () => { const n = shiftNow(S), a = (o) => Object.keys(o || {}).some((k) => o[k] && o[k].sh === n); return a((S.pow || {}).sc) || a(S.crt) || a(R()) || (S.porch || {}).sh === n || (S.hal || {}).sh === n || a(S.cst); }; /* one scene a shift from any of the powers, the groups or the crews */
  const sp = (id) => { const w = CREW[id].who; return H.sayAs ? H.sayAs('cc_' + id, { name: w.name, icon: w.icon, role: w.role, look: face(w.look) }) : 'narr'; };
  function scene(id, at) { const C = CREW[id], w = sp(id), stl = courtsYou(S, id)[0], s = { sh: shiftNow(S) }, sub = (L0) => L0.map((l) => [l[0] === '$w' ? w : l[0], l[1]]);
    const lines = [['narr', C.who.name + ' is waiting for you at ' + C.in + ', like someone who already knows your schedule.'], [w, C.notice[stl]], [w, C.offer], ['@think', C.think],
      ['choice', C.opts.map((o) => ({ t: o[0], keepT: 1, fx: () => { s.k = o[1]; }, reply: sub(o[2]) }))]];
    H.dialogue(lines, () => { if (!s.k) return; R()[id] = s; finish(id); }, { kicker: 'A CREW COURTS ' + (STYLE_NAME[stl] || 'YOU').toUpperCase(), focus: at, ts: { kind: 'talk', place: C.in, mood: 'tense', cast: {} } }); }
  function finish(id) { const C = CREW[id], s = R()[id], f = FX[s.k], P = globalThis.__pc;
    if (f.front) { try { P.UC.FR.bump(C.d, f.front, f.front < 0 ? 'you reported a crew\'s offer' : ''); } catch (e) {} }
    const pw = S.pow = S.pow || { v: {}, sc: {} }; pw.v.ia = Math.max(0, Math.min(100, (pw.v.ia == null ? 50 : pw.v.ia) + f.ia)); /* IA hears it, from you or not */
    if (s.k === 'slip') { const c = S.cond = S.cond || {}; c.standing = Math.max(0, (c.standing == null ? 70 : c.standing) - 10); (c.file = c.file || []).push({ id: 'cc_' + id, kind: 'corruption', sev: 2, what: 'Kept a crew\'s offer to yourself instead of reporting it: ' + C.who.name + ', ' + C.in + '.', owned: true, ans: 'owned', out: 'Failed to report a bribe offer, formal discipline.', sh: s.sh, when: Date.now() }); }
    if (H.award && f.rp) H.award(f.rp, s.k === 'listen' ? 'a crew\'s offer, written up' : 'a crew\'s offer, turned down'); if (H.stat) H.stat('crewCourt'); if (H.buzz) H.buzz(s.k === 'slip' ? 'bad' : 'ok');
    const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('cc_' + id, { k: s.k }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'ccq' + id });
    if (H.saveS) H.saveS(); }
  // the go-between in the room, from the cue to the end of the shift you answered
  let pend = null;
  SEATS.push((I, lot) => { const id = Object.keys(CREW).find((k) => CREW[k].in === (lot && lot.name) && ((pend === k && ready(k)) || (R()[k] && R()[k].sh === shiftNow(S)))); if (!id) return null; const w = CREW[id].who;
    return [{ id: 'cc_' + id, name: w.name, icon: w.icon, look: w.look, at: [[6, 6], [8, 7], [5, 8]], act() { if (R()[id]) H.dialogue([[sp(id), R()[id].k === 'slip' ? '(a small nod, as if you\'d already agreed to something)' : '(looks past you, at the door)']], () => {}, { kicker: w.name.toUpperCase(), focus: [this.x, this.y] }); else scene(id, [this.x, this.y]); } }]; });
  let shown = -1;
  function tick() { const W = H.W && H.W(), now = shiftNow(S); let ch = false;
    for (const id in R()) { const s = R()[id]; if (s.p || now <= s.sh) continue; s.p = 1; ch = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('crew:' + id) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 12, key: 'cca' + id }); }); }
    const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((c) => /^cc_/.test(c.id) && !ready(c.id.slice(3))).forEach((c) => C.drop(c));
    if (W && W.did != null && !W.inside && C && shown !== now && !busy()) for (const id in CREW) { const K = CREW[id]; if (K.d !== W.did || !ready(id)) continue; const l = (W.lots || []).find((x) => x.name === K.in && x.door); if (!l) continue;
      const P = globalThis.__pc; if (P && P.shopShut && P.shopShut(l) != null) continue; shown = now; pend = id; ch = true;
      if (!C.list.some((c) => c.id === 'cc_' + id)) C.add({ id: 'cc_' + id, x: l.door[0] + .5, y: l.door[1] + 1.4, icon: K.who.icon, label: K.who.name + ' wants a word, inside', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (P && P.enterBuilding) P.enterBuilding(l); } });
      break; }
    if (ch && H.saveS) H.saveS(); }
  return { tick, scene, finish, ready };
}
