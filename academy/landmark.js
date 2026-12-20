// One landmark visible from everywhere (PLANWORLD 1). The Port Meridian Light stands out on the point of the bay, and
// the city always knows where it is: the districts sit on one map (Central in the middle, the others around it), the
// light stands on the point at Riverside's south end, and while one of its stories is on a small lighthouse rides a ring around the view, pointing the
// true way to it. At night its beam sweeps across the screen once every eight seconds. Tap it for what it is.
// Loop: drive the city. Reads the district and your position; feeds the minimap (an edge mark) and the side case that
// brought its window home (The Lighthouse Window). Cheap: the tower and the beam are painted once; each frame moves one
// element (only when it moved a pixel) and, at night, draws one rotated image.
// laid out the way the roads run (world.js: each district's east road leads to the next, Central's west road to Justice
// Row): Justice Row, Central, Eastside, Riverside in a line west to east, the Industrial Park north of Riverside
export const DPOS = [[0, 0], [1, 0], [2, 0], [2, -1], [-1, 0]]; // Central, Eastside, Riverside, Industrial Park, Justice Row, in district widths
import { LIGHTHOUSE, N as NW } from './world.js';
export const LIGHT = [DPOS[2][0] + LIGHTHOUSE.x / NW, DPOS[2][1] + LIGHTHOUSE.y / NW]; // the real tower on the point in Riverside (world.js), in district widths
// PLANWORLD 2, 10, 16: each district has one place it's known by, chosen from what's really there and from where its
// chapter turns (Patrol HQ, the Eastgate Motel, the Riverwalk's marina, County Evidence Storage, the courthouse): the building
// shows on the full map from any distance, the loading screen into the district names it, and your first time past
// it the city tells you what it is. The chapter set pieces happen at or near these places.
export const LANDMARKS = [
  { type: 'hq', name: 'Patrol HQ', line: 'Roll call, the property room, and Castillo\'s desk. Everything starts here.' },
  { type: 'motel', name: 'the Eastgate Motel', line: 'The neon sign has said VACANCY since 1981. Half of Eastside\'s trouble checks in here.' },
  { type: 'marina', name: 'the marina', line: 'The Riverwalk ends here. Every boat in Riverside comes in past the Light.' },
  { type: 'storage', name: 'County Evidence Storage', line: 'Every case in the county ends up in a box in here, signed in and signed out.' },
  { type: 'courthouse', name: 'the courthouse', line: 'Every case in the city ends on these steps.' }];
export function landmarkOf(W) { const L = LANDMARKS[W.did]; if (!L) return null; const lot = (W.lots || []).find((l) => (l.type || l.kind) === L.type && l.door); return lot ? { x: lot.door[0] + .5, y: lot.door[1] + .5, name: L.name, line: L.line, lot } : null; }
export function installLandmark(H) {
  const S = H.S; let el = null, beam = null, last = '', shown = false, lastA = 0;
  // the direction to the light from where you stand, in tiles of the shared map
  function dir() { const did = H.did(), p = DPOS[did] || [0, 0], N = H.N, P = H.P; if (!P) return null; const gx = p[0] * N + P.x, gy = p[1] * N + P.y, lx = LIGHT[0] * N, ly = LIGHT[1] * N; return [lx - gx, ly - gy]; }
  function tower() { const c = document.createElement('canvas'); c.width = 22; c.height = 44; const g = c.getContext('2d');
    g.fillStyle = '#0c1428'; g.beginPath(); g.moveTo(6, 42); g.lineTo(16, 42); g.lineTo(14, 14); g.lineTo(8, 14); g.closePath(); g.fill();
    g.fillStyle = '#e8e4da'; g.beginPath(); g.moveTo(7.5, 40); g.lineTo(14.5, 40); g.lineTo(13, 16); g.lineTo(9, 16); g.closePath(); g.fill();
    g.fillStyle = '#b91c1c'; g.fillRect(8.2, 22, 5.6, 4); g.fillRect(7.8, 31, 6.4, 4);
    g.fillStyle = '#0c1428'; g.fillRect(6, 10, 10, 5); g.fillStyle = '#fde68a'; g.fillRect(7.5, 11, 7, 3); g.fillStyle = '#0c1428'; g.beginPath(); g.moveTo(5, 10); g.lineTo(11, 4); g.lineTo(17, 10); g.closePath(); g.fill(); return c; }
  function beamSprite() { const c = document.createElement('canvas'); c.width = 640; c.height = 80; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 640, 0); gr.addColorStop(0, 'rgba(253,230,138,.42)'); gr.addColorStop(.5, 'rgba(253,230,138,.12)'); gr.addColorStop(1, 'rgba(253,230,138,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 38); g.lineTo(640, 0); g.lineTo(640, 80); g.lineTo(0, 42); g.closePath(); g.fill(); return c; }
  function make() { el = document.createElement('button'); el.type = 'button'; el.className = 'lmk'; el.setAttribute('aria-label', 'The Port Meridian Light'); el.appendChild(tower()); document.body.appendChild(el);
    el.onclick = (e) => { e.stopPropagation(); const d = dir(), far = d ? Math.round(Math.hypot(d[0], d[1]) * 12 / 528) / 10 : 0, win = H.sideDone && H.sideDone('lighthouse');
      H.caption('The Port Meridian Light, out on the point' + (far ? ', about ' + far + ' miles that way' : '') + '. It\'s on every chart of the bay' + (win ? ', and its old glass is in the church window you brought home.' : '. Its old glass is still out there somewhere.'));
      H.beep(660, .06, 'triangle', .03); H.beep(990, .1, 'triangle', .03, .08); H.buzz('tap'); H.stat('lighthouse'); }; }
  // screen space: where the edge of the screen meets the line toward the light
  function draw(ctx, cv, now, night, hidden) {
    if (hidden) { if (el && shown) { el.hidden = true; shown = false; } return; }
    const d = dir(); if (!d) return; if (!el) make(); const sx = d[0] - d[1], sy = (d[0] + d[1]) / 2, L = Math.hypot(sx, sy) || 1, ux = sx / L, uy = sy / L;
    const w = innerWidth, h = innerHeight, rx = w * (w < 600 ? .4 : .33), ry = h * .3, t = 1 / Math.hypot(ux / rx, uy / ry); let x = Math.round(w / 2 + ux * t), y = Math.round(h / 2 - 10 + uy * t); /* on an ellipse inside the view, clear of the HUD at the edges */
    { const p = clear(x, y, w, h, ux, uy); if (!p) { if (shown) { el.hidden = true; shown = false; } return; } x = p[0]; y = p[1]; }
    const k = x + ',' + y; if (k !== last) { last = k; el.style.transform = 'translate(' + (x - 11) + 'px,' + (y - 30) + 'px)'; } if (!shown) { el.hidden = false; shown = true; }
    if (!night) return; const dpr = cv.width / w, a = H.held && H.held() ? lastA : (lastA = (now / 8000) * Math.PI * 2), /* the keeper holding the beam: it stops where it was */ bx = x * dpr, by = (y - 22) * dpr; const b = beam || (beam = beamSprite());
    ctx.save(); ctx.setTransform(dpr * 1.4, 0, 0, dpr * 1.4, bx, by); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(b, 0, -40); ctx.restore(); }
  // never on top of the HUD: the HUD's boxes are measured twice a second (not every frame), and the tower slides in
  // toward the middle along its own line until it's clear; if nothing on that line is clear, it waits out of sight
  const HUD = '#hTop > *, #hBot > *, #radio, #orders, #objBar, #qTrack, #carHud, #offHud, #hCombo, #abil, #mini, #hExp, #banner, #callCard, #bkCard, #purHud, #zIn, #zOut, #quick, #stopBtn, #invCard, #sqChip, #toast, #trToast, .objBar, .ntCard, #hChips';
  let boxes = [], boxT = 0; function clear(x, y, w, h, ux, uy) { const now = performance.now(); if (now - boxT > 500) { boxT = now; boxes = [...document.querySelectorAll(HUD)].filter((e) => e.offsetParent && !e.hidden).map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height); }
    const hit = (cx, cy) => boxes.some((r) => cx + 14 > r.left && cx - 14 < r.right && cy + 24 > r.top && cy - 32 < r.bottom);
    for (let f = 1; f > .35; f -= .08) { const cx = Math.round(w / 2 + (x - w / 2) * f), cy = Math.round(h / 2 - 10 + (y - h / 2 + 10) * f); if (!hit(cx, cy)) return [cx, cy]; } return null; }
  // the minimap: a small gold mark on the rim, pointing the same way (the minimap is turned 45 degrees)
  function mini(g, w, h, u) { u = u || 1; const d = dir(); if (!d) return; const r = Math.PI / 4, mx = d[0] * Math.cos(r) - d[1] * Math.sin(r), my = d[0] * Math.sin(r) + d[1] * Math.cos(r), L = Math.hypot(mx, my) || 1, R = Math.min(w, h) / 2 - 5, x = w / 2 + mx / L * R, y = h / 2 + my / L * R;
    g.save(); g.setTransform(u, 0, 0, u, 0, 0); /* u: device pixels per minimap unit (rec 219) */ g.fillStyle = '#fde68a'; g.strokeStyle = '#0c1428'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 3.5, y + 4); g.lineTo(x - 3.5, y + 4); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  // your first time past a district's landmark: a toast that says what it is, once per district
  let lmT = 0; function tick(dt, W) { if ((lmT -= dt) > 0 || !W || !H.P) return; lmT = 1; const L = landmarkOf(W), seen = (S.lmSeen = S.lmSeen || {}); if (!L || seen[W.did]) return; if (Math.hypot(H.P.x - L.x, H.P.y - L.y) > 7) return; seen[W.did] = 1; H.saveS(); H.caption('📍 ' + L.name.replace(/^./, (c) => c.toUpperCase()) + '. ' + L.line); H.beep(587, .07, 'triangle', .03); H.beep(880, .1, 'triangle', .03, .08); H.buzz('tap'); H.stat('landmark'); }
  return { draw, mini, dir, tick, get el() { return el; } };
}
