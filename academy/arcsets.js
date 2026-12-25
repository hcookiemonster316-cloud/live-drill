// Sets of their own for the turning points (owner's calls, 2026-12-25: the stories' iconic places; STORYARCS.md section
// 4). The trial's courtroom, a stakeout seen through binoculars, the dock and its bait shop, a rail crossing at night and
// the records annex's stacks. storycine.js paints them on its stage (same canvas, same one light, same ink line) when a
// turning point's arc or place calls for one; every other turning point keeps the set for its place. Loaded after boot,
// off the start-up budget; until it loads a turning point uses the set for its place. Painted once per set and cached by
// storycine (SETS), so a scene costs nothing per frame. Text on them is the game's own pixel letters (pixelsign.js).
// Loop: the turning point (the city remembers) reads the arc (arcs.js) and draws on storycine's stage.

const INK = 'rgba(12,16,28,.5)';
const box = (g, x, y, w, h) => { g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); };
const line = (g, col, pts, w) => { g.strokeStyle = col; g.lineWidth = w || 1; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const plate = (g, P, text, cx, y, s, gold) => { const p = P.sign(text, true, gold); g.drawImage(p, Math.round(cx - p.lw * s / 2), y, p.lw * s, p.lh * s); };

// which set a turning point gets: by its arc first, then by its place
const BY_ID = [[/^(arc4|court:)|^ta:(fire4|staged5)$/, 'courtroom'], [/^(detail|ta:staged4|ta:hour5)$/, 'stakeout'], [/^(ta:hour4|saga:p213|cold:)/, 'annex'],
  [/^(manhunt|front3)/, 'crossing'], [/^(front2|q2:transport)/, 'dock']];
const BY_AT = [[/Hook, Line|Marina|Dock|Slip/, 'dock'], [/Rail Yard|Crossing/, 'crossing'], [/Evidence Storage|Records Annex/, 'annex'], [/Courtroom/, 'courtroom']];
export function sceneFor(o) { const id = (o && o.id) || '', at = (o && o.at) || ''; const a = BY_ID.find(([re]) => re.test(id)) || BY_AT.find(([re]) => re.test(at)); return a ? a[1] : null; }

// each painter gets storycine's tools: R (rect), poly, glow, sign (pixelSign), r (seeded), L (the one light, to set),
// fl (the floor line), W, H, day, sky(top, bottom)
export const PAINT = {
  // Courtroom 3: wood panels, the bench and its seal, the flag, the witness box, the gallery rail; the window upper left is the light
  courtroom(g, P) { const { R, W, fl } = P;
    R(g, '#24180f', 0, 0, W, fl); for (let x = 0; x < W; x += 40) { R(g, '#2e2015', x + 3, 8, 34, fl - 20); R(g, '#3a2a1c', x + 3, 8, 34, 2); box(g, x + 3, 8, 34, fl - 20); }
    R(g, '#1b120b', 0, fl, W, P.H - fl); for (let x = 0; x < W; x += 30) R(g, '#22170e', x, fl, 1, P.H - fl);
    R(g, '#0d1220', 26, 18, 70, 132); R(g, '#9fb3d1', 30, 22, 62, 124); for (let y = 22; y < 146; y += 31) R(g, '#5b6f8f', 30, y, 62, 2); R(g, '#5b6f8f', 60, 22, 2, 124); box(g, 26, 18, 70, 132); // the tall window
    g.fillStyle = 'rgba(255,240,210,.06)'; g.beginPath(); g.moveTo(30, 146); g.lineTo(92, 146); g.lineTo(250, fl); g.lineTo(120, fl); g.closePath(); g.fill(); // its light on the floor
    R(g, '#3b2717', 160, 104, 160, 80); R(g, '#4d3420', 156, 98, 168, 8); box(g, 160, 104, 160, 80); box(g, 156, 98, 168, 8); // the bench
    R(g, '#2a1b10', 210, 70, 60, 30); R(g, '#1a1009', 222, 50, 36, 24); // the judge's chair back
    g.fillStyle = '#b8892b'; g.beginPath(); g.arc(240, 140, 15, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3b2717'; g.beginPath(); g.arc(240, 140, 11, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d6a841'; P.poly(g, '#d6a841', [[240, 131], [243, 138], [250, 138], [244, 142], [246, 149], [240, 145], [234, 149], [236, 142], [230, 138], [237, 138]]); // the seal
    R(g, '#9ca3af', 344, 40, 3, 146); for (let i = 0; i < 7; i++) R(g, i % 2 ? '#e5e7eb' : '#b91c1c', 347, 44 + i * 6, 46, 6); R(g, '#1e3a8a', 347, 44, 20, 24); box(g, 347, 44, 46, 42); // the flag
    R(g, '#3b2717', 360, 150, 80, 40); R(g, '#4d3420', 356, 146, 88, 6); box(g, 360, 150, 80, 40); // the witness box
    R(g, '#4d3420', 0, 196, W, 5); for (let x = 6; x < W; x += 14) R(g, '#3f2a19', x, 201, 4, 13); box(g, 0, 196, W, 5); // the gallery rail
    R(g, '#120c07', 0, 240, W, 30); R(g, '#1a1109', 0, 236, W, 4); // the front row of the gallery
    plate(g, P, 'COURTROOM 3', 240, 24, 2, true);
    Object.assign(P.L, { x: 60, y: 40, r: 330, col: '255,236,200', a: .34 }); },
  // a stakeout through binoculars: the house across the street, one lit window, the sedan out front; the rest is the dark car
  stakeout(g, P) { const { R, W, H, fl, r } = P; const [c, gg] = P.C(W, H); gg.imageSmoothingEnabled = false;
    const sk = gg.createLinearGradient(0, 0, 0, 150); sk.addColorStop(0, '#060a16'); sk.addColorStop(1, '#16203a'); gg.fillStyle = sk; gg.fillRect(0, 0, W, 150);
    for (let i = 0; i < 12; i++) { const h = 30 + Math.floor(r() * 50), w = 30 + Math.floor(r() * 30), x = i * 44 - 10; R(gg, '#0b1222', x, 150 - h, w, h); }
    R(gg, '#1b2338', 150, 64, 180, 96); P.poly(gg, '#141b2c', [[140, 66], [240, 30], [340, 66]]); box(gg, 150, 64, 180, 96); // the house
    for (const [x, y] of [[170, 84], [270, 84], [170, 120]]) { R(gg, '#0a0f1c', x, y, 30, 24); box(gg, x, y, 30, 24); }
    R(gg, '#fcd34d', 272, 122, 26, 20); R(gg, '#f59e0b', 272, 136, 26, 6); R(gg, '#3b2a12', 284, 122, 2, 20); box(gg, 270, 120, 30, 24); // the one lit window, a shape behind the blind
    R(gg, '#0f1626', 0, 160, W, 54); R(gg, '#1e2638', 0, 158, W, 2); for (let x = 0; x < W; x += 36) R(gg, '#2a3346', x, 186, 18, 2); // the street
    R(gg, '#4b5563', 196, 140, 92, 20); R(gg, '#6b7280', 212, 128, 58, 14); R(gg, '#9ca3af', 216, 131, 22, 8); R(gg, '#9ca3af', 242, 131, 24, 8); R(gg, '#0b0f17', 206, 156, 14, 8); R(gg, '#0b0f17', 264, 156, 14, 8); box(gg, 196, 128, 92, 32); // the gray sedan
    R(g, '#02040a', 0, 0, W, H); g.save(); g.beginPath(); g.arc(196, 118, 92, 0, Math.PI * 2); g.arc(292, 118, 92, 0, Math.PI * 2); g.clip(); g.drawImage(c, -10, 0); g.restore(); // the binoculars
    g.strokeStyle = 'rgba(12,16,28,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(196, 118, 92, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(292, 118, 92, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(148,163,184,.35)'; g.lineWidth = 1; for (let k = -3; k <= 3; k++) { line(g, 'rgba(148,163,184,.35)', [[244 + k * 12, 196], [244 + k * 12, 200 - (k % 2 ? 0 : 4)]]); } // the reticle's marks
    R(g, '#0b0f17', 0, 226, W, 44); R(g, '#111827', 0, 222, W, 4); R(g, '#7dd3fc', 52, 240, 10, 3); R(g, '#22c55e', 70, 240, 4, 3); // the dash
    Object.assign(P.L, { x: 285, y: 132, r: 70, col: '252,211,77', a: .3 }); },
  // the dock at night: the far shore, the river, the pilings, slip nine, and the bait shop's lamp over its door
  dock(g, P) { const { R, W, H, fl, r } = P; P.sky('#050a18', '#14233f');
    for (let i = 0; i < 20; i++) { const h = 6 + Math.floor(r() * 16), x = i * 26; R(g, '#0a1222', x, 108 - h, 22, h); if (r() < .3) R(g, '#fde68a', x + 8, 100 - Math.floor(h / 2), 2, 2); } // the far shore
    R(g, '#0b1a30', 0, 108, W, 82); for (let y = 112; y < 190; y += 5) for (let x = (y * 7) % 23; x < W; x += 40 + (y % 13)) R(g, '#16304f', x, y, 14 + (y % 9), 1); // the river
    R(g, '#2a1e15', 330, 64, 130, 86); P.poly(g, '#1f1610', [[322, 66], [395, 44], [468, 66]]); box(g, 330, 64, 130, 86); R(g, '#120d09', 378, 104, 26, 46); R(g, '#0d1322', 346, 96, 22, 18); R(g, '#0d1322', 418, 96, 22, 18); // the bait shop
    plate(g, P, 'BAIT & TACKLE', 395, 72, 1, false); R(g, '#6b7280', 388, 92, 1, 8); R(g, '#6b7280', 388, 92, 10, 1); R(g, '#facc15', 394, 93, 7, 3); // its gooseneck lamp
    for (let i = 0; i < 7; i++) { const x = 30 + i * 46; R(g, '#2b2019', x, 132, 7, 66); box(g, x, 132, 7, 66); }
    P.poly(g, '#e5e7eb', [[120, 156], [230, 156], [222, 172], [132, 172]]); R(g, '#9ca3af', 150, 146, 50, 10); line(g, INK, [[120, 156], [230, 156], [222, 172], [132, 172], [120, 156]]); // the boat at the slip
    plate(g, P, '9', 112, 136, 1, true);
    for (let y = 188; y < H; y += 8) { R(g, y % 16 ? '#3a2a1e' : '#33251a', 0, y, W, 7); R(g, '#1d150f', 0, y + 7, W, 1); } // the planks
    Object.assign(P.L, { x: 397, y: 96, r: 190, col: '255,214,140', a: .44 }); },
  // a rail crossing at night: the tracks to the horizon, the crossbuck, the gate arm down, one red lamp lit
  crossing(g, P) { const { R, W, H, fl, r } = P; P.sky('#04070f', '#1a1f33');
    for (let i = 0; i < 9; i++) { const x = i * 58 - 20; R(g, '#0c1220', x, 112, 52, 26); R(g, '#111a2c', x, 110, 52, 2); box(g, x, 110, 52, 28); } // boxcars on the siding
    R(g, '#0d1322', 0, 138, W, H - 138); P.poly(g, '#161d2c', [[150, H], [330, H], [246, 140], [234, 140]]); // the road
    for (let k = 0; k < 14; k++) { const t = k / 13, y = 140 + (H - 140) * t * t, hw = 6 + 160 * t * t; R(g, '#3a2c20', 240 - hw, y, hw * 2, 1 + Math.floor(t * 5)); } // the ties
    line(g, '#94a3b8', [[60, H], [236, 140]], 2); line(g, '#94a3b8', [[420, H], [244, 140]], 2); // the rails
    R(g, '#9ca3af', 96, 60, 4, 154); box(g, 96, 60, 4, 154); g.save(); g.translate(98, 72); for (const a of [.6, -.6]) { g.save(); g.rotate(a); R(g, '#e5e7eb', -34, -5, 68, 10); box(g, -34, -5, 68, 10); g.restore(); } g.restore(); // the crossbuck
    R(g, '#111827', 72, 98, 52, 6); for (const [x, on] of [[78, 1], [110, 0]]) { g.fillStyle = '#0b0f17'; g.beginPath(); g.arc(x + 6, 110, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = on ? '#f87171' : '#3f1d1d'; g.beginPath(); g.arc(x + 6, 110, 6, 0, Math.PI * 2); g.fill(); }
    g.save(); g.translate(104, 168); g.rotate(-.04); for (let i = 0; i < 10; i++) R(g, i % 2 ? '#e5e7eb' : '#dc2626', i * 22, -3, 22, 6); g.strokeStyle = INK; g.strokeRect(0, -3, 220, 6); g.restore(); R(g, '#374151', 92, 160, 16, 20); // the gate arm, down
    Object.assign(P.L, { x: 84, y: 110, r: 210, col: '248,113,113', a: .4 }); },
  // the records annex: the stacks, one bulb on a cord, a box open on the table
  annex(g, P) { const { R, W, H, fl, r } = P; R(g, '#121826', 0, 0, W, fl); R(g, '#0d121c', 0, fl, W, H - fl);
    for (let s = 0; s < 6; s++) { const x = s * 82 - 12; R(g, '#1c2333', x, 30, 64, 184); for (let y = 40; y < 210; y += 28) { R(g, '#2b3448', x, y + 22, 64, 3); for (let b = 0; b < 4; b++) { const t = r(); R(g, t < .5 ? '#8c7656' : t < .8 ? '#a18b6a' : '#6f5c43', x + 3 + b * 15, y + 2, 13, 20); R(g, '#e5e7eb', x + 6 + b * 15, y + 8, 7, 3); } } box(g, x, 30, 64, 184); } // the stacks
    R(g, '#374151', 239, 0, 1, 36); R(g, '#fde68a', 234, 36, 11, 8); R(g, '#475569', 232, 34, 15, 3); // the bulb on its cord
    R(g, '#3a2a1e', 150, 176, 180, 8); R(g, '#2a1e15', 158, 184, 8, 30); R(g, '#2a1e15', 314, 184, 8, 30); box(g, 150, 176, 180, 8); // the table
    R(g, '#a18b6a', 190, 150, 50, 26); R(g, '#8c7656', 186, 146, 58, 6); box(g, 190, 150, 50, 26); R(g, '#f1f5f9', 254, 166, 34, 10); R(g, '#cbd5e1', 258, 168, 26, 1); R(g, '#cbd5e1', 258, 171, 20, 1); // the box, open, and the page
    plate(g, P, 'RECORDS ANNEX', 240, 8, 1, false);
    Object.assign(P.L, { x: 240, y: 42, r: 240, col: '255,226,170', a: .42 }); }
};
