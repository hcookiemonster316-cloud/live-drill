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
// key: the pool's name (its recent history); pool: strings or { t, is, needs, not, when }; o: { who, place, mood, known, truth }
export function mline(key, pool, o) { o = o || {}; const TS = pc().TST, P = (pool || []).filter(Boolean); if (!P.length) return '';
  if (!TS) { const e = P[0]; return typeof e === 'string' ? e : e.t; }
  TS.begin({ kind: 'street', place: o.place || '', mood: o.mood || 'warm', cast: { mk: { name: o.who || '' } }, known: o.known || [], truth: o.truth || [] });
  let t = TS.pick('mk:' + key, P, { mood: o.mood || 'warm' }); if (!t) { const e = P.find((x) => typeof x === 'string') || P[0]; t = typeof e === 'string' ? e : e.t; }
  try { TS.see(['mk', t, { ks: { topic: o.topic || key } }]); if (TS.amb) TS.amb('street', t); } catch (e) {} return t; }
