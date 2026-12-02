// Insert shots (owner's call, 2026-11-28: "if they are saying there's a dent in the storage unit, show the dent"). When
// a line in a scene names a thing you could look at, the camera cuts to it while the line goes on: the dent in the
// roll-up door, the pry marks by the lock, the cracked phone, the note, the photo, the footage. Show, don't tell.
//
// Made from scratch: every thing is painted here in code, once, on a 480x270 canvas, with the art guide's one light (a
// work light, the phone's own screen, the monitor's glow) and a shallow-focus falloff, then kept. A cut costs one
// drawImage a frame.
//
// Loop: the story and the calls (take a call, handle it): reads the lines the scenes play (storycine.js); feeds the
// scenes and, through them, the case file's evidence (what you saw is what the evidence modal asks about).
const W = 480, H = 270;
const C = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const seeded = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 10000) / 10000; };
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const disc = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// a soft glow is one stamp per color and radius, laid down at the glow's strength (it was a new radial gradient per glow per
// frame); the stamp holds the same falloff at full strength, and the copy's alpha scales it exactly as the color stop did
const GLW = new Map(); const glow = (g, x, y, r, col, a) => { if (!(r > 1) || !(a > 0)) return; const rq = Math.max(2, Math.round(r)), key = col + '|' + rq; let c = GLW.get(key); if (!c) { if (GLW.size > 120) GLW.clear(); c = document.createElement('canvas'); c.width = c.height = rq * 2; const cg = c.getContext('2d'), gr = cg.createRadialGradient(rq, rq, 1, rq, rq, rq); gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); cg.fillStyle = gr; cg.fillRect(0, 0, rq * 2, rq * 2); GLW.set(key, c); }
  const ga = g.globalAlpha, sm = g.imageSmoothingEnabled; g.globalAlpha = ga * Math.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = ga; g.imageSmoothingEnabled = sm; };
const scrib = (g, r, x, y, w, rows, col) => { g.strokeStyle = col; g.lineWidth = 1.4; for (let k = 0; k < rows; k++) { g.beginPath(); let px = x; g.moveTo(px, y + k * 11); while (px < x + w * (.6 + r() * .4)) { px += 3 + r() * 5; g.lineTo(px, y + k * 11 + (r() - .5) * 4); } g.stroke(); } };

// the surfaces a thing sits on (a dark table, wet asphalt, a concrete wall, a ribbed steel door, a car's paint)
function surf(g, kind, r) {
  const base = { table: ['#2a1d14', '#1a120c'], asphalt: ['#2a2e35', '#16191e'], wall: ['#3a3d44', '#24272d'], metal: ['#5b6470', '#353c46'], paint: ['#20385c', '#14223a'], cloth: ['#141a28', '#0b0f19'] }[kind] || ['#222', '#111'];
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, base[0]); gr.addColorStop(1, base[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (kind === 'table') for (let y = 0; y < H; y += 6 + Math.floor(r() * 6)) { g.globalAlpha = .18; line(g, r() < .5 ? '#4a3524' : '#100a06', 1, [[0, y], [W * .3, y + r() * 3], [W * .7, y - r() * 2], [W, y + 1]]); } // wood grain
  if (kind === 'asphalt' || kind === 'wall') for (let n = 0; n < 1600; n++) { g.globalAlpha = .08 + r() * .14; R(g, r() < .5 ? '#0a0c10' : '#8a909c', r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  if (kind === 'metal') for (let y = 8; y < H; y += 22) { g.globalAlpha = .5; R(g, '#7c8694', 0, y, W, 3); R(g, '#262c35', 0, y + 3, W, 4); } // a roll-up door's ribs
  if (kind === 'cloth') for (let n = 0; n < 900; n++) { g.globalAlpha = .1; R(g, '#2a3246', r() * W, r() * H, 3, 1); }
  g.globalAlpha = 1;
}
// one light and a shallow-focus falloff: the frame reads at a glance
function light(g, x, y, col) { g.globalCompositeOperation = 'lighter'; glow(g, x, y, 260, col || '255,226,180', .2); g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 300); v.addColorStop(0, 'rgba(2,4,9,0)'); v.addColorStop(1, 'rgba(2,4,9,.78)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }

// ---------- the things ----------
const PAINT = {
  dent(g, r) { surf(g, 'metal', r); // the roll-up door, pushed in: the ribs bend around the hit, a crescent of light on the far lip
    const cx = 250, cy = 140; R(g, '#4a525e', cx - 130, cy - 76, 260, 152); for (let y = 8; y < H; y += 22) { const dy = y - cy; if (Math.abs(dy) > 76) continue; g.globalAlpha = .9; const k = 1 - Math.abs(dy) / 70; line(g, '#262c35', 5, [[cx - 132, y + 4], [cx - 60, y + 4 + 6 * k], [cx, y + 4 + 16 * k], [cx + 60, y + 4 + 6 * k], [cx + 132, y + 4]]); line(g, '#8b95a3', 3, [[cx - 132, y + 1], [cx - 60, y + 1 + 5 * k], [cx, y + 1 + 14 * k], [cx + 60, y + 1 + 5 * k], [cx + 132, y + 1]]); }
    g.globalAlpha = 1; const gr = g.createRadialGradient(cx - 8, cy - 6, 4, cx, cy, 84); gr.addColorStop(0, 'rgba(10,12,16,.75)'); gr.addColorStop(.7, 'rgba(10,12,16,.25)'); gr.addColorStop(1, 'rgba(10,12,16,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, 96, 70, -.2, 0, 7); g.fill();
    g.strokeStyle = 'rgba(226,232,240,.55)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, 80, 58, -.2, -.4, 1.1); g.stroke(); // the far lip catches the light
    for (let n = 0; n < 9; n++) { g.globalAlpha = .55; const x = cx - 30 + r() * 50, y = cy - 20 + r() * 40; line(g, '#e2e8f0', 1.5, [[x, y], [x + 14 + r() * 10, y + 2 + r() * 3]]); } g.globalAlpha = 1; // scuffs where it was hit, all one way
    R(g, '#b45309', 40, 236, 70, 10); R(g, '#1f2937', 52, 238, 46, 6); // the unit number plate
    light(g, 360, 40); },
  pry(g, r) { surf(g, 'wall', r); // a door's edge and the strike plate, gouged
    R(g, '#6b4a2f', 120, 0, 150, H); R(g, '#4a321f', 262, 0, 8, H); R(g, '#1a120c', 270, 0, 6, H); R(g, '#8a8f98', 276, 0, 70, H);
    R(g, '#c0c6cf', 290, 100, 34, 80); R(g, '#1a1d22', 300, 126, 14, 26); // strike plate and its hole
    for (let n = 0; n < 7; n++) { const y = 92 + n * 13 + r() * 6; poly(g, '#e7d3b4', [[240 + r() * 10, y], [272, y + 2], [272, y + 5], [244 + r() * 8, y + 4]]); line(g, '#2b1d12', 1, [[244, y + 4], [272, y + 5]]); } // fresh wood
    for (let n = 0; n < 4; n++) line(g, '#f1f5f9', 1.5, [[288, 104 + n * 18], [300 + r() * 20, 110 + n * 18]]); // bright metal scratches
    light(g, 80, 60, '255,236,200'); },
  lock(g, r) { surf(g, 'metal', r); // a padlock on its hasp, the shackle cut clean
    R(g, '#9aa3ae', 150, 110, 180, 26); R(g, '#5b6470', 150, 132, 180, 4);
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 12; g.beginPath(); g.arc(240, 120, 34, Math.PI, Math.PI * 1.62); g.stroke(); g.beginPath(); g.arc(240, 120, 34, Math.PI * 1.78, 0); g.stroke(); // shackle, with a gap
    R(g, '#f8fafc', 258, 84, 3, 10); R(g, '#f8fafc', 266, 88, 3, 8); // the bright cut ends
    R(g, '#b7791f', 196, 118, 88, 74); R(g, '#e0a63a', 196, 118, 88, 8); R(g, '#7c4a12', 196, 184, 88, 8); disc(g, '#3b2a10', 240, 156, 7); R(g, '#3b2a10', 238, 156, 4, 14);
    light(g, 360, 50); },
  phone(g, r, txt) { surf(g, 'table', r); const crack = /crack|smash|broke/i.test(txt || ''); // a phone face up, its screen the one light
    g.save(); g.translate(240, 140); g.rotate(-.18); R(g, '#0b0d12', -62, -110, 124, 220); R(g, '#1f2533', -56, -100, 112, 196);
    const gr = g.createLinearGradient(0, -100, 0, 96); gr.addColorStop(0, '#5aa0e8'); gr.addColorStop(1, '#2a4f8a'); g.fillStyle = gr; g.fillRect(-54, -98, 108, 192);
    R(g, 'rgba(255,255,255,.85)', -40, -70, 80, 18); R(g, 'rgba(255,255,255,.5)', -40, -44, 56, 8); R(g, 'rgba(255,255,255,.5)', -40, -30, 70, 8); // a message on the screen
    if (crack) { g.strokeStyle = 'rgba(241,245,249,.9)'; g.lineWidth = 1.2; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(14, 20); let x = 14, y = 20; const a = k * .7 + r(); for (let s = 0; s < 4; s++) { x += Math.cos(a + (r() - .5)) * 22; y += Math.sin(a + (r() - .5)) * 22; g.lineTo(x, y); } g.stroke(); } }
    g.restore(); g.globalCompositeOperation = 'lighter'; glow(g, 240, 140, 200, '90,160,232', .25); g.globalCompositeOperation = 'source-over'; light(g, 240, 140, '90,160,232'); },
  keys(g, r) { surf(g, 'table', r); g.strokeStyle = '#c8ced8'; g.lineWidth = 5; g.beginPath(); g.arc(200, 120, 30, 0, 7); g.stroke(); // a key ring and three keys
    [[-.3, '#d4a537'], [.4, '#c8ced8'], [1.1, '#9aa3ae']].forEach(([a, c]) => { g.save(); g.translate(200 + Math.cos(a) * 30, 120 + Math.sin(a) * 30); g.rotate(a); disc(g, c, 14, 0, 13); disc(g, '#2a1d14', 10, 0, 4); R(g, c, 24, -4, 70, 8); for (let k = 0; k < 4; k++) R(g, c, 64 + k * 7, 4, 5, 4 + (k % 2) * 4); g.restore(); });
    R(g, '#991b1b', 150, 160, 40, 26); R(g, '#f1f5f9', 156, 166, 28, 4); // a fob tag
    light(g, 100, 40); },
  note(g, r) { surf(g, 'table', r); // a folded note and its envelope, handwriting
    g.save(); g.translate(170, 70); g.rotate(.12); R(g, '#d8d2c2', 0, 0, 170, 130); poly(g, '#c2baa6', [[0, 0], [85, 60], [170, 0]]); g.restore();
    g.save(); g.translate(230, 100); g.rotate(-.08); R(g, '#f3efe4', 0, 0, 180, 150); R(g, '#e5dfd0', 0, 72, 180, 2); scrib(g, r, 16, 24, 150, 4, '#1e3a8a'); scrib(g, r, 16, 94, 150, 4, '#1e3a8a'); g.restore();
    light(g, 380, 40); },
  photo(g, r) { surf(g, 'table', r); // a photo, edges soft with handling: two people, a sunny day
    g.save(); g.translate(240, 135); g.rotate(-.1); R(g, '#efe9dc', -110, -84, 220, 168); const gr = g.createLinearGradient(0, -74, 0, 50); gr.addColorStop(0, '#8fb8d8'); gr.addColorStop(1, '#d9c69a'); g.fillStyle = gr; g.fillRect(-98, -72, 196, 126);
    R(g, '#6b8f5a', -98, 26, 196, 28); disc(g, '#5b3b2a', -26, -10, 13); R(g, '#7a2e2e', -40, 4, 28, 36); disc(g, '#3b2a1f', 26, -14, 14); R(g, '#2f4b74', 12, 2, 30, 42); // two figures
    g.globalAlpha = .25; R(g, '#f8e6c0', -98, -72, 196, 126); g.globalAlpha = 1; line(g, 'rgba(120,100,70,.5)', 2, [[-110, 10], [110, -6]]); g.restore(); // faded, and folded once
    light(g, 120, 40); },
  cash(g, r) { surf(g, 'table', r); // an open wallet, bills fanned out
    R(g, '#3b2416', 140, 110, 200, 110); R(g, '#2a190f', 238, 110, 4, 110); R(g, '#5a3a24', 140, 110, 200, 6);
    for (let k = 0; k < 5; k++) { g.save(); g.translate(250, 120); g.rotate(-.6 + k * .22); R(g, '#7d9a6e', -10, -110, 64, 120); R(g, '#a9c29a', -4, -104, 52, 108); disc(g, '#5f7d52', 22, -56, 12); g.restore(); }
    R(g, '#c8ced8', 156, 150, 70, 44); R(g, '#e2e8f0', 160, 154, 26, 30); // an ID card in the window
    light(g, 380, 40); },
  window(g, r) { surf(g, 'wall', r); // a window pane, broken from the outside: shards on the sill
    R(g, '#1f2937', 120, 30, 240, 180); const gr = g.createLinearGradient(0, 40, 0, 200); gr.addColorStop(0, '#0f2236'); gr.addColorStop(1, '#1c3550'); g.fillStyle = gr; g.fillRect(130, 40, 220, 160);
    const cx = 230, cy = 110; g.fillStyle = '#05070b'; g.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * 7, d = 26 + r() * 30; (k ? g.lineTo : g.moveTo).call(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d); } g.closePath(); g.fill();
    g.strokeStyle = 'rgba(203,213,225,.8)'; g.lineWidth = 1.2; for (let k = 0; k < 10; k++) { const a = k / 10 * 7 + r() * .3; g.beginPath(); g.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40); g.lineTo(cx + Math.cos(a) * (90 + r() * 40), cy + Math.sin(a) * (70 + r() * 30)); g.stroke(); }
    R(g, '#6b7280', 110, 206, 260, 12); for (let n = 0; n < 16; n++) poly(g, 'rgba(203,213,225,.75)', [[150 + r() * 180, 206], [156 + r() * 180, 200 - r() * 6], [162 + r() * 180, 206]]);
    light(g, 360, 30, '200,220,255'); },
  tire(g, r) { surf(g, 'asphalt', r); // a flat, from the side: the car sits low on it, the sidewall bulges onto the road, a screw in the tread
    R(g, '#1c2c48', 0, 0, W, 120); R(g, '#2c4268', 0, 0, W, 8); g.fillStyle = '#05070b'; g.beginPath(); g.arc(240, 150, 128, Math.PI, 0); g.fill(); // the body and the wheel arch
    g.fillStyle = '#121418'; g.beginPath(); g.arc(240, 150, 110, 0, 7); g.fill(); R(g, '#16191e', 100, 232, 280, 40); g.fillStyle = '#121418'; g.beginPath(); g.ellipse(240, 238, 136, 16, 0, 0, 7); g.fill(); // flat on the road
    for (let k = 0; k < 18; k++) { const a = k / 18 * 7; R(g, '#26292f', 240 + Math.cos(a) * 100 - 3, 150 + Math.sin(a) * 100 - 3, 6, 6); }
    disc(g, '#9aa3ae', 240, 150, 62); disc(g, '#5b6470', 240, 150, 48); for (let k = 0; k < 5; k++) disc(g, '#cbd5e1', 240 + Math.cos(k * 1.257) * 28, 150 + Math.sin(k * 1.257) * 28, 6); disc(g, '#1f2937', 240, 150, 10);
    disc(g, '#e2e8f0', 318, 226, 6); R(g, '#64748b', 316, 224, 4, 4); light(g, 380, 40); },
  bike(g, r) { surf(g, 'asphalt', r); // a bike rack, a cut cable lock, no bike
    for (let k = 0; k < 3; k++) { g.strokeStyle = '#9aa3ae'; g.lineWidth = 8; g.beginPath(); g.moveTo(130 + k * 90, 240); g.lineTo(130 + k * 90, 110); g.arc(160 + k * 90, 110, 30, Math.PI, 0); g.lineTo(190 + k * 90, 240); g.stroke(); }
    g.strokeStyle = '#ea580c'; g.lineWidth = 6; g.beginPath(); g.moveTo(220, 150); g.bezierCurveTo(240, 200, 300, 210, 320, 236); g.stroke(); g.beginPath(); g.moveTo(222, 140); g.bezierCurveTo(200, 120, 190, 180, 170, 236); g.stroke();
    R(g, '#f8fafc', 316, 232, 6, 6); R(g, '#f8fafc', 166, 232, 6, 6); // the cut ends
    light(g, 380, 40); },
  jewel(g, r) { surf(g, 'cloth', r); // a ring on dark velvet, a pinpoint of light in the stone
    g.strokeStyle = '#d4a537'; g.lineWidth = 9; g.beginPath(); g.ellipse(240, 160, 46, 18, 0, 0, 7); g.stroke(); g.strokeStyle = '#f5d77a'; g.lineWidth = 2; g.beginPath(); g.ellipse(240, 156, 46, 18, 0, Math.PI * 1.1, Math.PI * 1.7); g.stroke();
    poly(g, '#bfe3ff', [[226, 130], [254, 130], [262, 140], [240, 158], [218, 140]]); poly(g, '#7fb6e6', [[240, 158], [262, 140], [218, 140]]);
    g.globalCompositeOperation = 'lighter'; glow(g, 236, 136, 30, '255,255,255', .9); g.globalCompositeOperation = 'source-over'; line(g, '#fff', 1, [[236, 118], [236, 154]]); line(g, '#fff', 1, [[218, 136], [254, 136]]);
    light(g, 240, 120, '255,240,210'); },
  badge(g, r) { surf(g, 'cloth', r); // a badge on a uniform shirt
    poly(g, '#d4a537', [[240, 60], [292, 88], [300, 150], [270, 200], [240, 214], [210, 200], [180, 150], [188, 88]]); poly(g, '#b8862a', [[240, 214], [270, 200], [300, 150], [240, 150]]);
    disc(g, '#1b2a4a', 240, 132, 34); disc(g, '#d4a537', 240, 132, 26); disc(g, '#1b2a4a', 240, 132, 6); R(g, '#1b2a4a', 214, 176, 52, 10);
    light(g, 160, 40); },
  camera(g, r) { surf(g, 'wall', r); // a monitor: grainy footage, a timestamp, a figure at the edge of the frame
    R(g, '#0b0d12', 90, 40, 300, 190); R(g, '#1a1f2a', 100, 50, 280, 166);
    for (let y = 52; y < 214; y += 2) { g.globalAlpha = .55 + r() * .2; R(g, y % 4 ? '#3a4a3a' : '#2c3a2c', 102, y, 276, 2); } g.globalAlpha = 1;
    poly(g, '#4a5a48', [[102, 180], [378, 150], [378, 214], [102, 214]]); R(g, '#101410', 300, 110, 14, 44); disc(g, '#101410', 307, 104, 8); // a lot, a figure
    g.font = '700 11px "Meridian Text",monospace'; g.fillStyle = '#e2e8f0'; g.fillText('CAM 3  02:14:07', 112, 68); disc(g, '#ef4444', 364, 64, 4);
    g.globalCompositeOperation = 'lighter'; glow(g, 240, 132, 220, '120,170,120', .18); g.globalCompositeOperation = 'source-over'; light(g, 240, 130, '140,190,140'); },
  ledger(g, r) { surf(g, 'table', r); // an open ledger, columns of figures, one line circled
    R(g, '#e9e3d3', 90, 50, 300, 190); R(g, '#c9c2b0', 238, 50, 4, 190); for (let y = 70; y < 230; y += 12) { R(g, '#b9cbe0', 96, y, 288, 1); } R(g, '#e3a7a7', 132, 50, 1, 190); R(g, '#e3a7a7', 280, 50, 1, 190);
    scrib(g, r, 100, 64, 120, 14, '#1f2937'); scrib(g, r, 250, 64, 120, 14, '#1f2937'); g.strokeStyle = '#b91c1c'; g.lineWidth = 2; g.beginPath(); g.ellipse(320, 148, 52, 9, 0, 0, 7); g.stroke();
    light(g, 380, 30); },
  coffee(g, r) { surf(g, 'table', r); // a paper cup gone cold, a ring on the table
    g.strokeStyle = 'rgba(70,45,25,.6)'; g.lineWidth = 3; g.beginPath(); g.ellipse(330, 214, 34, 10, 0, 0, 7); g.stroke();
    poly(g, '#f1f5f9', [[200, 80], [280, 80], [270, 220], [210, 220]]); R(g, '#7c2d12', 206, 120, 68, 40); R(g, '#1f2937', 194, 70, 92, 12);
    for (let k = 0; k < 3; k++) { g.globalAlpha = .25; line(g, '#e2e8f0', 3, [[230 + k * 10, 64], [236 + k * 10, 40], [226 + k * 10, 18]]); } g.globalAlpha = 1;
    light(g, 100, 40); },
  prints(g, r) { surf(g, 'asphalt', r); // a muddy boot print, heel to toe, and the next one leaving the frame
    const boot = (x, y, a, al) => { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al; g.fillStyle = '#3d2b1a'; g.beginPath(); g.ellipse(0, -30, 24, 34, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 34, 18, 20, 0, 0, 7); g.fill();
      g.fillStyle = '#21170e'; for (let k = 0; k < 5; k++) R(g, '#21170e', -18, -54 + k * 11, 36, 4); for (let k = 0; k < 3; k++) R(g, '#21170e', -14, 22 + k * 9, 28, 3); g.restore(); g.globalAlpha = 1; };
    g.save(); g.scale(1.7, 1.7); boot(130, 100, -.2, .95); boot(210, 10, -.25, .6); g.restore(); light(g, 100, 40); },
  tag(g, r) { surf(g, 'wall', r); // fresh spray paint, still running
    g.lineCap = 'round'; g.lineJoin = 'round'; [['#e11d48', 14], ['#f8fafc', 4]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(120, 170); g.bezierCurveTo(140, 60, 190, 60, 200, 150); g.bezierCurveTo(210, 90, 260, 80, 270, 160); g.lineTo(300, 90); g.bezierCurveTo(330, 70, 360, 150, 320, 170); g.stroke(); });
    for (let k = 0; k < 6; k++) { const x = 130 + r() * 220; R(g, '#be123c', x, 168, 3, 20 + r() * 40); } g.lineCap = 'butt'; g.lineJoin = 'miter';
    light(g, 380, 40); },
  receipt(g, r) { surf(g, 'table', r); // a long receipt curling at the end, a total circled
    g.save(); g.translate(240, 20); g.rotate(.05); R(g, '#f8f7f2', -60, 0, 120, 240); for (let y = 16; y < 220; y += 12) R(g, '#9ca3af', -48, y, 40 + r() * 50, 4); R(g, '#9ca3af', 20, 196, 28, 6);
    g.strokeStyle = '#1d4ed8'; g.lineWidth = 2; g.beginPath(); g.ellipse(34, 199, 22, 9, 0, 0, 7); g.stroke(); g.restore(); light(g, 100, 40); },
  box(g, r) { surf(g, 'asphalt', r); // a package on a step, torn open
    poly(g, '#a16207', [[150, 120], [330, 120], [330, 230], [150, 230]]); poly(g, '#ca8a04', [[150, 120], [200, 80], [380, 80], [330, 120]]); poly(g, '#854d0e', [[330, 120], [380, 80], [380, 190], [330, 230]]);
    R(g, '#d6d3d1', 150, 150, 180, 12); poly(g, '#713f12', [[200, 80], [230, 50], [270, 90]]); R(g, '#f8fafc', 170, 180, 60, 30); scrib(g, r, 174, 188, 50, 2, '#1f2937');
    light(g, 100, 40); },
  taillight(g, r) { surf(g, 'paint', r); // a car's corner: the taillight smashed, red plastic on the bumper
    R(g, '#0f1a2e', 0, 180, W, 90); R(g, '#3a4a66', 0, 176, W, 6); poly(g, '#7f1d1d', [[250, 60], [400, 70], [410, 150], [260, 150]]);
    for (let k = 0; k < 8; k++) poly(g, '#ef4444', [[260 + r() * 140, 70 + r() * 70], [270 + r() * 140, 70 + r() * 70], [262 + r() * 140, 80 + r() * 70]]); g.fillStyle = '#05070b'; g.beginPath(); g.ellipse(330, 110, 40, 26, .2, 0, 7); g.fill();
    for (let n = 0; n < 14; n++) { const x = 120 + r() * 280, y = 200 + r() * 56; poly(g, n % 3 ? '#dc2626' : '#fca5a5', [[x, y], [x + 4 + r() * 6, y - 3 - r() * 4], [x + 8 + r() * 4, y + 2]]); }
    light(g, 120, 40, '220,230,255'); },
  plate(g, r) { surf(g, 'paint', r); // a plate in the light: the number you need, half under mud
    R(g, '#0f1a2e', 0, 0, W, H); R(g, '#f8fafc', 120, 80, 240, 120); R(g, '#1e40af', 120, 80, 240, 22); g.font = '800 14px "Meridian",sans-serif'; g.fillStyle = '#f8fafc'; g.textAlign = 'center'; g.fillText('PORT MERIDIAN', 240, 96);
    g.font = '800 52px "Meridian",sans-serif'; g.fillStyle = '#0f172a'; g.fillText('KTR 4', 240, 166); g.textAlign = 'left'; g.fillStyle = 'rgba(80,55,30,.85)'; g.beginPath(); g.ellipse(330, 160, 44, 30, .3, 0, 7); g.fill();
    light(g, 240, 40); },
  fence(g, r) { surf(g, 'asphalt', r); // chain link with a hole cut low, the wire ends bright
    g.strokeStyle = '#9aa3ae'; g.lineWidth = 2; for (let k = -20; k < 40; k++) { g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16 + 270, 270); g.stroke(); g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16 - 270, 270); g.stroke(); }
    g.fillStyle = '#16191e'; g.beginPath(); g.moveTo(180, 270); g.lineTo(190, 150); g.quadraticCurveTo(250, 120, 310, 150); g.lineTo(320, 270); g.fill();
    for (let k = 0; k < 9; k++) R(g, '#f8fafc', 192 + k * 14, 146 + Math.abs(k - 4) * 4, 3, 3); light(g, 380, 30, '220,230,255'); },
  kid(g, r) { surf(g, 'wall', r); // a child hiding behind a grown-up's leg: half a face, one eye, small fingers on the trouser seam
    poly(g, '#5b3f78', [[178, 128], [246, 120], [250, 270], [184, 270]]); // the child's shirt, behind the leg
    disc(g, '#7a5236', 224, 96, 30); g.fillStyle = '#24160e'; g.beginPath(); g.arc(224, 92, 32, Math.PI * 1.02, Math.PI * 2.02); g.fill(); // face, hair
    disc(g, '#f8fafc', 236, 98, 5); disc(g, '#0b0f19', 238, 99, 3); disc(g, '#f8fafc', 239, 97, 1); R(g, '#5a3a24', 230, 88, 12, 2); // one wide eye under a worried brow
    const lg = g.createLinearGradient(246, 0, 330, 0); lg.addColorStop(0, '#2b3345'); lg.addColorStop(.5, '#1c2230'); lg.addColorStop(1, '#141924'); g.fillStyle = lg; g.beginPath(); g.moveTo(246, 0); g.lineTo(328, 0); g.lineTo(336, 270); g.lineTo(240, 270); g.closePath(); g.fill(); line(g, '#3a4458', 2, [[288, 0], [290, 270]]); // the grown-up's leg in front, a crease down the seam
    g.fillStyle = '#8a5d3d'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(250 + (k % 2), 146 + k * 9, 8, 3.6, .15, 0, 7); g.fill(); } // four small fingers wrapped round the edge
    poly(g, '#e2e8f0', [[190, 252], [226, 248], [228, 268], [186, 268]]); R(g, '#dc2626', 186, 264, 42, 5); // one sneaker showing, toe turned in
    light(g, 380, 50); },
  dog(g, r) { surf(g, 'asphalt', r); // a dog gone still: head low, ears flat, the whites of its eyes showing
    const fur = g.createRadialGradient(200, 90, 10, 240, 150, 170); fur.addColorStop(0, '#9a6a3c'); fur.addColorStop(1, '#4a2e17'); g.fillStyle = fur;
    g.beginPath(); g.ellipse(240, 250, 150, 70, 0, 0, 7); g.fill(); // shoulders, low to the ground
    g.beginPath(); g.moveTo(170, 120); g.quadraticCurveTo(240, 60, 310, 120); g.quadraticCurveTo(318, 190, 280, 222); g.lineTo(200, 222); g.quadraticCurveTo(162, 190, 170, 120); g.fill(); // the head
    g.fillStyle = '#3a2310'; g.beginPath(); g.ellipse(166, 160, 18, 46, .5, 0, 7); g.fill(); g.beginPath(); g.ellipse(314, 160, 18, 46, -.5, 0, 7); g.fill(); // ears pressed flat and back
    g.fillStyle = '#b4885a'; g.beginPath(); g.ellipse(240, 200, 38, 28, 0, 0, 7); g.fill(); disc(g, '#140b05', 240, 186, 10); line(g, '#140b05', 2, [[240, 196], [240, 208]]); line(g, '#140b05', 2, [[226, 214], [240, 208], [254, 214]]); // muzzle, nose, mouth shut
    for (const x of [210, 270]) { g.fillStyle = '#efe4cf'; g.beginPath(); g.ellipse(x, 140, 11, 8, 0, 0, 7); g.fill(); disc(g, '#1a0f06', x + (x < 240 ? 4 : -4), 141, 6); disc(g, '#f8fafc', x + (x < 240 ? 5 : -3), 139, 1.6); } // eyes slid sideways: the whites show
    line(g, '#5a3a1e', 2, [[198, 126], [222, 130]]); line(g, '#5a3a1e', 2, [[282, 126], [258, 130]]); // brows pulled in
    light(g, 110, 40); },
  mdt(g, r) { surf(g, 'table', r); // the car's laptop, a plate query on the screen
    R(g, '#0b0e14', 96, 34, 288, 196); R(g, '#0e1a33', 106, 44, 268, 168); R(g, '#3d8bff', 106, 44, 268, 18);
    g.font = '800 11px "Meridian",sans-serif'; g.fillStyle = '#e6edf7'; g.fillText('PLATE QUERY', 114, 57);
    const rows = [['PLATE', 'KTR 4471'], ['STATUS', 'VALID'], ['OWNER', 'ON FILE'], ['WANTS', 'NONE']]; g.font = '700 12px "Meridian Text",monospace';
    rows.forEach(([a, b], k) => { g.fillStyle = '#9db0c3'; g.fillText(a, 120, 92 + k * 26); g.fillStyle = k === 3 ? '#d4a537' : '#e6edf7'; g.fillText(b, 220, 92 + k * 26); });
    glow(g, 240, 128, 200, '120,170,255', .22); light(g, 240, 120, '150,190,255'); },
  license(g, r) { surf(g, 'paint', r); // a license held up in the flashlight
    g.save(); g.translate(240, 136); g.rotate(-.06); R(g, '#e8e2d0', -120, -74, 240, 148); R(g, '#3d8bff', -120, -74, 240, 24);
    g.font = '800 11px "Meridian",sans-serif'; g.fillStyle = '#f8fafc'; g.fillText('DRIVER LICENSE', -108, -57);
    R(g, '#9aa5b4', -108, -38, 70, 88); disc(g, '#6b5444', -73, -6, 18); R(g, '#6b5444', -96, 16, 46, 34); // the photo
    g.fillStyle = '#334155'; for (let k = 0; k < 5; k++) R(g, '#334155', -26, -32 + k * 16, 100 + (k * 23) % 34, 5);
    R(g, '#d4a537', 70, 30, 34, 26); g.restore(); // the seal
    g.globalCompositeOperation = 'lighter'; glow(g, 260, 120, 160, '254,243,199', .25); g.globalCompositeOperation = 'source-over'; light(g, 260, 120, '254,243,199'); },
  report(g, r) { surf(g, 'table', r); // the report on a clipboard, being written
    R(g, '#5a4632', 140, 14, 200, 250); R(g, '#9ca3af', 206, 8, 68, 18); R(g, '#f4f1ea', 152, 34, 176, 222);
    g.font = '800 10px "Meridian",sans-serif'; g.fillStyle = '#1e293b'; g.fillText('INCIDENT REPORT', 164, 52);
    scrib(g, r, 164, 76, 150, 12, '#334155'); R(g, '#1e293b', 300, 200, 6, 40); poly(g, '#d4a537', [[300, 240], [306, 240], [303, 248]]); // the pen, mid-line
    light(g, 300, 60); },
  light(g, r) { surf(g, 'asphalt', r); // a flashlight dropped on the ground, still on
    g.save(); g.translate(180, 170); g.rotate(-.25); R(g, '#1f2937', -60, -12, 110, 24); R(g, '#374151', 40, -16, 26, 32); R(g, '#fef3c7', 64, -12, 4, 24); g.restore();
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(254,243,199,.22)'; g.beginPath(); g.moveTo(240, 150); g.lineTo(480, 40); g.lineTo(480, 200); g.closePath(); g.fill(); glow(g, 330, 130, 110, '254,243,199', .25); g.globalCompositeOperation = 'source-over';
    light(g, 300, 130, '254,243,199'); },
};
// what a line has to say for the camera to cut to the thing (whole words; the narrow ones first)
const WORDS = [['dent', /\bdent(s|ed)?\b/i], ['pry', /\b(pry|pried|crowbar|jimmied|gouges?|forced (the |a )?(door|lock))\b/i], ['lock', /\b(padlock|bolt cutters?|cut (the |a )?lock|lock (was|is) (cut|gone|broken|busted))\b/i],
  ['taillight', /\b(tail ?light|bumper|fender|headlight)\b/i], ['plate', /\b(license plate|plate number|tag number|the plate)\b/i], ['camera', /\b(cameras?|footage|video|security tape|surveillance)\b/i],
  ['phone', /\bphone\b/i], ['keys', /\b(keys|key ring|spare key|car key|house key)\b/i], ['note', /\b(note|letter|envelope)\b/i], ['photo', /\b(photo|photograph|polaroid|picture of)\b/i], ['cash', /\b(cash|wallet|purse|money)\b/i],
  ['window', /\b(window|windshield|broken glass)\b/i], ['tire', /\b(tires?|flat)\b/i], ['bike', /\b(bike|bicycle)\b/i], ['jewel', /\b(necklace|jewelry|bracelet|wristwatch|(her|his|my|the|wedding|engagement) ring)\b/i], ['badge', /\bbadge\b/i],
  ['ledger', /\b(ledger|notebook|logbook|log book|clipboard)\b/i], ['coffee', /\bcoffee\b/i], ['prints', /\b(footprints?|boot ?prints?|shoe ?prints?)\b/i], ['tag', /\b(graffiti|spray ?paint(ed)?)\b/i],
  ['receipt', /\b(receipt|pawn ticket)\b/i], ['box', /\b(package|parcel|crate)\b/i], ['fence', /\b(chain[- ]link|hole in the fence|fence)\b/i], ['light', /\bflashlight\b/i]];
export const thingIn = (text) => { const t = String(text || ''); for (const [k, re] of WORDS) if (re.test(t)) return k; return null; };
const CACHE = new Map();
// the painted thing, once; a cracked phone and a whole one are different pictures
export function insert(k, text) { const v = k === 'phone' && /crack|smash|broke/i.test(text || '') ? 'phoneX' : k; if (CACHE.has(v)) return CACHE.get(v); const f = PAINT[k]; if (!f) return null; const [c, g] = C(); try { f(g, seeded('ins' + v), text); } catch (e) { return null; } CACHE.set(v, c); return c; }
export const KINDS = Object.keys(PAINT);
