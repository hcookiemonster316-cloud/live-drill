// When a case stalls, something walks through the door first (journey rec 111; Chandler via the Alexandrian: "have a guy
// with a gun walk through the door", and make the event carry a clue). pacing.js used to answer five quiet minutes on
// the same step with the partner saying what holds it up. Now the first nudge is an event in the world that points at
// the stuck step and leaves a clue in the case file: the story's own threat is seen near the place you need (a gray
// sedan idling outside it, smoke on the wind there, a raincoat on the corner, a wrecker parked with its lights off), or,
// on a side case, the person who asked for you calls your work cell from there. The partner's plain hint stays as the
// second nudge, five minutes later. Nothing opens on the screen: a radio line and a case-file note.
// Loop: drive the city (an event pulls you) -> the case's next step -> the city remembers (the note in your file).
// Reads the active step and its place (pacing.js passes them), the story you're playing (its chapter title) and the case's
// person; feeds the radio, the case file and the stat How to Play counts. Lazy: pacing.js loads it at the first stall.
import { DQ_MAIN } from './dqdata.js';
const TITLES = Object.keys(DQ_MAIN); // in story order: five chapters each of the Gray Sedan, the Quiet Fire, the Missing Hour, Staged
const UNITS = ['Central', 'Eastside', 'Riverside', 'Industrial', 'Justice Row'];
// what each story's trouble looks like from across the street, and the clue it leaves; {p} is the place
const MOTIF = [
  [(p) => 'a caller says a gray sedan was idling outside ' + p + ' a minute ago, no hubcaps, driver in sunglasses. It pulled off when the caller came out.', (p) => 'A gray sedan, no hubcaps, idling outside ' + p + '. It left when someone came out.'],
  [(p) => 'a caller smells smoke on the wind by ' + p + '. Engine 2 checked the block and found nothing burning. The caller says it smelled like the shed fire.', (p) => 'Smoke on the wind near ' + p + ', like the shed fire; Engine 2 found nothing burning.'],
  [(p) => 'a graphite SUV with a new front bumper sat across from ' + p + ' for twenty minutes, a caller says. Gone before anyone got a plate.', (p) => 'A graphite SUV with a new front bumper waited across from ' + p + ' for twenty minutes; no plate.'],
  [(p) => 'a wrecker with its light bar dark has been parked near ' + p + ' with the engine running, a caller says. No crash called in.', (p) => 'A wrecker, lights dark, engine running, parked near ' + p + ' with no crash called in.']];
const story = (title) => { const i = TITLES.indexOf(title); return i < 0 ? 0 : Math.floor(i / 5); };
// the event for the step you're stuck on, or null (pacing.js says its plain hint instead)
export function eventFor(a, st, place, did, giver) { if (!a || !st || !place) return null;
  if (a.side) { if (!giver || !giver.name) return null; const nm = giver.name;
    return { who: nm, line: '(on your work cell) Officer? ' + nm + '. I\'m at ' + place + '. Something about ' + a.title + ' just came back to me, and I\'d rather say it to your face.', note: a.title + ': ' + nm + ' called your work cell from ' + place + ', with something to tell you in person.' }; }
  const m = MOTIF[story(a.title)]; return { who: 'Dispatch', line: UNITS[did] + ' units, ' + m[0](place), note: a.title + ': ' + m[1](place) };
}
// pacing.js's first nudge: the event for the active step, on the radio and in the case file; returns its line, or null
export function stall(H) { const a = H.activeQ(), st = a && a.step, t = H.stepTarget(), place = t && t.lot ? t.lot.name : null; if (!a || !st || !place) return null;
  const gv = a.side && a.q ? (H.NPCS || []).find((n) => n.id === a.q.giver) : null, ev = eventFor(a, st, place, H.did(), gv); if (!ev) return null;
  H.radio(ev.who, ev.line); if (H.objectiveFlash) H.objectiveFlash(); const G = globalThis.__pc; try { if (G && G.CASE && G.CASE.note) G.CASE.note(ev.note); if (G && G.stat) G.stat('stallClue'); } catch (e) {} return ev.line; }
