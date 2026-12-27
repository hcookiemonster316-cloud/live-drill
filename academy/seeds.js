// A hook seeded twice before it opens (journey rec 76, and the last of rec 64: a rumor case is heard as a rumor
// first). Anticipation grows when a thing is mentioned before you can go to it (Sanderson's promise and progress; the
// Alexandrian's existential lead before the access lead). A side case used to appear the moment its facts were
// learned, with no earlier mention. Now the next case in line in your district is mentioned twice first, in the world:
// Dispatch says it on the air as an aside, or someone passing says it as you go by (a regular you have met, when one
// stands close, and the case file credits them by name) (seeddata.js has both lines for
// every case). Each mention goes in your case file. Only after the second does its person wait for you, and the
// cadet's first thought when it opens remembers where they heard it.
// Loop: drive the city (the radio and the street talk about it) -> take the case. Reads the side cases (story.js,
// sidequests.js) and their gates, your district and story progress, the people near you; feeds the side-case board
// (a case opens only after its two mentions), the case file (a note for each mention), the case's offer (a line that
// pays the mentions off) and the stat How to Play counts. Timing goes through the pacing director (H.beat), one
// mention at a time, at least 75 seconds of street time apart, never during a call, a scene or indoors.
// Safety: a case that waits more than two shifts (or eight minutes on the street) for its mentions opens anyway; a
// save from before this keeps every case it already had on offer; the tests' mock mode leaves the gate off unless the
// URL says &seeds. It also plays the call log's patterns (patterns.js): one routine call a shift at the same place, on the
// radio, from your second shift in that district, into the case file as a radio log line; after three, hooks2.js opens the
// door. Lazy: hooks2.js loads it. Save key: S.j13s = { h: { id: ['r'|'s', ...] }, ok: { id: 1 }, w: { id: shift }, g, p: { lg: [shift] } }.
import { SEEDS, RECALL } from './seeddata.js';
import { cases } from './hookwhy.js';
import { PATTERNS } from './patterns.js';
const GAP = 75e3, WAIT_SH = 2, WAIT_MS = 8 * 60e3, UNITS = ['Central', 'Eastside', 'Riverside', 'Industrial', 'Justice Row'];
export let LIVE = null; /* the running copy, for the tests */
export function installSeeds(H) {
  const S = H.S, G = () => globalThis.__pc || {}, R = () => { const r = (S.j13s = S.j13s || {}); r.h = r.h || {}; r.ok = r.ok || {}; r.w = r.w || {}; return r; };
  const loc = typeof location !== 'undefined' ? location.search : '', MOCK = /[?&]mock\b/.test(loc), FLAG = /[?&]seeds\b/.test(loc);
  const on = !MOCK || FLAG, shiftNow = () => ((S.stat || {}).shifts || 0);
  const free = () => { try { return FLAG ? !!(H.idle && H.idle() && H.quiet && H.quiet()) : !!(H.free && H.free()); } catch (e) { return false; } };
  const ALL = cases().filter((q) => SEEDS[q.id]);
  let armed = false, lastT = 0, t0 = {}, pend = 0, cur = null;
  const reqOK = (q) => (S.unlocked || []).includes(q.d) && (!q.req || ((S.story || {})[q.req[0]] || 0) >= q.req[1]);
  // the cadet remembers where they heard it: one thought added to the offer, right before the "why it's yours" line
  function recall(q) { if (q._seedSaid || !Array.isArray(q.offer)) return; const h = R().h[q.id] || [], t = RECALL[(h[0] || 's') + (h[1] || 's')]; if (!t) return; q._seedSaid = 1;
    const i = q._why ? q.offer.length - 1 : q.offer.length; q.offer.splice(i, 0, ['@think', t]); }
  // the gate: a case's own need, and its two mentions (or a long enough wait)
  ALL.forEach((q) => { const need0 = q.need; q._need0 = need0; q.need = (S0) => { if (need0 && !need0(S0)) return false; if (!armed) return true; const r = R(); if (r.ok[q.id]) return true;
    if (q === cur) { /* only the case being mentioned now can outwait its mentions */ if (r.w[q.id] == null) r.w[q.id] = shiftNow(); const now = Date.now(); t0[q.id] = t0[q.id] || now;
      if (shiftNow() - r.w[q.id] >= WAIT_SH || now - t0[q.id] >= WAIT_MS) { r.ok[q.id] = 1; r.rel = (r.rel || 0) + 1; return true; } }
    return false; }; });
  ALL.forEach((q) => { const r = R(); if (r.ok[q.id] && (r.h[q.id] || []).length >= 2 && (S.side || {})[q.id] == null) recall(q); });
  // the next case in line in this district that still needs a mention
  function next(W) { const r = R(); for (const q of ALL) { if (q.d !== W.did || (S.side || {})[q.id] != null || r.ok[q.id] || (r.h[q.id] || []).length >= 2 || !reqOK(q) || (q._need0 && !q._need0(S))) continue; return q; } return null; }
  function say(q, W) { const r = R(), h = (r.h[q.id] = r.h[q.id] || []), sd = SEEDS[q.id][h.length]; if (!sd) return false; const [k, t] = sd;
    let from = null; /* a regular you know says it, when one is close; otherwise whoever is passing */
    if (k === 's') { const P = G().P, peds = G().peds || [], bk = (G().POLB && G().POLB()) || null; if (!P || !bk) return false;
      const rg = (G().regs || []).find((r) => r.n && !r.n.gen && r.n.name && r.n.id !== q.giver && !String(r.n.name).replace(/^(Mr|Mrs|Ms|Sgt|Dr)\.\s*|\s*\(.*\)$/g, '').split(' ').some((w) => w.length > 2 && t.indexOf(w) >= 0) && ((S.npc || {})[r.n.id] || 0) > 0 && Math.hypot(r.x - P.x, r.y - P.y) < 8 && !bk.some((b) => b.e === r));
      const p = rg || peds.find((e) => !e.busy && !e.bike && !e.dog && Math.hypot(e.x - P.x, e.y - P.y) < 5 && !bk.some((b) => b.e === e)); if (!p) return false; bk.push({ e: p, text: t, t: 6.5, t0: 6.5 }); if (rg) { from = rg.n.name; if (H.stat) H.stat('seedRegular'); } }
    else { if (!H.radio) return false; H.radio(H.disp ? H.disp().label : 'Dispatch', t); }
    h.push(k); lastT = Date.now(); if (H.note) { try { H.note((from ? 'Heard from ' + from + ': ' : k === 's' ? 'Heard on the street: ' : 'Heard on the radio: ') + t); } catch (e) {} }
    if (H.stat) H.stat('seedHeard'); if (h.length >= 2) { r.ok[q.id] = 1; recall(q); } if (H.saveS) H.saveS(); return true; }
  // patterns in the call log (patterns.js, journey 70): one routine call a shift at the same place, from your second shift in the district
  const dsh = (d) => ((S.stat || {})['d' + d + 'shifts'] || 0);
  function logDue(W) { const pt = PATTERNS.find((x) => x.d === W.did); if (!pt || dsh(W.did) < 1) return null; const p = (R().p = R().p || {})[pt.id] || []; return p.length < 3 && p[p.length - 1] !== shiftNow() ? pt : null; }
  function logSay(pt) { const r = R(), p = (r.p[pt.id] = r.p[pt.id] || []), t = pt.log[p.length]; if (!t || !H.radio) return false; const line = UNITS[pt.d] + ' units, ' + t; H.radio(H.disp ? H.disp().label : 'Dispatch', line);
    p.push(shiftNow()); lastT = Date.now(); if (H.note) { try { H.note('Radio log: ' + line); } catch (e) {} } if (H.stat) H.stat('patternLog'); if (H.saveS) H.saveS(); return true; }
  function tick() { if (!on) return; const W = H.W && H.W(); if (!W || W.did == null) return; const r = R();
    if (!armed) { /* a save from before the mentions keeps what it already had on offer */ if (!r.g) { r.g = 1; if (shiftNow() > 0 || Object.keys(S.side || {}).length) { const sa = G().sideAvail; ALL.forEach((q) => { if ((S.side || {})[q.id] != null || (sa && q.d === W.did && sa(q))) r.ok[q.id] = 1; }); } }
      armed = true; return; }
    cur = next(W);
    if (pend && Date.now() - pend < 90e3 || W.inside || Date.now() - lastT < GAP || !free()) return; const lg = logDue(W);
    if (lg) { pend = Date.now(); if (H.beat) H.beat(() => { pend = 0; const W2 = H.W && H.W(); if (W2 && W2.did === lg.d && free() && logDue(W2) === lg) logSay(lg); }, { after: 4, key: 'j13l' }); else { pend = 0; logSay(lg); } return; }
    const q = cur; if (!q) return;
    pend = Date.now(); const go = () => { pend = 0; const W2 = H.W && H.W(); if (!W2 || W2.did !== q.d || !free()) return; say(q, W2); };
    if (H.beat) H.beat(go, { after: 4, key: 'j13s' }); else go(); }
  return (LIVE = { tick, next: () => next(H.W && H.W()), say: (q) => say(q, H.W && H.W()), state: R, get armed() { return armed; }, diag: () => ({ free: free(), pend, lastT, cur: cur && cur.id }), logDue: () => logDue(H.W && H.W()), logSay, ALL });
}
