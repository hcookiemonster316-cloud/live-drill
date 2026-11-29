// Pins on the map (interaction rec 2: Breath of the Wild's stamps, Hollow Knight's pins, Subnautica's named beacons).
// Long-press the full map (or tap Pin, then the spot) to drop a pin: a star, a question, a warning or a house, with an
// optional name ("witness lives here", "check after dark"). Pins show on the full map, on the minimap and as a small
// flag on the street; walking up to one of your pins checks it off with a tick, and it fades the shift after.
// Loop: drive the city -> take a call. Reads the full map and where you are; feeds the tracker (a pin can be routed to)
// and the minimap. Cheap: a few objects per district, saved with the game; the street flag is one small path per pin
// on screen, and the reach check runs twice a second.
export const PIN_KINDS = { star: ['Star', '#f5b800'], ask: ['Question', '#93c5fd'], warn: ['Careful', '#f87171'], home: ['Address', '#86efac'] };
export function installPins(H) {
  const S = H.S; let t = 0;
  const all = () => { S.pins = S.pins || {}; const d = H.did(); return (S.pins[d] = S.pins[d] || []); };
  function add(x, y, kind, name) { const L = all(); if (L.length >= 24) L.shift(); const p = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), x: Math.round(x * 2) / 2, y: Math.round(y * 2) / 2, k: PIN_KINDS[kind] ? kind : 'star', n: String(name || '').slice(0, 40), sh: H.shiftNo() }; L.push(p); H.save(); H.sfx('pin'); return p; }
  let LASTDEL = null; // the last pin you removed, so a slip can be undone (interaction rec 73)
  function remove(id) { const L = all(), i = L.findIndex((p) => p.id === id); if (i >= 0) { LASTDEL = { p: L.splice(i, 1)[0], i, d: H.did() }; H.save(); } }
  function undo() { if (!LASTDEL || LASTDEL.d !== H.did()) return false; const L = all(); L.splice(Math.min(LASTDEL.i, L.length), 0, LASTDEL.p); LASTDEL = null; H.save(); H.sfx('pin'); return true; }
  function rename(id, n) { const p = all().find((q) => q.id === id); if (p) { p.n = String(n || '').slice(0, 40); H.save(); } }
  // reached: a tick, a line, and the pin is checked off; checked pins leave a shift later
  function tick(dt) { if ((t -= dt) > 0) return; t = .5; const P = H.P(), L = all(), sh = H.shiftNo(); let ch = false;
    for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; if (p.done && sh > p.done) { L.splice(i, 1); ch = true; continue; } if (!p.done && !H.inside() && Math.hypot(p.x - P.x, p.y - P.y) < 1.2) { p.done = sh; ch = true; H.reached(p); } }
    if (ch) H.save(); }
  // the marks the full map shows, and the minimap's dots
  const marks = () => all().map((p) => ({ k: 'pin', x: p.x, y: p.y, label: p.n || PIN_KINDS[p.k][0], c: PIN_KINDS[p.k][1], pin: p, done: !!p.done }));
  function miniDots(dot) { all().forEach((p) => { if (!p.done) dot(p.x, p.y, PIN_KINDS[p.k][1], 3.2); }); }
  // the flag on the street: a short pole and a pennant in the pin's colour, drawn into the depth-sorted list
  function street(push, iso, vis, ctx) { if (H.inside()) return; all().forEach((p) => { const [sx, sy] = iso(p.x, p.y); if (!vis(sx, sy)) return; push(p.x + p.y + .01, () => { const c = PIN_KINDS[p.k][1]; ctx.globalAlpha = p.done ? .4 : 1; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(sx, sy, 4, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1f2937'; ctx.fillRect(sx - .7, sy - 22, 1.4, 22); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(sx + .7, sy - 22); ctx.lineTo(sx + 11, sy - 18.5); ctx.lineTo(sx + .7, sy - 15); ctx.closePath(); ctx.fill(); if (p.done) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(sx + 3, sy - 18.6); ctx.lineTo(sx + 5, sy - 16.8); ctx.lineTo(sx + 8.5, sy - 20.6); ctx.stroke(); } ctx.globalAlpha = 1; }); }); }
  return { add, remove, undo, rename, tick, marks, miniDots, street, all };
}
