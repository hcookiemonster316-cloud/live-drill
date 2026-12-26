// Ghost routes of the old city (journey rec 13). The Meridian Traction Company ran a streetcar from the depot in Central
// out to the Teague ferry landing in Riverside, 1913 to 1959. The city paved over it and never pulled the rails up: they
// show through the worn asphalt (world.js GHOST, painted into the ground chunks), and following them leads to three
// forgotten stops, each with its own secret: a plaque in the curb at the depot, a motorman's letter behind an old
// timetable frame, and the brass ring at the end of the line, which leads to the old man who rode the last car (Captain
// Hal, a hook in cliff.js that he answers at the marina). Each stop is a quiet look on the street, written as a scene on
// talkstate (ts), a page in the Lore tab with its year (so the timeline pins it), and RP on the Exploration track.
// Loop: drive the city -> the city remembers. Reads the district (world.js GHOST, the walk tiles), feeds the Lore tab and
// timeline (story.js LORE), rewards.js's Exploration track (the award's reason), the hooks (cliff.js gl_car) and Hal's
// talk (convo.js THREADS). Lazy (truths.js loads it); no per-frame work: tick() rides arcs.js's one-second tick.
import { GHOST, T } from './world.js';
import { LORE } from './story.js';
import { THREADS } from './convo.js';

// each stop: where along the line (the walk tile nearest x on the row beside the rails), its scene, its page
export const STOPS = [
  { id: 'gl_plaque', d: 0, side: -1, x: 63, title: 'Car Stop 4, 1913', label: 'An iron plate in the curb',
    lines: [['narr', 'An iron plate set into the curb, worn smooth by a hundred years of shoes: MERIDIAN TRACTION CO. · CAR STOP 4 · 1913.'],
      ['narr', 'In the lane beside it, two steel rails show through where the asphalt wore thin. They run west, away from the depot.'],
      ['@think', 'Somebody paved a whole railway and left the stops behind.']],
    text: 'A cast-iron curb plate outside the Downtown Transit Center: "MERIDIAN TRACTION CO. · CAR STOP 4 · 1913." The streetcar ran from the depot to the Teague ferry landing on the river for a nickel. When the line closed, the city paved over the rails instead of pulling them up. They still show through in the lane outside.' },
  { id: 'gl_letter', d: 0, side: -1, x: 29, title: 'The Motorman\'s Letter, 1959', label: 'An old timetable frame on the bench',
    lines: [['narr', 'The bus bench here is bolted to an older stone base. Behind its cracked timetable frame, an envelope, yellow and soft as cloth.'],
      ['narr', '"To whoever takes the tracks up. I ran the last car tonight, 1959. One fare the whole way to the river: a man and his little boy."'],
      ['narr', '"The boy rang the bell at every stop, even the ones nobody used anymore. Somebody ought to remember that. E. Brandt, motorman."'],
      ['@think', 'Nobody took the tracks up. So this has waited here since 1959.']],
    text: 'A letter behind the timetable frame of an old car stop in Central, signed E. Brandt, motorman: "To whoever takes the tracks up. I ran the last car tonight, 1959. One fare the whole way to the river: a man and his little boy. The boy rang the bell at every stop, even the ones nobody used anymore. Somebody ought to remember that."' },
  { id: 'gl_river', d: 2, side: -1, x: 123, title: 'End of the Line', label: 'An iron post at the end of the rails',
    lines: [['narr', 'The rails stop here, a block short of the marina, at an iron post painted over so many times it has no edges left.'],
      ['narr', 'Near the top, a brass ring where the stop bell used to hang. Every other inch of the post is dull. The ring is bright, like a hand still touches it.'],
      ['@think', 'Stop 11. The end of the line. Somebody walks past here and still reaches up.']],
    text: 'The streetcar\'s last stop, Stop 11, a block from Riverside Marina: an iron post where the stop bell hung until 1959. The paint is a hundred coats thick, but the brass ring at the top is polished bright.' }];
// what Hal says when you ask (his page carries his name)
const HAL = { k: 'streetcar', o: 'Did you ever ride the old streetcar?', a: 'Rode the last one. Nineteen fifty-nine, I was six. My father held me up to ring the bell at every stop, all the way to the ferry landing. The motorman let me. Never said a word.',
  r: [['w:The motorman wrote it down. Somebody remembered.', 'Brandt wrote it down? Well. Then two of us remember.'], ['c:Why every stop?', 'Because it was the last time anybody would. I was six. It seemed like the job.'], ['f:Is that your hand on the brass ring?', 'Every morning on the way to the boats. Somebody has to keep it bright.']] };
const HAL_PAGE = { id: 'gl_hal', title: 'Captain Hal, on the Last Car', text: 'Captain Hal, at the marina: "I rode the last streetcar, 1959. I was six. My father held me up to ring the bell at every stop, all the way to the ferry landing. The motorman let me. I still touch the ring on the post at the end of the line, every morning on the way to the boats."' };

const gated = (arr, S) => { if (!arr) return; arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as cityhist.js: a thread with need(S) shows once it's true */

// the walk tile on the stop's side of the rails nearest its x (the row beside the rails, -1 north, +1 south)
export function stopAt(W, st) { const G = GHOST[st.d]; if (!G || !W || !W.at) return null; const y = G.row + (st.side < 0 ? -1 : 2);
  for (let dx = 0; dx < 8; dx++) for (const x of [st.x - dx, st.x + dx]) if (W.at(x, y) === T.WALK) return [x + .5, y + .5]; return null; }

export function installGhostLine(H, rec) {
  const S = H.S, R = () => { const r = rec(); return (r.gl = r.gl || {}); }, shifts = () => (S.stat || {}).shifts || 0, HK = () => H.arcs && H.arcs.hooks;
  const page = (p) => { if (!LORE.some((e) => e.id === p.id)) LORE.push({ id: p.id, title: p.title, when: 'chr:' + p.id, text: p.text }); S.lore = S.lore || {}; if (!S.lore['chr:' + p.id]) { S.lore['chr:' + p.id] = 1; return true; } return false; };
  STOPS.forEach((st) => { if (R()[st.id]) page(st); }); if ((S.lore || {})['chr:gl_hal']) page(HAL_PAGE); /* pages already found stay */
  { const list = THREADS.hal; if (list) { gated(list, S); if (!list.some((x) => x.k === 'streetcar')) list.push(Object.assign({ need: (S0) => !!((S0.lore || {})['chr:gl_letter']) }, HAL)); } } /* Hal answers once you've read the letter */
  function look(st) {
    H.dialogue(st.lines.map((l) => (st.id === 'gl_river' && l[0] === '@think' && R().gl_letter ? ['@think', 'The boy who rang the bell at every stop. Somebody at the marina would know.'] : l)), () => {
      const r = R(); if (r[st.id]) return; r[st.id] = shifts(); page(st); const n = STOPS.filter((x) => r[x.id]).length;
      if (H.award) H.award(n === STOPS.length ? 45 : 20, 'streetcar secret'); if (H.stat) H.stat('ghostStop'); if (H.buzz) H.buzz('ok');
      if (st.id === 'gl_letter') { const q = HK() && HK().open ? HK().open('gl_car') : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 3, key: 'glQ' }); }
      else if (H.beat) H.beat(() => H.jot('🚏 ' + st.title + ': in your journal\'s Lore. ' + (n < STOPS.length ? n + ' of ' + STOPS.length + ' old stops found.' : 'Every stop on the old line.')), { after: 3, key: 'glJ' + st.id });
      if (H.saveS) H.saveS(); }, { kicker: 'THE OLD STREETCAR LINE', ts: { kind: 'look', place: st.d === 2 ? 'Riverside' : 'Central District', mood: 'quiet', cast: {} } }); }
  function tick() { const W = H.W && H.W(), C = H.cues && H.cues(), r = R();
    if ((S.thDone || {})['hal:streetcar'] != null && !r.hal) { r.hal = shifts(); if (page(HAL_PAGE) && H.stat) H.stat('ghostHal'); if (HK() && HK().event) HK().event('gl:hal'); if (H.saveS) H.saveS(); } /* Hal's answer pays the hook */
    if (!W || !C || W.inside || shifts() < 1) return;
    for (let i = C.list.length - 1; i >= 0; i--) { const c = C.list[i], st = c._gl && STOPS.find((x) => x.id === c._gl); if (st && st.d !== W.did) C.drop(c); } /* a stop's cue stays in its own district */
    STOPS.forEach((st) => { if (st.d !== W.did || r[st.id] || C.list.some((x) => x.id === st.id)) return; const p = stopAt(W, st); if (!p) return;
      C.add({ id: st.id, _gl: st.id, x: p[0], y: p[1], icon: '🚏', label: st.label, tag: 'The old streetcar line', w: 1, ttl: 1e9, seenR: 6, kind: 'look', remember: false, act: () => look(st) }); }); }
  return { tick, look, STOPS };
}
