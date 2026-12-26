// The weather has a past (journey rec 28). Riverside measures time by water: "before the '04", "the year of the '85".
// Three flood gauge posts stand on Riverside's streets (the marina's dock post, Paddle Street, the Riverwalk's
// corner), each cut with the years the river came in: 1926, 1950, 1985, 2004, 2017, the oldest highest. They are drawn
// in the world from our own pixels (a weathered white post, ink ticks, year plates in a 3x5 hand-made numeral, the
// marina's little frog on the top line), lit from the upper left. Miss Pearl dates her life by them: ask her about the
// post and she tells you she was born between the '26 and the '50, married after one line and buried a car under
// another; that gives you a page (High Water) whose years pin on the timeline. If the storm comes through (the
// disaster-response quest, Iris), a new line is cut on every post, IRIS, and Pearl's next answer is about the night you
// were out in it, so a story you played leaves a mark you can walk up to.
// Loop: the city remembers. Reads the turning points (S.ever.log, arcs.js) and Pearl's talk (S.thDone); feeds the
// street (act2.js MARKS, drawn by rewards.js), the Lore tab and timeline (story.js LORE), RP. Lazy: truths.js loads
// it; its check rides the truths' one-second tick. Each post is painted once into a cached canvas (rewards.js MSP) and
// repainted only when IRIS is cut.
import { MARKS } from './act2.js';
import { LORE } from './story.js';
import { THREADS } from './convo.js';

export const YEARS = [[1926, 59, 'r'], [2004, 47, 'l'], [1950, 40, 'r'], [1985, 33, 'l'], [2017, 25, 'r']]; /* [year, height in pixels above the street, label side] */
const IRIS = ['IRIS', 50, 'r'], POSTS = [['Riverside Marina', 1.6, 1], ['Willow Street', 3.4, 0], ['Riverwalk', 2.4, 0]]; /* [place, offset along the curb, the frog] */
// a numeral and three letters, 3x5, drawn by hand (rows top to bottom, bits left to right)
const GL = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 1, 2, 2], 8: [7, 5, 7, 5, 7], I: [7, 2, 2, 2, 7], R: [6, 5, 6, 5, 5], S: [7, 4, 7, 1, 7] };
const INK = 'rgba(12,16,28,.9)';
function glyphs(g, s, x, y, col) { g.fillStyle = col; for (const ch of s) { const G = GL[ch]; if (G) for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (G[r] & (4 >> b)) g.fillRect(x + b, y + r, 1, 1); x += 4; } }
// one post, painted once: art pixels at the people's pixel size (0.7 units each); the street at the bottom
export function postSprite(frog, iris) { const W = 48, Hh = 66, c = document.createElement('canvas'); c.width = W * 2; c.height = Hh * 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.scale(2, 2);
  const px = 18, pw = 6, top = 3, base = Hh - 1, at = (h) => base - h;
  g.fillStyle = INK; g.fillRect(px - 3, base - 4, pw + 6, 4); g.fillStyle = '#8b8f99'; g.fillRect(px - 2, base - 3, pw + 4, 3); g.fillStyle = '#b4b8c2'; g.fillRect(px - 2, base - 3, pw + 4, 1); /* the concrete footing */
  g.fillStyle = INK; g.fillRect(px - 1, top - 1, pw + 2, base - 3 - top + 1); /* the ink line around the post */
  for (let y = top; y < base - 3; y++) { const wet = y > at(47); g.fillStyle = wet ? '#cfc8b0' : '#e8e0c9'; g.fillRect(px, y, pw, 1); g.fillStyle = wet ? '#e2dcc4' : '#fbf6e6'; g.fillRect(px, y, 1, 1); g.fillStyle = wet ? '#7f8aa0' : '#9aa5ba'; g.fillRect(px + pw - 1, y, 1, 1); } /* lit from the upper left; below the 2004 line it stays stained */
  g.fillStyle = '#fbf6e6'; g.fillRect(px, top, pw - 1, 1); /* the cap catches the light */
  const marks = YEARS.map(([y, h, s]) => [String(y).slice(2), h, s, y === 1926 ? '#b91c1c' : '#1f2a44']); if (iris) marks.push([IRIS[0], IRIS[1], IRIS[2], '#1d4ed8']);
  for (const [lab, h, side, col] of marks) { const y = at(h); g.fillStyle = col; g.fillRect(px - 2, y, pw + 4, 1); /* the cut line, a little proud of the post */
    const w = lab.length * 4 + 3, x = side === 'r' ? px + pw + 3 : px - 3 - w; g.fillStyle = INK; g.fillRect(x - 1, y - 4, w + 2, 9); g.fillStyle = '#1b2236'; g.fillRect(x, y - 3, w, 7); g.fillStyle = '#2b3552'; g.fillRect(x, y - 3, w, 1); glyphs(g, lab, x + 2, y - 2, lab === 'IRIS' ? '#93c5fd' : '#f1ead6'); }
  if (frog) { const y = at(59) - 3; g.fillStyle = INK; g.fillRect(px + 1, y - 1, 5, 4); g.fillStyle = '#4d9c4a'; g.fillRect(px + 2, y, 3, 2); g.fillStyle = '#86c36f'; g.fillRect(px + 2, y, 1, 1); g.fillStyle = '#0b0f1c'; g.fillRect(px + 4, y, 1, 1); } /* somebody's frog, sitting on the '26 */
  c.lw = W * .7; c.lh = Hh * .7; c.ox = c.lw / 2; c.oy = c.lh - 1; return c; }

const PAGE = { id: 'highwater', title: 'High Water', text: 'Three posts on Riverside\'s streets carry the river\'s own calendar: 1926, 1950, 1985, 2004, 2017, cut where the water stopped. The oldest line is the highest; the town built up and back from the river after it, and the river kept coming anyway. Miss Pearl was born between the 1926 and the 1950 lines and dates everything since by the posts. People here say "before the \'04" the way other towns say a year.' };

export function installHighWater(H) {
  const S = H.S, R = () => (S.hiwater = S.hiwater || {}), log = () => ((S.ever || {}).log || []), stormed = () => log().some((x) => x.id === 'q2:storm');
  const gated = (arr) => { arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as money.js */
  const P = THREADS.pearl; if (P) { gated(P); if (!P.some((x) => x.k === 'water')) P.push({ k: 'water', o: 'What are the lines on the post down the street?',
      a: 'My calendar. Every line is a year the river came in. I was born between the \'26 and the \'50, so I\'ve seen all but the top one.',
      r: [['c:A calendar, how?', 'I married the spring after the \'50. My grandson came the year of the \'85. The \'04 took my car and left my husband\'s chair.'], ['w:That\'s a lot of water to live through.', 'Water goes down. You\'re still standing in your kitchen after. That\'s the part nobody paints on a post.'], ['f:Which line is yours?', 'The one they haven\'t cut yet. I intend to be late for it.']] });
    if (!P.some((x) => x.k === 'iris')) P.push({ k: 'iris', need: (S0) => ((S0.ever || {}).log || []).some((x) => x.id === 'q2:storm') && (S0.thDone || {})['pearl:water'] != null,
      o: 'Did you see they cut a new line on the post?', a: 'Iris. Under the \'26, over the \'04. I watched them do it. Somebody had to see it go on straight.',
      r: [['c:Where were you that night?', 'Third floor, with a flashlight and the radio. I heard your unit on it.'], ['w:I\'m glad you were safe.', 'I was. I\'ll date things by that night now. "The year the cadet came through."'], ['f:Is there room left on the post?', 'Plenty at the bottom. Let\'s keep it there.']] }); }
  let iris = null;
  function sync() { const st = stormed(); if (st === iris) return; iris = st; for (let i = MARKS.length - 1; i >= 0; i--) if (MARKS[i].hw) MARKS.splice(i, 1);
    if (typeof document === 'undefined') return; POSTS.forEach(([at, ox, frog]) => MARKS.push({ q: 'hw:' + at + (st ? ':iris' : ''), hw: 1, always: 1, d: 2, at, ox, oy: -.25, spr: () => postSprite(frog, st) })); }
  function tick() { sync(); const r = R(), D = S.thDone || {};
    if (D['pearl:water'] != null && !r.heard) { r.heard = 1; S.lore = S.lore || {}; S.lore['chr:highwater'] = 1; if (!LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:highwater', text: PAGE.text });
      if (H.award) H.award(10, 'Miss Pearl\'s calendar'); if (H.stat) H.stat('highWater'); if (H.saveS) H.saveS(); }
    if (D['pearl:iris'] != null && !r.iris) { r.iris = 1; if (H.award) H.award(10, 'a line for Iris'); if (H.stat) H.stat('highWater'); if (H.saveS) H.saveS(); } }
  if ((S.lore || {})['chr:highwater'] && !LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:highwater', text: PAGE.text });
  sync();
  return { tick, stormed };
}
