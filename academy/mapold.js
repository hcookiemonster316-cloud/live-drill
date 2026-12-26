// The 1926 map as an overlay (journey rec 22). Ms. Okafor keeps the city's 1926 survey map in the Central Library's map
// drawer; once you've found the streetcar's curb plate (ghostline.js) and read the founding page, you can ask her about
// the old line and she lets you photograph it. From then on the full map has a "1926 map" layer: the city as the
// surveyor inked it, on old paper. The town grid was half as dense (every other street), the rest was orange groves in
// rows, and the Meridian Traction line ran down its lane with its stops marked. Laid over today's district, it shows what
// was paved, what was planted, and where the rails still are.
// Loop: the city remembers -> drive the city. Reads the district layout (world.js), the streetcar (world.js GHOST,
// ghostline.js STOPS) and Okafor's talk (convo.js THREADS); feeds the full map (fullmap.js OVERLAYS), the Lore tab and
// timeline (a page with its year) and the Exploration track. Painted once per district into one canvas in the map's
// tile space and cached; nothing per frame.
import { GHOST, T } from './world.js';
import { OVERLAYS } from './fullmap.js';
import { LORE } from './story.js';
import { THREADS } from './convo.js';
import { STOPS, stopAt } from './ghostline.js';

const PAGE = { id: 'map1926', title: 'The 1926 Survey Map', text: 'The city surveyor\'s map of Port Meridian, 1926, from the Central Library\'s map drawer: every other street of today\'s grid, orange groves in rows where the rest of the city is now, and the Meridian Traction Company\'s streetcar line inked down one lane with its stops. Ms. Okafor let you photograph it. It\'s a layer on your full map now.' };
const TH = { k: 'map1926', o: 'Is there an old map that shows the streetcar line?', a: 'The 1926 survey. Map drawer four, the one that sticks. The surveyor inked the rails in red because he rode them to work. You may photograph it. You may not breathe on it.',
  r: [['c:Why only every other street?', 'Because the rest were groves. The city filled in the grid when the oranges stopped paying. Look at it next to today\'s map. You\'ll see.'], ['w:Thank you for trusting me with it.', 'I trust the camera. You I\'m still deciding about. Gloves are on the table.'], ['f:Red for the rails. He liked his streetcar.', 'He liked being on time. The depot clock was another matter.']] };

const gated = (arr, S) => { if (!arr) return; arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as cityhist.js */

const CACHE = new Map();
// the old map, in the full map's tile space (PX pixels a tile): paper, groves, the 1926 grid, the line and its stops
export function paintOld(W, N, PX) { const key = W.did + ':' + PX; if (CACHE.has(key)) return CACHE.get(key);
  const c = document.createElement('canvas'); c.width = c.height = N * PX; const g = c.getContext('2d');
  g.fillStyle = 'rgba(186,150,96,.34)'; g.fillRect(0, 0, N * PX, N * PX); // the paper, laid over today
  const road = (v) => v % 11 === 0 || v % 11 === 1, old = (v) => Math.floor(v / 11) % 2 === 0; // the 1926 grid: every other street
  const grove = [], ink = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const t = W.at(x, y);
    if (t === T.WATER) continue;
    if ((road(x) && old(x)) || (road(y) && old(y))) { ink.push(x, y); continue; }
    if (!road(x) && !road(y) && (x + y) % 2 === 0 && (x * 7 + y * 3) % 4 === 0) grove.push(x, y); }
  g.fillStyle = 'rgba(226,132,28,.85)'; g.beginPath(); for (let i = 0; i < grove.length; i += 2) g.rect(grove[i] * PX + .5, grove[i + 1] * PX + .5, PX - 1, PX - 1); g.fill(); // the groves, in rows
  g.fillStyle = 'rgba(70,46,24,.5)'; g.beginPath(); for (let i = 0; i < ink.length; i += 2) g.rect(ink[i] * PX, ink[i + 1] * PX, PX, PX); g.fill(); // the streets that were there
  const GL = GHOST[W.did]; if (GL) { const y = (GL.row + .5) * PX; g.strokeStyle = '#9b2c1c'; g.lineWidth = PX * .9; g.beginPath(); g.moveTo(GL.x0 * PX, y); g.lineTo((GL.x1 + 1) * PX, y); g.stroke(); // the line in the surveyor's red, with its ties
    g.lineWidth = 1; g.beginPath(); for (let x = GL.x0; x <= GL.x1; x += 2) { g.moveTo(x * PX + PX / 2, y - PX); g.lineTo(x * PX + PX / 2, y + PX); } g.stroke();
    STOPS.filter((s) => s.d === W.did).forEach((s) => { const p = stopAt(W, s); if (!p) return; g.fillStyle = '#f3e7cf'; g.strokeStyle = '#9b2c1c'; g.lineWidth = 2; g.beginPath(); g.arc(p[0] * PX, y, PX * 1.6, 0, 7); g.fill(); g.stroke(); }); }
  if (CACHE.size > 6) CACHE.clear(); CACHE.set(key, c); return c; }

export function installMapOld(H) {
  const S = H.S, has = (S0) => !!((S0 || S).flags || {}).map1926;
  if (!OVERLAYS.some((o) => o.k === 'y1926')) OVERLAYS.push({ k: 'y1926', name: '1926 map', col: '#b45309', has: (S0) => has(S0), img: (W, N, PX) => (W && !W.inside ? paintOld(W, N, PX) : null) });
  if ((S.lore || {})['chr:map1926'] && !LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:map1926', text: PAGE.text });
  { const list = THREADS.okafor; if (list) { gated(list, S); if (!list.some((x) => x.k === 'map1926')) list.push(Object.assign({ need: (S0) => !!((S0.lore || {})['chr:gl_plaque'] && (S0.lore || {}).founding) }, TH)); } } /* the question comes once you've seen the curb plate and read the founding */
  function tick() { if ((S.thDone || {})['okafor:map1926'] == null || has()) return; S.flags = S.flags || {}; S.flags.map1926 = Date.now(); if (!LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:map1926', text: PAGE.text }); S.lore = S.lore || {}; S.lore['chr:map1926'] = 1;
    if (H.award) H.award(30, 'explore: the 1926 map'); if (H.stat) H.stat('map1926'); if (H.buzz) H.buzz('ok'); if (H.beat) H.beat(() => H.jot('🗺 The 1926 survey map is a layer on your full map now (M, then "1926 map").'), { after: 3, key: 'map1926' }); if (H.saveS) H.saveS(); }
  return { tick };
}
