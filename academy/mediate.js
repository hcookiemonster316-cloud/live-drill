// Mediation between groups as a scene (journey rec 54). Once a week, instead of catching you on a corner (groups.js),
// a district's two group representatives ask you to sit with them over coffee at the district's café: their argument has
// become a real dispute (the outreach van at the shop doors, the bus stop lot on Maple Court, fishing off the Riverwalk
// rail, the picket at Summit Steel's gate, courthouse parking on Magnolia Terrace). Three exchanges, each a moment for a
// de-escalation move (name what they feel, find what they both want, offer two choices both can live with) against a
// plausible mistake for that dispute (take a side, lecture, promise what the police can't do). Two good moves or more and
// they leave with an agreement in their own words; three, and it's a good one. What you learned in the diner's back booth
// (neutral.js S.ovh.know) gives you one more move in the middle exchange.
// Loop: drive the city -> sit down with them -> choose how to handle it -> the city remembers (the agreement, the
// Gazette, the groups' trust) -> your career grows (RP, a de-escalation count). Reads the groups (GROUPS, S.grp) and the
// back booth (S.ovh.know); feeds both groups' trust, RP, the Gazette (S.gzB), the corner meeting (counts as the day's) and
// a hook (cliff.js med_*) the representatives answer the next shift.
// Lazy: truths.js loads it; one cue a week at most, never on a shift another scene spoke. Save key: S.med.
import { SEATS } from './rooms.js';
import { MARKS } from './act2.js';
// a deal that holds goes up on the street (Journey10 below-bar note): a sign where the agreement lives, for good
export const STREET = { 0: ['Founders Plaza', 'VAN 7-9 AM', 'COFFEE AT 8'], 1: ['Eastside Middle School', 'WALK TOGETHER', 'CALL, THEN 911'], 2: ['Riverwalk', 'OLDEST SPOT', 'FISHING TIL 10'], 3: ['Gulf Packaging', 'MIDDLE OPEN', 'TRUCKS THROUGH'], 4: ['Magnolia Terrace', 'PERMIT PARKING', 'COURT SHUTTLE'] };
import { GROUPS } from './groups.js';
import { DISPUTES } from './mediated.js';
export { DISPUTES };

const shiftNow = (S) => ((S.stat || {}).shifts || 0);
export const WEEKLEN = 5;
// the ten representatives as they look at the table (Sal Romano and Joan Liu as courts.js draws them)
const RL = (sex, shirt, hair, skin, x) => Object.assign({ sex, shirt, pants: '#1f2937', hair, skin }, x || {});
export const REPLOOK = { 'Linda Park': RL('f', '#be123c', '#111827', '#f1c9a5'), 'Marcus Webb': RL('m', '#15803d', '#111827', '#8d5524'), 'Gloria Reyes': RL('f', '#7c3aed', '#9ca3af', '#c68e63'), 'Dana Whitfield': RL('f', '#0369a1', '#a16207', '#8d5524'),
  'Tom Alvarez': RL('m', '#0f766e', '#111827', '#c68e63'), 'Mae Collins': RL('f', '#a16207', '#d1d5db', '#f1c9a5', { glasses: true }), 'Richard Hale': RL('m', '#1e293b', '#9ca3af', '#f1c9a5', { tie: '#7f1d1d' }), 'Sal Romano': RL('m', '#57534e', '#9ca3af', '#c68e63'),
  'Attorney Joan Liu': RL('f', '#1e3a8a', '#111827', '#f1c9a5'), 'Mr. Otis Grant': RL('m', '#78350f', '#d1d5db', '#8d5524', { glasses: true }) };
const stageLook = (l) => (l ? { kit: { shirt: l.shirt, pants: l.pants, hat: 'none', hatCol: '#f5d000', vest: null, vestText: '', tie: l.tie, plain: !!l.tie, patch: null }, hair: l.hair, skin: l.skin, glasses: !!l.glasses } : undefined);
export function installMediate(H) {
  const S = H.S, R = () => (S.med = S.med || {}), now = () => shiftNow(S), wk = () => Math.floor(now() / WEEKLEN);
  const busy = () => { const n = now(), a = (o) => Object.keys(o || {}).some((k) => o[k] && o[k].sh === n); return a((S.pow || {}).sc) || a(S.crt) || a(S.ccr) || a(S.cst) || (S.porch || {}).sh === n || (S.hal || {}).sh === n || ((S.ovh || {}).last || {}).sh === n || (S.elec || {}).sh === n || ((R().last || {}).sh === n) || (S.pwl || {}).sh === n; };
  const ready = (d) => now() >= 10 && R().wk !== wk() && !!DISPUTES[d] && !(R()[d]) && !!((S.grp || {})[d] || {}).met;
  const cafe = (W) => (W.lots || []).find((l) => l.door && l.kind === 'cafe');
  const reps = (d) => GROUPS[d].map((G, i) => (H.sayAs ? H.sayAs('grp' + d + (i ? 'b' : 'a'), { name: G.rep, icon: G.icon, role: G.name, look: stageLook(REPLOOK[G.rep]) }) : G.rep));
  function scene(d, at, place) { const D = DISPUTES[d], [a, b] = reps(d), who = (k) => (k === 'a' ? a : k === 'b' ? b : k), s = { good: 0, n: 0, inf: 0 }, know = ((S.ovh || {}).know || {})[d];
    const lines = [['narr', 'The café, a table in the back, three coffees. ' + D.set + ' ' + GROUPS[d][0].rep + ' sits on one side, ' + GROUPS[d][1].rep + ' on the other.']];
    D.x.forEach((x, i) => { lines.push([who(x[0][0]), x[0][1]]); const opts = x.slice(1).map((o) => ({ t: o[0], keepT: 1, fx: () => { s.n++; if (o[1]) s.good++; }, reply: [[who(o[2][0]), o[2][1]]] }));
      if (i === 1 && know && D.inf) opts.push({ t: D.inf[0], keepT: 1, fx: () => { s.n++; s.good++; s.inf = 1; }, reply: [[who(D.inf[1][0]), D.inf[1][1]]] }); /* what you heard in the back booth (neutral.js) */
      for (let j = opts.length - 1; j > 0; j--) { const k = (Math.random() * (j + 1)) | 0; [opts[j], opts[k]] = [opts[k], opts[j]]; } /* the move is the skill; its place on the list isn't */
      lines.push(['choice', opts, 'Mediating', { noIdle: 1, noQuiet: 1 }]); });
    H.dialogue(lines, () => { if (s.n < 3) return; finish(d, s.good, s.inf); const r = R()[d]; H.dialogue([[r.deal ? a : b, r.deal === 2 ? 'Write it down, officer. ' + D.deal[0] : r.deal === 1 ? 'Fine. ' + D.deal[1] : 'We\'re done here. Thank you for the coffee.']], () => { if (r.deal === 2 && globalThis.__pcScene && H.beat) H.beat(() => globalThis.__pcScene('sig:deal', () => {}, { a, b, at: place }), { after: 3, key: 'sigdeal' }); }, { kicker: 'MEDIATION · ' + place.toUpperCase(), ts: { kind: 'talk', place, mood: r.deal ? 'warm' : 'tense', cast: {} } }); },
      { kicker: 'MEDIATION · ' + place.toUpperCase(), focus: at, ts: { kind: 'talk', place, mood: 'tense', cast: {} } }); }
  function finish(d, good, inf) { const r = R(), deal = good >= 3 ? 2 : good >= 2 ? 1 : 0, g = (S.grp || {})[d]; r[d] = { deal, good, inf, sh: now() }; r.last = { d, sh: now() }; r.wk = wk();
    if (g && g.v) { g.v = g.v.map((x) => Math.max(0, Math.min(100, x + (deal === 2 ? 4 : deal ? 2 : -1)))); if (H.day) g.met = H.day(); } /* this week's sit-down is the day's meeting too (groups.js) */
    if (deal) { const G = (S.gzB = S.gzB || []), z = [GROUPS[d][0].short.replace(/^the /, '').replace(/^./, (c) => c.toUpperCase()) + ' and ' + GROUPS[d][1].short.replace(/^the /, '') + ' agree', DISPUTES[d].deal[deal === 2 ? 0 : 1]]; if (!G.some((x) => x[0] === z[0])) { G.push(z); while (G.length > 3) G.shift(); } }
    if (H.award) H.award(deal === 2 ? 40 : deal ? 25 : 5, deal ? 'an agreement' : 'the sit-down'); if (H.stat) { H.stat('mediation'); if (deal) H.stat('deeswin'); } if (H.buzz) H.buzz(deal ? 'ok' : 'bad');
    if (deal === 2 && STREET[d]) { const [at, sign, sub] = STREET[d], e = (S.ever = S.ever || {}), k = d + ':' + at; e.place = e.place || {}; if (!e.place[k]) { e.place[k] = { sign, sub, col: '#fde68a', why: 'An agreement over coffee' }; MARKS.push({ q: 'ever:' + k + ':' + sign, ever: 1, px: 1, d: +d, at, text: sign, sub, col: '#fde68a', ox: 0 }); } }
    const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('med_' + d, { deal }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 8, key: 'medq' });
    const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((x) => x.id === 'med').forEach((x) => C.drop(x));
    if (H.saveS) H.saveS(); }
  let pend = null;
  SEATS.push((I, lot) => { const W = H.W && H.W(); if (!W || !lot || lot.kind !== 'cafe') return null; const c = cafe(W); if (!c || c.name !== lot.name) return null; const l = R().last, live = l && l.sh === now() && l.d === W.did;
    if (!live && !(pend === W.did && ready(W.did))) return null; const d = W.did, [a, b] = GROUPS[d];
    return [a, b].map((G, i) => ({ id: 'med_' + i, name: G.rep, icon: G.icon, look: REPLOOK[G.rep], at: [[7 + i * 2, 5], [8 + i * 2, 6]], act() { if (R()[d]) H.dialogue([[reps(d)[i], R()[d].deal ? 'We shook on it. Now we see if it holds.' : 'Another time, officer.']], () => {}, { focus: [this.x, this.y] }); else scene(d, [this.x, this.y], lot.name); } })); });
  let shown = -1;
  function tick() { const W = H.W && H.W(), n = now(), r = R(); let ch = false;
    for (const d in DISPUTES) { const m = r[d]; if (!m || m.p || n <= m.sh) continue; m.p = 1; ch = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('med:' + d) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 12, key: 'meda' }); }); }
    const C = H.cues && H.cues(); if (C && C.drop && !(W && ready(W.did))) C.list.filter((c) => c.id === 'med').forEach((c) => C.drop(c));
    if (W && W.did != null && !W.inside && C && shown !== n && ready(W.did) && !busy()) { const l = cafe(W), G = globalThis.__pc; if (l && !(G && G.shopShut && G.shopShut(l) != null)) { shown = n; pend = W.did; ch = true;
      if (!C.list.some((c) => c.id === 'med')) C.add({ id: 'med', x: l.door[0] + .5, y: l.door[1] + 1.4, icon: '🤝', label: GROUPS[W.did][0].rep.split(' ').pop() + ' and ' + GROUPS[W.did][1].rep.split(' ').pop() + ' want you at their table, inside', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(l); } }); } }
    if (ch && H.saveS) H.saveS(); }
  return { tick, scene, finish, ready };
}
