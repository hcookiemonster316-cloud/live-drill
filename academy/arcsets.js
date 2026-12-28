// Sets of their own for the turning points (owner's calls, 2026-12-25: the stories' iconic places; STORYARCS.md section
// 4). The trial's courtroom, a stakeout seen through binoculars, the dock and its bait shop, a rail crossing at night, the
// records annex's stacks, and the sagas' and fronts' own places: the depot clock at Founders Plaza, Palmetto Row's strip and
// its pharmacy, Eastside Plaza's back row, the courthouse steps on Gavel Green, Heron Point's boards of names, Magnolia
// Terrace's lamp, Old Grove's gate and Bayfront Tower's loading dock. A tale arc's key stages play on one too (tales4.js
// passes the set to the conversation's stage). storycine.js paints them on its stage (same canvas, same one light, same ink line) when a
// turning point's arc or place calls for one; every other turning point keeps the set for its place. Loaded after boot,
// off the start-up budget; until it loads a turning point uses the set for its place. Painted once per set and cached by
// storycine (SETS), so a scene costs nothing per frame. Text on them is the game's own pixel letters (pixelsign.js).
// Loop: the turning point (the city remembers) reads the arc (arcs.js) and draws on storycine's stage.

const INK = 'rgba(12,16,28,.5)', SUN = { x: 30, y: 0, r: 420, col: '255,244,214', a: .3 }; /* a morning scene: the light is the sun, upper left */
const box = (g, x, y, w, h) => { g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); };
const line = (g, col, pts, w) => { g.strokeStyle = col; g.lineWidth = w || 1; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const plate = (g, P, text, cx, y, s, gold) => { const p = P.sign(text, true, gold); g.drawImage(p, Math.round(cx - p.lw * s / 2), y, p.lw * s, p.lh * s); };

// a conversation on a set (game.js stageFor reads opts.set): who you came for stands opposite you, up to two others who
// speak in person at the edges; null until storycine has these sets, so the talk stays on the street
export function onSet(kind, at, lines, o) { const SC = (globalThis.__pc || {}).SC; if (!SC || !SC.XS || !PAINT[kind]) return null; const ids = [];
  (lines || []).forEach((l) => { if (Array.isArray(l) && typeof l[1] === 'string' && !/^(narr|@you|@think|fx|choice|q)$/.test(l[0]) && !/^\(/.test(l[1]) && ids.indexOf(l[0]) < 0) ids.push(l[0]); });
  return Object.assign({ kind, at, who: ids[0] || null, extra: ids.slice(1, 3).map((id) => [id]) }, o || {}); }
// which set a turning point gets: by its arc first, then by its place
const BY_ID = [[/^(arc4|court:)|^ta:(fire4|staged5)$/, 'courtroom'], [/^(detail|ta:staged4|ta:hour5)$/, 'stakeout'], [/^(ta:hour4|cold:)/, 'annex'],
  [/^(manhunt|front3|saga:meridianstar)/, 'crossing'], [/^(front2|q2:transport)/, 'dock'], [/^(saga:badge214)/, 'clock'], [/^front0/, 'strip'], [/^(front1|sedan3)/, 'backrow'],
  [/^front4/, 'steps'], [/^(saga:drowned)/, 'heron'], [/^saga:streetlight/, 'lamp'], [/^saga:blossomgate/, 'gate'], [/^saga:trail/, 'tower']];
const BY_AT = [[/Hook, Line|Marina|Dock|Slip/, 'dock'], [/Rail Yard|Crossing/, 'crossing'], [/Evidence Storage|Records Annex/, 'annex'], [/Courtroom/, 'courtroom'], [/State Attorney/, 'office'], [/HQ Hall/, 'hall'], [/Founders P/, 'clock'], [/Palmetto Row|Urgent Care/, 'strip'],
  [/Eastside Plaza/, 'backrow'], [/Gavel Green|Courthouse Steps/, 'steps'], [/Heron Point|Riverwalk/, 'heron'], [/Magnolia Terrace/, 'lamp'], [/Old Grove/, 'gate'], [/Bayfront Tower/, 'tower']];
export function sceneFor(o) { const id = (o && o.id) || '', at = (o && o.at) || ''; const a = BY_ID.find(([re]) => re.test(id)) || BY_AT.find(([re]) => re.test(at)); return a ? a[1] : null; }

// each painter gets storycine's tools: R (rect), poly, glow, sign (pixelSign), r (seeded), L (the one light, to set),
// fl (the floor line), W, H, day, sky(top, bottom), at (the place, for its plate)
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
    plate(g, P, /Evidence/.test(P.at || '') ? 'EVIDENCE ROOM' : 'RECORDS ANNEX', 240, 8, 1, false); /* the same stacks serve the evidence room's audit */
    Object.assign(P.L, { x: 240, y: 42, r: 240, col: '255,226,170', a: .42 }); },
  // the State Attorney's office at seven in the morning (the trial's discovery): the blinds upper left are the light, file
  // cabinets, the long desk and the defense's three motions on it, each with its red after-midnight time stamp, a cold lamp
  office(g, P) { const { R, W, H, fl } = P; R(g, '#1d2230', 0, 0, W, fl); for (let x = 0; x < W; x += 60) R(g, '#222838', x, 0, 2, fl); R(g, '#151a26', 0, fl, W, H - fl); for (let x = 0; x < W; x += 24) R(g, '#191e2b', x, fl, 1, H - fl);
    R(g, '#0d1220', 24, 20, 96, 96); R(g, '#c9d6ea', 28, 24, 88, 88); for (let y = 26; y < 112; y += 6) R(g, '#7d8daa', 28, y, 88, 2); box(g, 24, 20, 96, 96); // the blinds, morning through the slats
    g.fillStyle = 'rgba(255,240,210,.07)'; g.beginPath(); g.moveTo(28, 112); g.lineTo(116, 112); g.lineTo(300, fl); g.lineTo(150, fl); g.closePath(); g.fill(); // their light on the floor
    for (let i = 0; i < 2; i++) { const x = 380 + i * 46; R(g, '#3b4252', x, 92, 40, 122); for (let d = 0; d < 4; d++) { R(g, '#4a5263', x + 3, 96 + d * 30, 34, 26); R(g, '#9ca3af', x + 15, 106 + d * 30, 10, 2); } box(g, x, 92, 40, 122); } // the file cabinets
    R(g, '#3b2717', 120, 150, 240, 10); R(g, '#2e1e12', 128, 160, 10, 54); R(g, '#2e1e12', 342, 160, 10, 54); R(g, '#33220f', 150, 160, 180, 30); box(g, 120, 150, 240, 10); // the desk
    for (let i = 0; i < 3; i++) { const x = 168 + i * 50, h = 10 + i * 3; R(g, '#e5e7eb', x, 150 - h, 34, h); for (let y = 152 - h; y < 150; y += 3) R(g, '#cbd5e1', x, y, 34, 1); R(g, '#b91c1c', x + 22, 151 - h, 9, 4); box(g, x, 150 - h, 34, h); } // the three motions, each time-stamped in red
    R(g, '#475569', 330, 126, 3, 24); R(g, '#1f2937', 322, 118, 20, 9); R(g, '#374151', 324, 147, 16, 3); // the desk lamp, off: the sun is enough
    R(g, '#3a4458', 210, 80, 60, 40); R(g, '#1f2937', 214, 84, 52, 32); g.fillStyle = '#b8892b'; g.beginPath(); g.arc(240, 100, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1f2937'; g.beginPath(); g.arc(240, 100, 6, 0, Math.PI * 2); g.fill(); box(g, 210, 80, 60, 40); // the county seal, framed
    plate(g, P, 'STATE ATTORNEY', 240, 166, 1, true); // on the desk's front, where every crop keeps it
    Object.assign(P.L, P.day ? SUN : { x: 72, y: 60, r: 260, col: '255,240,210', a: .4 }); },
  // Patrol HQ's back hall: a class photo for every year, the 2003 one with a face scratched out; one fixture overhead
  hall(g, P) { const { R, W, H, fl, r } = P; R(g, '#1f2533', 0, 0, W, fl); R(g, '#2a3142', 0, fl - 40, W, 2); R(g, '#171c28', 0, fl, W, H - fl); for (let x = 0; x < W; x += 32) R(g, '#1b2130', x, fl, 1, H - fl); // the wall, the chair rail, the floor
    for (let i = 0; i < 5; i++) { const x = 22 + i * 92, y = 84, yr = 2002 + i; /* 2003 second from the left: on a phone the talk panel covers the right half of the set */ R(g, '#3a2a1e', x, y, 76, 54); R(g, '#d8d2c0', x + 4, y + 4, 68, 46); box(g, x, y, 76, 54); // the frame and the print
      for (let row = 0; row < 3; row++) for (let k = 0; k < 7; k++) { const fx = x + 8 + k * 9 + (row % 2) * 4, fy = y + 10 + row * 12; R(g, ['#7a5a40', '#c99a74', '#5a3a26', '#e2b994'][(i * 7 + row * 3 + k) % 4], fx, fy, 4, 4); R(g, '#22355e', fx - 1, fy + 4, 6, 6); } // the class, three rows
      if (yr === 2003 && /2003/.test(P.at || '')) { const fx = x + 8 + 4 * 9, fy = y + 34; R(g, '#efe9da', fx - 2, fy - 2, 8, 8); line(g, '#6b5a44', [[fx - 2, fy - 2], [fx + 5, fy + 5]], 1); line(g, '#6b5a44', [[fx + 5, fy - 2], [fx - 2, fy + 5]], 1); line(g, '#6b5a44', [[fx - 1, fy + 2], [fx + 6, fy + 1]], 1); } // a face in the third row, scratched out
      plate(g, P, 'CLASS ' + String(yr).slice(2), x + 38, y + 60, 1, yr === 2003); }
    R(g, '#475569', 236, 0, 8, 10); R(g, '#e5e7eb', 226, 10, 28, 5); // the fixture
    Object.assign(P.L, { x: 240, y: 18, r: 280, col: '240,236,220', a: .38 }); },
  // the station's community room (satisfaction 78, Mech-AE): cinderblock, a cork board of flyers, the coffee urn on a
  // folding table, stacked chairs; one fixture overhead is the light. The crowd (moment.js crowd) stands in front of it.
  community(g, P) { const { R, W, H, fl } = P; R(g, '#232a36', 0, 0, W, fl); for (let y = 6; y < fl - 30; y += 14) for (let x = (y / 14) % 2 ? 0 : 14; x < W; x += 28) R(g, '#283040', x, y, 26, 12); // the block wall
    R(g, '#3b4456', 0, fl - 34, W, 3); R(g, '#1a1f2a', 0, fl, W, H - fl); for (let x = 0; x < W; x += 24) R(g, '#1e2430', x, fl, 1, H - fl); // the rail, the tile floor
    R(g, '#5a3f26', 180, 54, 120, 66); R(g, '#8a6a44', 184, 58, 112, 58); box(g, 180, 54, 120, 66); [['#f8fafc', 190, 63], ['#fde68a', 220, 61], ['#bfdbfe', 252, 65], ['#fecaca', 196, 88], ['#e9d5ff', 234, 90], ['#f8fafc', 268, 86]].forEach(([c, x, y], i) => { R(g, c, x, y, 22, 20 + (i % 2) * 4); R(g, '#94a3b8', x + 3, y + 5, 14, 1); R(g, '#94a3b8', x + 3, y + 9, 10, 1); R(g, '#dc2626', x + 10, y - 1, 2, 2); }); // the board, its flyers and pins
    plate(g, P, 'COMMUNITY ROOM', 240, 128, 1, false); // board and sign centred: a phone held upright sees only the middle of the stage (x 140-340), and both stay whole there (Mech-AF)
    R(g, '#3a4150', 60, 70, 70, 44); R(g, '#cbd5e1', 64, 74, 62, 36); R(g, '#1e293b', 70, 82, 34, 2); R(g, '#1e293b', 70, 88, 46, 2); R(g, '#1e293b', 70, 94, 28, 2); R(g, '#b91c1c', 112, 78, 8, 8); // a whiteboard with the agenda, for a wide screen
    R(g, '#0f172a', 400, 62, 34, 22); R(g, '#e2e8f0', 402, 64, 30, 18); R(g, '#0f172a', 416, 66, 1, 8); R(g, '#0f172a', 416, 73, 6, 1); // the wall clock
    R(g, '#4b5563', 330, fl - 46, 92, 4); R(g, '#374151', 336, fl - 42, 3, 42); R(g, '#374151', 414, fl - 42, 3, 42); R(g, '#9ca3af', 350, fl - 72, 22, 26); R(g, '#6b7280', 352, fl - 76, 18, 4); R(g, '#1f2937', 358, fl - 56, 6, 3); R(g, '#f8fafc', 382, fl - 56, 7, 9); R(g, '#f8fafc', 392, fl - 56, 7, 9); // the urn and cups on a folding table
    for (let i = 0; i < 4; i++) { R(g, '#6b7280', 438, fl - 60 + i * 6, 30, 3); } R(g, '#4b5563', 440, fl - 36, 2, 36); R(g, '#4b5563', 464, fl - 36, 2, 36); // chairs stacked by the wall
    R(g, '#475569', 236, 0, 8, 10); R(g, '#e5e7eb', 222, 10, 36, 5); // the fixture
    Object.assign(P.L, { x: 240, y: 18, r: 300, col: '240,236,220', a: .4 }); },
  // Founders Plaza at night: the old depot's face and its clock (five minutes slow), the pavers, a bench, Delgado's cart
  clock(g, P) { const { R, W, H, fl, r } = P; P.sky('#050916', '#18223c');
    for (let i = 0; i < 10; i++) { const h = 40 + Math.floor(r() * 70), x = i * 50 - 14; R(g, '#0a1122', x, 150 - h, 40, h); if (r() < .5) R(g, '#facc15', x + 10, 150 - h + 12, 2, 3); } // downtown behind it
    R(g, '#3a2f28', 120, 60, 240, 154); R(g, '#4a3c33', 120, 60, 240, 4); P.poly(g, '#2d241f', [[110, 62], [240, 26], [370, 62]]); box(g, 120, 60, 240, 154); // the depot
    for (const x of [150, 310]) { R(g, '#1a1410', x, 140, 24, 74); R(g, '#c79a52', x + 2, 142, 20, 30); box(g, x, 140, 24, 74); } R(g, '#140f0c', 214, 150, 52, 64); box(g, 214, 150, 52, 64); // its windows and doors
    g.fillStyle = '#1a1410'; g.beginPath(); g.arc(240, 98, 30, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f3e3b5'; g.beginPath(); g.arc(240, 98, 26, 0, Math.PI * 2); g.fill(); // the clock face, lit from behind
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; R(g, '#3a2f28', Math.round(240 + Math.sin(a) * 22) - 1, Math.round(98 - Math.cos(a) * 22) - 1, 2, 2); }
    line(g, '#1a1410', [[240, 98], [240 - 13, 98 - 3]], 2); line(g, '#1a1410', [[240, 98], [240 + 15, 98 + 15]], 1); // nine-fourteen
    plate(g, P, 'FOUNDERS PLAZA', 240, 132, 1, true);
    R(g, '#2a2420', 0, fl, W, H - fl); for (let y = fl; y < H; y += 9) for (let x = (y / 9 % 2) * 12; x < W; x += 24) R(g, '#332c27', x, y, 22, 8); // the pavers
    R(g, '#3a2a1e', 30, 188, 70, 5); R(g, '#3a2a1e', 34, 193, 4, 18); R(g, '#3a2a1e', 92, 193, 4, 18); R(g, '#3a2a1e', 30, 176, 70, 4); // a bench
    R(g, '#d1d5db', 384, 176, 58, 30); R(g, '#b91c1c', 384, 168, 58, 8); R(g, '#9ca3af', 410, 150, 3, 18); P.poly(g, '#b91c1c', [[392, 152], [432, 152], [424, 144], [400, 144]]); R(g, '#111827', 388, 206, 10, 8); R(g, '#111827', 428, 206, 10, 8); box(g, 384, 168, 58, 38); // Delgado's cart, closed for the night
    Object.assign(P.L, { x: 240, y: 98, r: 230, col: '255,232,180', a: .42 }); },
  // the downtown strip at night: four storefronts, three behind their shutters; the pharmacy counter's sign is the light
  strip(g, P) { const { R, W, H, fl, r } = P; P.sky('#060a16', '#161f36');
    for (let i = 0; i < 4; i++) { const x = 10 + i * 118, ph = i === 2; R(g, ['#2b2a33', '#30282a', '#262c36', '#2e2a26'][i], x, 56, 110, 158); R(g, '#1a1a22', x, 52, 110, 6); box(g, x, 56, 110, 158);
      R(g, '#11151f', x + 10, 118, 90, 96); if (!ph) { for (let y = 120; y < 214; y += 6) R(g, '#3b4252', x + 10, y, 90, 4); } else { R(g, '#cfe8dc', x + 12, 120, 86, 70); R(g, '#e8f5ee', x + 12, 120, 86, 3); R(g, '#9ca3af', x + 12, 168, 86, 6); for (let b = 0; b < 5; b++) R(g, ['#f87171', '#60a5fa', '#fbbf24', '#34d399', '#a78bfa'][b], x + 18 + b * 16, 156, 10, 12); R(g, '#14532d', x + 50, 120, 10, 94); } // the shutters, and the lit counter behind the glass
      box(g, x + 10, 118, 90, 96); for (let k = 0; k < 3; k++) R(g, '#151a26', x + 14 + k * 32, 70, 22, 30); }
    R(g, '#16a34a', 274, 74, 18, 6); R(g, '#16a34a', 280, 68, 6, 18); plate(g, P, 'PHARMACY', 302, 104, 1, false); plate(g, P, 'PALMETTO ROW', 120, 40, 1, true); // the green cross
    R(g, '#1a1d24', 0, fl, W, H - fl); R(g, '#3a3f4a', 0, fl, W, 3); for (let x = 0; x < W; x += 40) R(g, '#22262f', x, fl + 3, 1, 30); R(g, '#13161c', 0, 248, W, 22); for (let x = 20; x < W; x += 60) R(g, '#facc15', x, 258, 26, 2); // the sidewalk and the curb
    Object.assign(P.L, { x: 302, y: 150, r: 220, col: '200,245,220', a: .4 }); },
  // Eastside Plaza's back row at night: the strip mall's back wall, the painted stalls, a row of parked cars, one floodlight
  backrow(g, P) { const { R, W, H, fl, r } = P; P.sky('#04070f', '#141b2e');
    R(g, '#24212a', 0, 70, W, 90); R(g, '#2e2a34', 0, 70, W, 4); for (let x = 30; x < W; x += 96) { R(g, '#151319', x, 110, 30, 50); box(g, x, 110, 30, 50); R(g, '#3b3542', x + 40, 96, 40, 6); } box(g, 0, 70, W, 90); // the back wall, its service doors and vents
    plate(g, P, 'EASTSIDE PLAZA', 240, 80, 1, false);
    R(g, '#15171d', 0, 160, W, H - 160); for (let x = 0; x < W; x += 68) P.poly(g, '#e5e7eb', [[x, H], [x + 2, H], [x + 34 + 2, 170], [x + 34, 170]]); // the stalls, to the wall
    const car = (x, y, col) => { R(g, col, x, y, 64, 18); R(g, '#0b0f17', x + 10, y - 12, 44, 13); R(g, '#7b8aa3', x + 14, y - 10, 16, 8); R(g, '#7b8aa3', x + 33, y - 10, 16, 8); R(g, '#0b0f17', x + 6, y + 14, 12, 8); R(g, '#0b0f17', x + 46, y + 14, 12, 8); box(g, x, y - 12, 64, 30); };
    car(40, 196, '#475569'); car(178, 196, '#7f1d1d'); car(316, 196, '#1e3a5f'); // the cars, and the gap where one used to go missing
    R(g, '#6b7280', 402, 20, 4, 194); box(g, 402, 20, 4, 194); R(g, '#111827', 388, 14, 32, 10); R(g, '#fef9c3', 391, 22, 26, 4); // the floodlight pole
    Object.assign(P.L, { x: 404, y: 26, r: 300, col: '254,249,195', a: .4 }); },
  // the courthouse steps on Gavel Green: the columns, the wide steps, the green's trees, a lamp, white lilies on a step
  steps(g, P) { const { R, W, H, fl, r } = P; P.sky('#050a16', '#172038');
    for (const x of [-20, 400]) { R(g, '#1f1810', x + 36, 120, 8, 94); g.fillStyle = '#10221a'; g.beginPath(); g.arc(x + 40, 104, 46, 0, Math.PI * 2); g.fill(); g.fillStyle = '#163024'; g.beginPath(); g.arc(x + 30, 92, 24, 0, Math.PI * 2); g.fill(); } // the green's oaks
    R(g, '#6b6f78', 90, 40, 300, 12); P.poly(g, '#5a5e67', [[84, 42], [240, 12], [396, 42]]); line(g, INK, [[84, 42], [240, 12], [396, 42], [84, 42]]); // the pediment
    R(g, '#3a3e47', 100, 52, 280, 98); for (let i = 0; i < 6; i++) { const x = 112 + i * 50; R(g, '#8b909a', x, 54, 16, 96); R(g, '#a3a8b1', x, 54, 4, 96); box(g, x, 54, 16, 96); } R(g, '#14171d', 222, 92, 36, 58); box(g, 222, 92, 36, 58); // the columns and the doors
    plate(g, P, 'COURTHOUSE', 240, 30, 1, true);
    for (let k = 0; k < 6; k++) { const y = 150 + k * 11, w = 300 + k * 36; R(g, k % 2 ? '#5b5f68' : '#666a73', 240 - w / 2, y, w, 11); R(g, '#7b8089', 240 - w / 2, y, w, 1); } // the steps
    for (const x of [176, 292]) { R(g, '#2a6b2a', x + 3, 176, 1, 6); R(g, '#f8fafc', x, 172, 7, 5); R(g, '#fff', x, 172, 3, 2); } // lilies on two steps
    R(g, '#1c1f26', 0, fl + 2, W, H - fl); R(g, '#374151', 60, 70, 3, 146); R(g, '#fde68a', 54, 62, 15, 8); R(g, '#475569', 52, 60, 19, 3); // the lamp
    Object.assign(P.L, P.day ? SUN : { x: 61, y: 68, r: 250, col: '253,230,160', a: .4 }); },
  // Heron Point at night: the river, the rail, the boards of names going up one at a time, a bench, a lamp; the Light far off
  heron(g, P) { const { R, W, H, fl, r } = P; P.sky('#040915', '#122039');
    const dy = !!P.day; R(g, dy ? '#55697d' : '#0a1426', 0, 112, W, 4); for (let i = 0; i < 14; i++) { const h = 4 + Math.floor(r() * 10); R(g, dy ? '#4a5d70' : '#08101f', i * 36, 112 - h, 30, h); } R(g, '#f8fafc', 440, 96, 2, 2); // the far bank, and the Light, a pin of white
    R(g, dy ? '#2c5677' : '#0b1a30', 0, 116, W, 74); for (let y = 120; y < 190; y += 5) for (let x = (y * 11) % 29; x < W; x += 44 + (y % 11)) R(g, dy ? '#4f7fa3' : '#17324f', x, y, 12 + (y % 7), 1); // the river
    R(g, '#2b2a2a', 0, 190, W, H - 190); R(g, '#3d3b3a', 0, 190, W, 3); // the walk
    for (let i = 0; i < 6; i++) { const x = 40 + i * 62, up = i < 4; R(g, '#3a2a1e', x, 150, 4, 42); if (up) { R(g, '#6b4f36', x - 22, 152, 48, 26); R(g, '#7d5e41', x - 22, 152, 48, 2); for (let l = 0; l < 4; l++) R(g, '#e7d9bd', x - 18, 158 + l * 5, 22 + ((i * 7 + l * 5) % 18), 1); box(g, x - 22, 152, 48, 26); } } // the boards: four up, two posts waiting
    R(g, '#4b5563', 0, 182, W, 2); // the rail
    R(g, '#3a2a1e', 330, 210, 70, 5); R(g, '#3a2a1e', 334, 215, 4, 16); R(g, '#3a2a1e', 392, 215, 4, 16); R(g, '#3a2a1e', 330, 198, 70, 4); R(g, '#b8892b', 356, 200, 18, 2); // a bench, and its plate
    R(g, '#374151', 300, 90, 3, 122); R(g, '#fde68a', 294, 82, 15, 8); R(g, '#475569', 292, 80, 19, 3); // the lamp
    plate(g, P, /Riverwalk/.test(P.at || '') ? 'RIVERWALK' : 'HERON POINT', 120, 228, 1, true);
    Object.assign(P.L, P.day ? SUN : { x: 301, y: 88, r: 240, col: '253,230,160', a: .42 }); },
  // Magnolia Terrace at night: old houses with porches, and the one streetlight, a ribbon tied on its pole
  lamp(g, P) { const { R, W, H, fl, r } = P; P.sky('#04070f', '#141b30');
    for (let i = 0; i < 4; i++) { const x = 8 + i * 124; R(g, ['#2f2a36', '#2a3036', '#33302a', '#2b2f3a'][i], x, 92, 108, 122); P.poly(g, '#1d1a22', [[x - 6, 94], [x + 54, 58], [x + 114, 94]]); box(g, x, 92, 108, 122); R(g, '#3a3340', x, 160, 108, 6); for (let c = 0; c < 4; c++) R(g, '#4a4250', x + 4 + c * 33, 166, 4, 48); // the porches
      R(g, '#0d1220', x + 16, 110, 22, 28); R(g, '#0d1220', x + 70, 110, 22, 28); box(g, x + 16, 110, 22, 28); box(g, x + 70, 110, 22, 28); R(g, '#120f15', x + 44, 172, 20, 42); }
    R(g, '#2f6f4a', 140, 106, 6, 8); // a magnolia leaf on a sill
    R(g, '#1a1d24', 0, fl, W, H - fl); R(g, '#3a3f4a', 0, fl, W, 3);
    R(g, '#374151', 232, 44, 4, 172); box(g, 232, 44, 4, 172); R(g, '#374151', 232, 44, 30, 3); R(g, '#475569', 254, 46, 16, 4); R(g, '#fde68a', 256, 50, 12, 4); // the streetlight
    P.poly(g, '#dc2626', [[230, 128], [238, 128], [242, 142], [236, 136], [232, 144]]); // the ribbon
    if (P.day) { R(g, '#fde68a', 199, 167, 4, 4); R(g, '#475569', 198, 165, 6, 2); P.glow(g, 201, 169, 10, '253,230,138', .35); } // Alma's porch light, on in daylight
    plate(g, P, 'MAGNOLIA TER.', 234, 30, 1, false);
    Object.assign(P.L, P.day ? SUN : { x: 262, y: 54, r: 230, col: '253,224,150', a: .44 }); },
  // Old Grove Farm at night: the grove's rows, the fence, the gate standing open, twelve white stones, a lantern on the post
  gate(g, P) { const { R, W, H, fl, r } = P; P.sky('#03060f', '#121a2c');
    for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) { const x = i * 44 - 10 + row * 14, y = 120 + row * 18, rr = 14 + row * 4; R(g, '#1b140e', x + rr - 2, y, 4, 16); g.fillStyle = ['#0b1a12', '#0f2418', '#132d1e'][row]; g.beginPath(); g.arc(x + rr, y - 4, rr, 0, Math.PI * 2); g.fill(); if (r() < .35) R(g, '#c2410c', x + rr - 4 + Math.floor(r() * 8), y - 6, 2, 2); } // the orange rows
    R(g, '#16120d', 0, 176, W, H - 176); for (let y = 180; y < H; y += 7) R(g, '#1d1811', 0, y, W, 1);
    for (const [x0, x1] of [[0, 196], [300, W]]) { for (let x = x0; x < x1; x += 34) { R(g, '#5b4532', x, 166, 5, 46); box(g, x, 166, 5, 46); } R(g, '#6b5038', x0, 176, x1 - x0, 4); R(g, '#6b5038', x0, 194, x1 - x0, 4); } // the fence
    R(g, '#5b4532', 196, 150, 8, 64); R(g, '#5b4532', 294, 150, 8, 64); box(g, 196, 150, 8, 64); box(g, 294, 150, 8, 64); // the gateposts
    P.poly(g, '#6b5038', [[300, 166], [356, 186], [356, 192], [300, 172]]); P.poly(g, '#6b5038', [[300, 196], [356, 210], [356, 216], [300, 202]]); R(g, '#5b4532', 352, 184, 5, 32); // the gate, swung open
    for (let k = 0; k < 12; k++) { const x = 40 + (k % 6) * 22 + (k < 6 ? 0 : 280), y = 226 + (k < 6 ? 0 : 6) + (k % 2) * 8; R(g, '#d6d3d1', x, y, 12, 8); R(g, '#f5f5f4', x, y, 12, 2); box(g, x, y, 12, 8); } // twelve stones, painted white
    R(g, '#111827', 198, 138, 4, 12); R(g, '#fbbf24', 194, 128, 12, 10); box(g, 194, 128, 12, 10); // the lantern
    plate(g, P, 'OLD GROVE', 250, 238, 1, true);
    Object.assign(P.L, { x: 200, y: 133, r: 220, col: '252,211,120', a: .44 }); },
  // Bayfront Tower's loading dock at night: the tower going up out of frame, the roll-up door half open, a box truck backed in
  tower(g, P) { const { R, W, H, fl, r } = P; P.sky('#03060e', '#121a2e');
    R(g, '#1a2133', 60, 0, 360, 150); for (let y = 6; y < 140; y += 14) for (let x = 70; x < 410; x += 18) R(g, r() < .14 ? '#fcd58a' : '#0e1424', x, y, 10, 8); box(g, 60, 0, 360, 150); // the tower, a few windows still lit
    R(g, '#2b3140', 40, 110, 400, 104); R(g, '#363d4f', 40, 110, 400, 4); box(g, 40, 110, 400, 104); // the dock's wall
    R(g, '#0b0f17', 90, 140, 120, 74); for (let y = 140; y < 178; y += 5) R(g, '#6b7280', 90, y, 120, 4); box(g, 90, 140, 120, 74); // the roll-up door, half open; dark under it
    for (let i = 0; i < 4; i++) { R(g, '#a18b6a', 104 + i * 26, 194, 20, 20); box(g, 104 + i * 26, 194, 20, 20); } // boxes, waiting
    R(g, '#e5e7eb', 250, 136, 130, 64); R(g, '#f8fafc', 250, 136, 130, 3); box(g, 250, 136, 130, 64); R(g, '#cbd5e1', 380, 156, 40, 44); R(g, '#7b8aa3', 388, 162, 24, 14); box(g, 380, 156, 40, 44); R(g, '#0b0f17', 262, 196, 18, 14); R(g, '#0b0f17', 392, 196, 18, 14); // the box truck, plain on the side
    plate(g, P, 'BAYFRONT TOWER', 240, 118, 1, true); plate(g, P, 'DOCK 2', 150, 128, 1, false);
    R(g, '#12151c', 0, fl, W, H - fl); R(g, '#facc15', 40, fl + 4, 400, 2);
    R(g, '#475569', 216, 124, 16, 4); R(g, '#fde68a', 218, 128, 12, 4); // the dock lamp
    Object.assign(P.L, { x: 224, y: 132, r: 220, col: '253,236,170', a: .42 }); }
};
