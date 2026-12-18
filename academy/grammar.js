// One scene grammar (cinematic rec 1, 2026-12-18). The opening's rules, in one place, for every scene player: the story
// and partner scenes (storycine.js), the call and side-case shots (cinema.js) and the dialogue camera (game.js).
//   fade up 0.6 s from black on a scene's first shot; a thought dissolves in 0.35 s; a title or a card dips through
//   black 0.3 s each way; a line that hits (HUSH) smash-cuts with no softening and the music holds its breath;
//   the next shot's sound leads its picture by 0.3 s; a cut waits up to half a beat to land on the music's beat.
// Every player reports the same events through one hook (gEvent), so the cutscene log, the playtest metric and the
// tests read one stream. Loop: every scene in the loop speaks one film language. Reads the cue clock (untilBeat);
// feeds the scene players, the playtest log and __grammar.
export const G = { fadeUp: .6, thought: .35, dip: .3, lead: .3, beatHold: .5 };
export const HUSH = /\b(dead|died|gone|confess|arrest(ed)?|it was (him|her|you)|lied|the truth|warrant)\b/i;
const LS = [];
export const onGrammar = (fn) => { LS.push(fn); };
export function gEvent(kind, src, at) { const e = [kind, src || '', Math.round(at != null ? at : performance.now())]; const L = (globalThis.__grammar = globalThis.__grammar || []); L.push(e); if (L.length > 300) L.splice(0, 100); LS.forEach((f) => { try { f(e); } catch (x) {} }); return e; }
// how long past a shot's end to hold so the cut lands on a beat: 0 when the beat is more than half a beat away
export function beatHold(stop) { const ub = stop && stop.untilBeat ? stop.untilBeat() : null; return ub && ub[0] > 0 && ub[0] <= ub[1] * G.beatHold ? ub[0] : 0; }
