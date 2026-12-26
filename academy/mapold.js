// The 1926 map as an overlay (journey rec 22). Ms. Okafor keeps the city's 1926 survey map in the Central Library's map
// drawer; once you've found the streetcar's curb plate (ghostline.js) and read the founding page, you can ask her about
// the old line and she lets you photograph it. From then on the full map has a "1926 map" layer: the city as the
// surveyor inked it, on old paper. The town grid was half as dense (every other street), the rest was orange groves in
// rows, and the Meridian Traction line ran down its lane with its stops marked. It covers today's district (opaque, on
// foxed paper), so turning it on and off shows what was paved, what was planted, and where the rails still are.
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
const hh = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }; // a fixed scatter: the same stains every time
// the old map, in the full map's tile space (PX pixels a tile), opaque: today's map is gone under it, so it reads at a
// glance as another, older map. Foxed paper with a burnt edge, the river in hatching, half the grid inked as double
// lines, the town's lots in the middle and orange groves in rows everywhere else, the surveyor's red streetcar line
// with its stops, and a double frame (his title block is drawn square on screen: titleBlock)
export function paintOld(W, N, PX) { const key = W.did + ':' + PX; if (CACHE.has(key)) return CACHE.get(key);
  const Z = N * PX, c = document.createElement('canvas'); c.width = c.height = Z; const g = c.getContext('2d');
  g.fillStyle = '#e6d3a6'; g.fillRect(0, 0, Z, Z); // the paper
  g.fillStyle = 'rgba(160,112,52,.13)'; for (let i = 0; i < 70; i++) { const x = hh(i, 1) * Z, y = hh(i, 2) * Z, r = (6 + hh(i, 3) * 26) * PX / 4; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } // foxing
  const blk = (v) => Math.floor(v / 11), road = (v) => v % 11 === 0 || v % 11 === 1, old = (v) => blk(v) % 2 === 0; // the 1926 grid: every other street
  const mid = (N / 11 - 1) / 2, town = (bx, by) => Math.max(Math.abs(bx - mid), Math.abs(by - mid)) <= 2.6; // the town was the middle; the rest was groves
  // the river: pale wash, then the engraver's level lines
  let wet = 0; g.fillStyle = '#c3cbbd'; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (W.at(x, y) === T.WATER) { g.fillRect(x * PX, y * PX, PX, PX); wet = 1; }
  if (wet) { g.strokeStyle = 'rgba(70,92,96,.45)'; g.lineWidth = 1; g.beginPath(); for (let y = 0; y < N; y++) { if (y % 2) continue; let x0 = -1; for (let x = 0; x <= N; x++) { const w = x < N && W.at(x, y) === T.WATER; if (w && x0 < 0) x0 = x; if (!w && x0 >= 0) { g.moveTo(x0 * PX + 2, y * PX + PX / 2); g.lineTo(x * PX - 2, y * PX + PX / 2); x0 = -1; } } } g.stroke(); }
  // the blocks between the 1926 streets: lots in town, groves outside
  const nb = Math.ceil(N / 11), dry = (x, y) => x >= 0 && y >= 0 && x < N && y < N && W.at(x, y) !== T.WATER;
  for (let by = 0; by < nb; by++) for (let bx = 0; bx < nb; bx++) { const x0 = bx * 11 + 2, y0 = by * 11 + 2; if (!dry(x0 + 4, y0 + 4)) continue;
    if (town(bx, by)) { g.fillStyle = 'rgba(150,104,56,.16)'; g.strokeStyle = 'rgba(82,54,28,.6)'; g.lineWidth = 1; // a few lots a block, outlined
      for (let k = 0; k < 4; k++) { if (hh(bx * 13 + by, k) < .3) continue; const lx = x0 + (k % 2) * 5 + .6, ly = y0 + (k >> 1) * 5 + .6; g.fillRect(lx * PX, ly * PX, 3.8 * PX, 3.8 * PX); g.strokeRect(lx * PX + .5, ly * PX + .5, 3.8 * PX - 1, 3.8 * PX - 1); } }
    else { g.fillStyle = '#7d8a45'; for (let ty = 0; ty < 9; ty += 2) for (let tx = 0; tx < 9; tx += 2) { if (!dry(x0 + tx, y0 + ty)) continue; g.beginPath(); g.arc((x0 + tx + .5) * PX, (y0 + ty + .5) * PX, PX * .62, 0, 7); g.fill(); } // trees in rows
      g.fillStyle = '#d97a1c'; for (let ty = 0; ty < 9; ty += 2) for (let tx = 0; tx < 9; tx += 2) if (dry(x0 + tx, y0 + ty) && hh(x0 + tx, y0 + ty) < .45) g.fillRect((x0 + tx + .45) * PX, (y0 + ty + .2) * PX, Math.max(1, PX * .3), Math.max(1, PX * .3)); } } // the fruit
  // the streets that were there: double ink lines down each road band of the old grid
  g.strokeStyle = '#4a3220'; g.lineWidth = 1; g.beginPath();
  for (let v = 0; v < N; v++) { if (v % 11 !== 0 || !old(v)) continue; const a0 = v * PX + .5, a1 = (v + 2) * PX - .5;
    for (const q of [a0, a1]) { let s0 = -1; for (let u = 0; u <= N; u++) { const ok = u < N && dry(v, u); if (ok && s0 < 0) s0 = u; if (!ok && s0 >= 0) { g.moveTo(q, s0 * PX); g.lineTo(q, u * PX); s0 = -1; } } s0 = -1; for (let u = 0; u <= N; u++) { const ok = u < N && dry(u, v); if (ok && s0 < 0) s0 = u; if (!ok && s0 >= 0) { g.moveTo(s0 * PX, q); g.lineTo(u * PX, q); s0 = -1; } } } }
  g.stroke();
  const GL = GHOST[W.did]; if (GL) { const y = (GL.row + .5) * PX; g.strokeStyle = '#a3261a'; g.lineWidth = PX * .9; g.beginPath(); g.moveTo(GL.x0 * PX, y); g.lineTo((GL.x1 + 1) * PX, y); g.stroke(); // the line in the surveyor's red, with its ties
    g.lineWidth = 1.2; g.beginPath(); for (let x = GL.x0; x <= GL.x1; x += 2) { g.moveTo(x * PX + PX / 2, y - PX * 1.2); g.lineTo(x * PX + PX / 2, y + PX * 1.2); } g.stroke();
    STOPS.filter((s) => s.d === W.did).forEach((s) => { const p = stopAt(W, s); if (!p) return; g.fillStyle = '#f3e7cf'; g.strokeStyle = '#a3261a'; g.lineWidth = 2; g.beginPath(); g.arc(p[0] * PX, y, PX * 1.8, 0, 7); g.fill(); g.stroke(); }); }
  // the burnt edge and the double frame
  { const r = g.createRadialGradient(Z / 2, Z / 2, Z * .38, Z / 2, Z / 2, Z * .74); r.addColorStop(0, 'rgba(120,72,24,0)'); r.addColorStop(1, 'rgba(120,72,24,.42)'); g.fillStyle = r; g.fillRect(0, 0, Z, Z); }
  g.strokeStyle = '#4a3220'; g.lineWidth = 3; g.strokeRect(6, 6, Z - 12, Z - 12); g.lineWidth = 1; g.strokeRect(12, 12, Z - 24, Z - 24);
  if (CACHE.size > 6) CACHE.clear(); CACHE.set(key, c); return c; }

// the surveyor's title block, in the full map's top-left corner while the layer is on (screen space, so it never turns)
export function titleBlock(g, s0) { const s = s0 * Math.max(.55, Math.min(1, g.canvas.height / (380 * s0))) /* smaller on a short map (a phone held sideways) */, w = 178 * s, h = 46 * s, x = 12 * s, y = 12 * s; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ecdcb4'; g.fillRect(x, y, w, h); g.strokeStyle = '#4a3220'; g.lineWidth = 2 * s; g.strokeRect(x, y, w, h); g.lineWidth = 1 * s; g.strokeRect(x + 3 * s, y + 3 * s, w - 6 * s, h - 6 * s);
  g.fillStyle = '#3b2716'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + 15 * s + 'px Meridian,serif'; g.fillText('PORT MERIDIAN', x + w / 2, y + h * .38); g.font = '600 ' + 9.5 * s + 'px "Meridian Text",serif'; g.fillText('CITY SURVEY \u00b7 1926', x + w / 2, y + h * .72); g.restore(); }

export function installMapOld(H) {
  const S = H.S, has = (S0) => !!((S0 || S).flags || {}).map1926;
  if (!OVERLAYS.some((o) => o.k === 'y1926')) OVERLAYS.push({ k: 'y1926', name: '1926 map', col: '#b45309', sheet: 1, title: titleBlock, has: (S0) => has(S0), img: (W, N, PX) => (W && !W.inside ? paintOld(W, N, PX) : null) });
  if ((S.lore || {})['chr:map1926'] && !LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:map1926', text: PAGE.text });
  { const list = THREADS.okafor; if (list) { gated(list, S); if (!list.some((x) => x.k === 'map1926')) list.push(Object.assign({ need: (S0) => !!((S0.lore || {})['chr:gl_plaque'] && (S0.lore || {}).founding) }, TH)); } } /* the question comes once you've seen the curb plate and read the founding */
  function tick() { if ((S.thDone || {})['okafor:map1926'] == null || has()) return; S.flags = S.flags || {}; S.flags.map1926 = Date.now(); if (!LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:map1926', text: PAGE.text }); S.lore = S.lore || {}; S.lore['chr:map1926'] = 1;
    if (H.award) H.award(30, 'explore: the 1926 map'); if (H.stat) H.stat('map1926'); if (H.buzz) H.buzz('ok'); if (H.beat) H.beat(() => H.jot('🗺 The 1926 survey map is a layer on your full map now (M, then "1926 map").'), { after: 3, key: 'map1926' }); if (H.saveS) H.saveS(); }
  return { tick };
}
