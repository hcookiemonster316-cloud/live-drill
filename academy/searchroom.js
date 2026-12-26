// The warrant's search as a room (mech-j's note: the search was a drawn floor plan, not a room interior). The
// apartment is drawn the way the game draws every interior: iso floor and walls, the game's own furniture (interiors.js
// drawFurn: the bed, the wardrobe, the nightstand, the dresser, the garage's rack), lit by one light, your flashlight.
// You walk to each place you open; the light goes with you. Loop: the investigation's search step (casechain.js) reads
// the warrant's scope and the property's size; it feeds the case file, the court date and the property's return.
// Cheap: the room is painted once per search into one canvas (floor, walls, furniture); each look redraws only the
// light, the marks and you over it, and only while you walk (about a third of a second).
import { iso, personFast } from './world.js';
import { drawFurn } from './interiors.js';
const WX = 8, WY = 5, LW = 440, LH = 300, OX = 174, OY = 84, K = 2;
const O = (x, y) => { const p = iso(x, y); return [p[0] + OX, p[1] + OY]; };
// where each place is: the piece drawn there, its tile, and the box you can tap (logical pixels, from the piece's foot)
const SP = { closet: { k: '[', x: 1.5, y: .5, box: [-26, -66, 52, 72] }, bed: { k: 'B', x: 2.5, y: 2.6, box: [-32, -30, 64, 40] }, pill: { k: 'n', x: 3.7, y: 1.4, box: [-14, -34, 28, 40] },
  jewel: { k: 'z', x: .6, y: 3.4, box: [-18, -40, 36, 46] }, garage: { k: 'r', x: 6.6, y: .6, box: [-34, -78, 92, 86] } };
const footOf = (k) => O(SP[k].x, SP[k].y);
const standOf = (k) => { const s = SP[k]; return O(s.x + (k === 'garage' ? .4 : .9), s.y + (k === 'closet' || k === 'garage' ? 1 : .8)); };
function poly(g, pts, fill, stroke) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } }
const up = (p, h) => [p[0], p[1] - h];
// the room, painted once
function paint(seed) { const c = document.createElement('canvas'); c.width = LW * K; c.height = LH * K; const g = c.getContext('2d'); g.scale(K, K); g.fillStyle = '#0b1220'; g.fillRect(0, 0, LW, LH);
  const WH = 64, wall = ['#b7a383', '#9c8a6d', '#8d7a5c'][seed % 3];
  // back walls: along y = 0 (the bedroom's and the garage's back) and along x = 0 (the bedroom's side, its window)
  poly(g, [O(0, 0), O(WX, 0), up(O(WX, 0), WH), up(O(0, 0), WH)], wall); poly(g, [O(0, 0), O(0, WY), up(O(0, WY), WH), up(O(0, 0), WH)], '#a8957a');
  poly(g, [O(5, 0), O(WX, 0), up(O(WX, 0), WH), up(O(5, 0), WH)], '#7d828a'); /* the garage's block wall */
  { const a = O(6.1, 0), b = O(7.9, 0); for (let i = 0; i < 6; i++) poly(g, [up(a, 6 + i * 8), up(b, 6 + i * 8), up(b, 12 + i * 8), up(a, 12 + i * 8)], i % 2 ? '#9aa0a8' : '#8e949c', 'rgba(12,16,28,.25)'); } /* the roll-up door */
  { const a = O(0, 1.4), b = O(0, 2.6); poly(g, [up(a, 22), up(b, 22), up(b, 48), up(a, 48)], '#cfe4f5', 'rgba(12,16,28,.4)'); g.strokeStyle = 'rgba(12,16,28,.35)'; g.beginPath(); const m = O(0, 2); g.moveTo(m[0], m[1] - 22); g.lineTo(m[0], m[1] - 48); g.stroke(); } /* the window */
  g.strokeStyle = 'rgba(12,16,28,.5)'; g.lineWidth = 1.5; g.beginPath(); [[O(0, 0), up(O(0, 0), WH)], [up(O(0, WY), WH), up(O(0, 0), WH)], [up(O(0, 0), WH), up(O(WX, 0), WH)]].forEach(([p, q]) => { g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }); g.stroke(); /* one line */
  // floor: wood in the bedroom, concrete in the garage
  for (let y = 0; y < WY; y++) for (let x = 0; x < WX; x++) { const gar = x >= 5, f = gar ? ((x + y) % 2 ? '#7b8088' : '#80858d') : ((x * 3 + y) % 2 ? '#9c7048' : '#a3774e'); poly(g, [O(x, y), O(x + 1, y), O(x + 1, y + 1), O(x, y + 1)], f, gar ? 'rgba(12,16,28,.12)' : 'rgba(60,36,18,.25)'); }
  poly(g, [O(1, 1.6), O(4.4, 1.6), O(4.4, 4), O(1, 4)], 'rgba(127,29,29,.55)'); /* a rug under the bed */
  const furn = [['[', 1.5, .5], ['B', 2.5, 2.6], ['n', 3.7, 1.4], ['z', .6, 3.4], ['r', 6.6, .6], ['x', 7.4, 3.6], ['x', 7.6, 2.9], ['l', .5, .5]].sort((a, b) => a[1] + a[2] - b[1] - b[2]);
  const drawPartition = () => { const a = O(5, 0), b = O(5, 2.4); poly(g, [a, b, up(b, 26), up(a, 26)], '#6b7078', 'rgba(12,16,28,.4)'); poly(g, [up(a, 26), up(b, 26), up(O(5.18, 2.4), 26), up(O(5.18, 0), 26)], '#8f949b'); };
  let part = false; furn.forEach(([k, x, y]) => { if (!part && x >= 5) { drawPartition(); part = true; } const p = O(x, y); try { drawFurn(g, { t: 'furn', k, x, y, seed: seed % 10 }, p[0], p[1], 0, wall); } catch (e) {} });
  if (!part) drawPartition();
  { const p = footOf('jewel'); g.fillStyle = '#7c2d12'; g.fillRect(p[0] - 6, p[1] - 34, 12, 7); g.fillStyle = '#b45309'; g.fillRect(p[0] - 6, p[1] - 36, 12, 3); } /* the jewelry box on the dresser */
  { const p = footOf('pill'); g.fillStyle = '#f8fafc'; g.fillRect(p[0] + 4, p[1] - 24, 4, 7); g.fillStyle = '#ea580c'; g.fillRect(p[0] + 4, p[1] - 26, 4, 2); } /* the pill bottle on the nightstand */
  return c; }
export function makeRoom(seed, look) { if (typeof document === 'undefined') return null; const base = paint(seed | 0), cv = document.createElement('canvas'); cv.width = LW * K; cv.height = LH * K; cv.className = 'ccRoom'; cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('2d'); let me = O(5.6, 4.6), at = null, state = {}, walk = null;
  function frame(t) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(K, 0, 0, K, 0, 0);
    // the dark, and the one light: your flashlight on the place you're at (or a faint spill from the window)
    const lp = at ? footOf(at) : O(1.5, 2.5), r = at ? 90 : 160; g.save(); g.fillStyle = 'rgba(6,10,22,.42)'; g.beginPath(); g.rect(0, 0, LW, LH); g.arc(lp[0], lp[1] - 20, r, 0, 6.283, true); g.fill();
    const rg = g.createRadialGradient(lp[0], lp[1] - 20, 8, lp[0], lp[1] - 20, r); rg.addColorStop(0, at ? 'rgba(255,240,200,.22)' : 'rgba(207,228,245,.08)'); rg.addColorStop(1, 'rgba(6,10,22,.42)'); g.fillStyle = rg; g.beginPath(); g.arc(lp[0], lp[1] - 20, r, 0, 6.283); g.fill(); g.restore();
    for (const k in state) { const p = footOf(k), b = SP[k].box, x0 = p[0] + b[0], y0 = p[1] + b[1];
      if (state[k] === 'out') { g.strokeStyle = '#dc2626'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0 + 6, y0 + 6); g.lineTo(x0 + b[2] - 6, y0 + b[3] - 6); g.moveTo(x0 + b[2] - 6, y0 + 6); g.lineTo(x0 + 6, y0 + b[3] - 6); g.stroke(); }
      else if (state[k] === 'empty') { g.fillStyle = 'rgba(12,16,28,.4)'; g.fillRect(x0, y0, b[2], b[3]); }
      else if (state[k] === 'found') { g.save(); g.shadowColor = '#f5b800'; g.shadowBlur = 14; g.strokeStyle = '#f5b800'; g.lineWidth = 2; g.strokeRect(x0, y0, b[2], b[3]); g.restore(); g.fillStyle = '#f5b800'; g.font = '800 11px Meridian, sans-serif'; g.textAlign = 'center'; g.fillText('FOUND', x0 + b[2] / 2, y0 - 4); } }
    if (look) { try { personFast(g, me[0], me[1], look, t || 0, 'ccMe'); } catch (e) {} } }
  // walk to a place, then call back (the result shows when you get there)
  function go(k, then) { const from = me.slice(), to = standOf(k), t0 = performance.now(), D = 340; at = k; cancelAnimationFrame(walk);
    const step = (now) => { const u = Math.min(1, (now - t0) / D), e = u * (2 - u); me = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]; frame(now); if (u < 1) walk = requestAnimationFrame(step); else { walk = null; if (then) then(); } }; walk = requestAnimationFrame(step); }
  function set(k, v) { state[k] = v; frame(performance.now()); }
  // which place a tap on the canvas landed on (front-most first)
  function hit(ev) { const r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * LW, py = (ev.clientY - r.top) / r.height * LH;
    const ks = Object.keys(SP).sort((a, b) => SP[b].x + SP[b].y - SP[a].x - SP[a].y); return ks.find((k) => { const p = footOf(k), b = SP[k].box; return px >= p[0] + b[0] && px <= p[0] + b[0] + b[2] && py >= p[1] + b[1] && py <= p[1] + b[1] + b[3]; }) || null; }
  frame(0); const api = { cv, go, set, hit, frame, boxes: () => Object.keys(SP).map((k) => { const p = footOf(k), b = SP[k].box; return [k, (p[0] + b[0] + b[2] / 2) / LW, (p[1] + b[1] + b[3] / 2) / LH]; }) }; cv.room = api; return api;
}
