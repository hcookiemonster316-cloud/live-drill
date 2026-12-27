// Neutral ground where power meets (journey rec 50; Dragon Heist's factions meet in taverns and halls). Once a week, a
// district's diner has two people from the city's powers and groups in the back booth, talking as if the uniform at the
// counter can't hear. Some weeks it is politics (a vote, a petition, a hearing, a judge's race): the city's own business,
// lawful, and an officer on duty leaves it alone. Some weeks it is a crime (a bribe, a payoff, stolen copper, a sold
// list): an officer who heard it reports it. The same four answers every time, so the call decides which one is right:
//   leave their talk alone / write it down and tell your sergeant / step over and give your view / pass it to the Ledger.
// Politics left alone teaches you the city's politics (who backs what, kept in S.ovh.know for the groups' mediation) and
// both of the district's groups trust you a little more; a crime reported goes to the State Attorney through your
// sergeant (IA notices, a Gazette brief the next shift). Giving your view takes a side in uniform (politics) or tips the
// talkers off (crime); the Ledger gets gossip; leaving a bribe alone is a failure to report. Each week leaves a hook
// (cliff.js ng_*) answered the next shift.
// Loop: drive the city -> find it -> choose how to handle it -> the city remembers -> your career grows. Reads the
// district's groups (groups.js GROUPS, S.grp), the powers you know (S.pow), Hal's back channel (S.hal); feeds district
// group trust, IA and the press (S.pow), your file (S.cond), RP, the Gazette (S.gzB) and the hooks.
// Lazy: truths.js loads it; one cue a week at most, never on a shift another power scene spoke. Save key: S.ovh.
import { SEATS } from './rooms.js';
import { PEOPLE, OPTS, GRADE, SLIP, SCENES, SLANT, look } from './neutrald.js';

const shiftNow = (S) => ((S.stat || {}).shifts || 0);
export const WEEKLEN = 5;
// which scene this week: the district's one you haven't heard, politics or a crime by turns (so you never learn which comes)
export { PEOPLE, OPTS, GRADE, SCENES };
export const pick = (S, d) => { const o = S.ovh || {}, dn = o.done || {}, a = ((o.n || 0) + (o.seed || 0)) % 2 ? 'crime' : 'pol', b = a === 'pol' ? 'crime' : 'pol'; return !dn[d + a] ? a : !dn[d + b] ? b : null; };
export function installNeutral(H) {
  const S = H.S, R = () => (S.ovh = S.ovh || { n: 0, seed: Math.random() < .5 ? 0 : 1, know: {} }), now = () => shiftNow(S), wk = () => Math.floor(now() / WEEKLEN);
  const busy = () => { const n = now(), a = (o) => Object.keys(o || {}).some((k) => o[k] && o[k].sh === n); return a((S.pow || {}).sc) || a(S.crt) || a(S.ccr) || a(S.cst) || (S.porch || {}).sh === n || (S.hal || {}).sh === n || (R().last || {}).sh === n || (S.elec || {}).sh === n || ((S.med || {}).last || {}).sh === n || (S.pwl || {}).sh === n; };
  const ready = () => now() >= 8 && R().wk !== wk() && Object.keys(S.grp || {}).length > 0;
  const sp = (id) => (H.sayAs ? H.sayAs(id, Object.assign({}, PEOPLE[id], { look: look(PEOPLE[id].look) })) : id);
  const sub = (lines) => lines.map((l) => [PEOPLE[l[0]] ? sp(l[0]) : l[0], l[1]]);
  const diner = (W) => (W.lots || []).filter((l) => l.door && l.kind === 'diner').sort((a, b) => (/Night Owl/.test(b.name) ? 1 : 0) - (/Night Owl/.test(a.name) ? 1 : 0))[0];
  const ts = (place) => ({ kind: 'talk', place, mood: 'tense', cast: {} });
  // what you hear: Hal's back channel (porchwatch.js) makes the dock hand's plan the dock past the second bend
  const setOf = (d, kind) => { const c = SCENES[d][kind], L0 = c.set.slice(); if (d === 2 && kind === 'crime' && S.hal && S.hal.k === 1) L0.push(['@think', 'The dock past the second bend, with the fresh bolts. Hal showed you. Kell has been building toward this.']); return L0; };
  function scene(d, kind, at, place) { const c = SCENES[d][kind], s = { k: null };
    const lines = [['narr', 'You take the stool nearest the back booth with a coffee. Neither of them lowers their voice for the uniform.']].concat(sub(setOf(d, kind)))
      .concat([['choice', OPTS.map((t, k) => ({ t, keepT: 1, fx: () => { s.k = k; }, reply: sub(c.rep[k]) })), 'What you heard', { noIdle: 1, noQuiet: 1 }]]);
    H.dialogue(lines, () => { if (s.k != null) finish(d, kind, s.k); }, { kicker: 'NEUTRAL GROUND · ' + place.toUpperCase(), focus: at, ts: ts(place) }); }
  function finish(d, kind, k) { const r = R(), g = GRADE[kind][k], c = SCENES[d][kind], pw = S.pow = S.pow || { v: {}, sc: {} }, bump = (p, n) => { pw.v[p] = Math.max(0, Math.min(100, (pw.v[p] == null ? 50 : pw.v[p]) + n)); };
    r.last = { d, kind, k, g, sh: now() }; r.wk = wk(); r.n = (r.n || 0) + 1; (r.done = r.done || {})[d + kind] = 1;
    const gr = S.grp && S.grp[d]; if (gr && gr.v) { const n = g === 'good' ? 2 : g === 'slip' && kind === 'pol' ? -3 : 0; gr.v = gr.v.map((x) => Math.max(0, Math.min(100, x + n))); }
    if (g === 'good' && kind === 'pol') { r.know = r.know || {}; r.know[d] = c.know; if (H.beat) H.beat(() => H.jot('📣 Now you know: ' + c.know), { after: 5, key: 'ovhk' }); }
    if (g === 'good' && kind === 'crime') { bump('ia', 3); const cd = S.cond = S.cond || {}; cd.standing = Math.min(100, (cd.standing == null ? 70 : cd.standing) + 2); }
    if (g === 'slip') { const f = SLIP[kind][k], cd = S.cond = S.cond || {}; cd.standing = Math.max(0, (cd.standing == null ? 70 : cd.standing) - 6); (cd.file = cd.file || []).push({ id: 'ng_' + d, kind: 'conduct', sev: 1, what: f[0], owned: true, ans: 'owned', out: f[1], sh: now(), when: Date.now() }); if (k === 3) bump('press', 2); bump('ia', -3); }
    if (H.award) H.award(g === 'good' ? (kind === 'crime' ? 35 : 20) : 5, g === 'good' ? (kind === 'crime' ? 'a crime reported' : 'staying neutral') : 'the back booth'); if (H.stat) H.stat('overheard'); if (H.buzz) H.buzz(g === 'good' ? 'ok' : g === 'slip' ? 'bad' : 'touch');
    const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('ng_' + kind + d, { d, k, g }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 8, key: 'ovhq' });
    const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((x) => x.id === 'ovh').forEach((x) => C.drop(x));
    if (H.saveS) H.saveS(); }
  // rumors carry a group's slant (journey 43): a tip passed on in a district whose groups know you can come with one
  // group's take; following it up tells that group you listened (+1)
  if (typeof self !== 'undefined') self.__pcSlant = (did, c) => { const g = (S.grp || {})[did]; if (!g || !g.met || !SLANT[did] || c.k === 'tall') return null; const h = [...(String(c.id || '') + (c.where || ''))].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7); if (h % 10 >= 3) return null; const i = (h >> 5) & 1; /* a hash, not Math.random: seeded runs keep their sequence */ return [did + (i ? 'b' : 'a'), SLANT[did][i]]; };
  const slantTick = () => { let ch = false; (S.leads || []).forEach((l) => { if (!l.slant || !l.done || l.slantP) return; l.slantP = 1; ch = true; const d = +l.slant[0], i = l.slant[1] === 'b' ? 1 : 0, g = (S.grp || {})[d]; if (g && g.v) g.v[i] = Math.min(100, g.v[i] + 1); if (H.stat) H.stat('slantHeard'); }); return ch; };
  let pend = null;
  SEATS.push((I, lot) => { const W = H.W && H.W(), r = R(), l = r.last, live = l && l.sh === now(); if (!W || !lot || lot.kind !== 'diner') return null; const D = diner(W); if (!D || D.name !== lot.name) return null;
    const d = live ? l.d : W.did, kind = live ? l.kind : pend; if (!kind || !SCENES[d]) return null; if (!live && (!ready() || d !== W.did)) return null;
    return SCENES[d][kind].who.map((w, n) => ({ id: 'ovh_' + w, name: PEOPLE[w].name, icon: PEOPLE[w].icon, look: PEOPLE[w].look, at: [[8 + n, 4], [9 + n, 4], [8 + n, 5]], act() { if (R().last && R().last.sh === now()) H.dialogue([[sp(w), n ? '(not looking at you) We\'re done here, officer.' : '(a glance at the uniform) Morning.']], () => {}, { focus: [this.x, this.y], ts: ts(lot.name) }); else scene(d, kind, [this.x, this.y], lot.name); } })); });
  let shown = -1;
  function tick() { const W = H.W && H.W(), n = now(), r = R(); let ch = slantTick();
    { const l = r.last; if (l && !l.p && n > l.sh) { l.p = 1; ch = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('ovh:' + l.kind + l.d) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 12, key: 'ovha' }); });
      if (l.kind === 'crime' && l.g === 'good') { const G = (S.gzB = S.gzB || []), z = SCENES[l.d].crime.gz; if (!G.some((x) => x[0] === z[0])) { G.push(z.slice()); while (G.length > 3) G.shift(); } } } }
    const C = H.cues && H.cues(); if (C && C.drop && !ready()) C.list.filter((c) => c.id === 'ovh').forEach((c) => C.drop(c));
    if (W && W.did != null && SCENES[W.did] && !W.inside && C && shown !== n && !C.list.some((c) => c.id === 'j12') && (S.j12 || {}).sh !== n && ready() && !busy() && pick(S, W.did)) { const l = diner(W), G = globalThis.__pc; if (l && !(G && G.shopShut && G.shopShut(l) != null)) { shown = n; pend = pick(S, W.did); ch = true;
      if (!C.list.some((c) => c.id === 'ovh')) C.add({ id: 'ovh', x: l.door[0] + .5, y: l.door[1] + 1.4, icon: '☕', label: 'Two voices in the back booth, inside', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(l); } }); } }
    if (ch && H.saveS) H.saveS(); }
  return { tick, scene, finish, ready, know: () => R().know || {} };
}
