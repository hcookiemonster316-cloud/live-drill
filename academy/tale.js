// Four main stories (owner's call, 2026-11-28: "3 other variations of the main quest, all with their own unique stories,
// characters and endings; the player randomly gets one and doesn't even know about the others until they play again").
// Every story walks the same five districts and asks the same lessons; the case, the people in it, who helps and who
// lies, and how it can end are different. A new cadet gets a story they haven't played (any story once all four are
// done); a save from before the stories existed keeps The Gray Sedan. New Game+ and starting over roll again.
//
// This module runs before the story data loads (story.js imports it), so the chosen story's file is the only one the
// browser downloads. Loop: the story (take the case, the city remembers); feeds the chapters, the rival who finds you on
// your beat (lassiter.js), the case file, the side cases that carry a story's clues and the graduation card.
export const TALES = [
  { id: 'sedan', ready: 1, title: 'The Gray Sedan', hook: 'A stolen car that keeps circling the plaza, and the man who swears he sold it.' },
  { id: 'fire', ready: 1, title: 'The Quiet Fire', hook: 'Small fires on lots nobody wants, until one of them is somebody\'s home.' },
  { id: 'staged', ready: 1, title: 'Staged', hook: 'Crashes with no injuries that somehow bill like disasters, and the tow truck that is always first.' },
  { id: 'hour', ready: 1, title: 'The Missing Hour', hook: 'One hour gone from an evidence log, and a case that should never have been dismissed.' }];
const KEY = 'patrolcity:v1', META = 'patrolcity:tales';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
export const seenTales = () => { const m = read(META); return Array.isArray(m) ? m.filter((id) => TALES.some((t) => t.id === id)) : []; };
export function markSeen(id) { const s = seenTales(); if (s.indexOf(id) < 0) s.push(id); try { localStorage.setItem(META, JSON.stringify(s)); } catch (e) {} return s; }
// stories finished (graduated), for the "Story 2 of ?" card
export const doneTales = () => { const m = read(META + ':done'); return Array.isArray(m) ? m : []; };
export function markDone(id) { const s = doneTales(); if (s.indexOf(id) < 0) s.push(id); try { localStorage.setItem(META + ':done', JSON.stringify(s)); } catch (e) {} return s; }
// only stories that are written can come up (ready); the rest join as they're finished
const READY = TALES.filter((t) => t.ready);
function roll() { const seen = seenTales(), pool = READY.filter((t) => seen.indexOf(t.id) < 0), P = pool.length ? pool : READY; const id = P[Math.floor(Math.random() * P.length)].id; markSeen(id); return id; }
function choose() {
  if (typeof window === 'undefined') return (globalThis.process && process.env && process.env.TALE) || 'sedan'; // tests that read the data without a browser
  const q = typeof location !== 'undefined' ? location.search : '', forced = (q.match(/[?&]tale=(\w+)/) || [])[1];
  if (forced && READY.some((t) => t.id === forced)) return forced; // tests and the Field Journal
  const save = read(KEY);
  if (save && save.tale && READY.some((t) => t.id === save.tale)) return save.tale;
  if (/[?&]mock\b/.test(q)) return 'sedan'; // test saves stay on the story the tests were written for
  if (save && save.tale !== '' && ((save.calls || 0) > 0 || Object.keys(save.story || {}).length)) { markSeen('sedan'); return 'sedan'; } // a cadet already on the old story keeps it
  return roll(); // a new cadet, starting over, or New Game+ (tale: '')
}
export const TALE = choose();
export const taleInfo = (id) => TALES.find((t) => t.id === (id || TALE)) || TALES[0];
