// The street lines of the marks (marks21-23: the aftermath, the grill, the reader, the shop back open, the park, the crew,
// the plaque's neighbor, the shop that gave up, the county deputy) go through the shared conversation state
// (talkstate.js, owner 2026-12-20) instead of a fixed list picked by a hash: each line opens a short street conversation
// with its speaker and what they know (the place, what happened there, how it ended), the pool's entries carry what
// must be true of the moment (day, night, rain, morning...) and what the speaker has to know, and talkstate's pick
// chooses only among the lines that fit, the one heard longest ago first (its recent history is kept in the save, so a
// line rests across shifts). The line is then logged as said, on the street's ambient channel too.
// Loop: the city remembers -> what a person says about it. Reads talkstate (state, recent history) and the clock and
// weather through it; feeds the street bubble (shown.js's stage) and the dialogue test's log.
// Cheap: one filter over a handful of entries per line, a few times a shift.
const pc = () => globalThis.__pc || {};
import { sexOf } from './persona.js';
// One look per person who comes back (coordinator, 2026-12-28: the talk card's portrait and the sprite on the stage or
// the street must be the same person, and the same as the caller from the original call). Read as the call ends:
// the call's own caller look when the name matches (castLook('caller'), the face you saw on that call); otherwise a
// look made from the name alone (their sex from the name, colours from its hash), so it never changes between visits.
// Kept with the memory (witness, family, visitor) and passed to sayAs AND spawn, so both draw from one object.
const LKK = ['ph', 'shirt', 'pants', 'skin', 'hair', 'sex', 'kid', 'age'], hsn = (t) => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
export function callerLook(name) { const p = pc(), sp = p.speakerOf && p.speakerOf('caller'); if (!name || !sp || String(sp.name) !== String(name) || !p.castLook) return null; const l = p.castLook('caller'); if (!l) return null; const o = {}; for (const k of LKK) if (l[k] != null) o[k] = l[k]; return o; }
export function nameLook(name) { const h = hsn(name || 'someone'); return { ph: h % 997, sex: sexOf(name, '', name), shirt: ['#c0392b', '#2e86de', '#16a085', '#8e44ad', '#e67e22', '#2c3e50', '#d35400', '#27ae60'][(h >>> 3) % 8], pants: ['#1e293b', '#3b4a5c', '#5d4037'][(h >>> 7) % 3], skin: ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a0662f'][(h >>> 10) % 6], hair: ['#2b1d14', '#5a3825', '#1a1a1a', '#b07b3c', '#3b2416'][(h >>> 13) % 5] }; }
export const personLook = (name) => callerLook(name) || nameLook(name);
// key: the pool's name (its recent history); pool: strings or { t, is, needs, not, when }; o: { who, place, mood, known, truth }
export function mline(key, pool, o) { o = o || {}; const TS = pc().TST, P = (pool || []).filter(Boolean); if (!P.length) return '';
  if (!TS) { const e = P[0]; return typeof e === 'string' ? e : e.t; }
  TS.begin({ kind: 'street', place: o.place || '', mood: o.mood || 'warm', cast: { mk: { name: o.who || '' } }, known: o.known || [], truth: o.truth || [] });
  let t = TS.pick('mk:' + key, P, { mood: o.mood || 'warm' }); if (!t) { const e = P.find((x) => typeof x === 'string') || P[0]; t = typeof e === 'string' ? e : e.t; }
  try { TS.see(['mk', t, { ks: { topic: o.topic || key } }]); if (TS.amb) TS.amb('street', t); } catch (e) {} return t; }
