// Scene backdrops that match where and when (owner, 2026-12-20: "Scenes should have backgrounds that actually match where
// and when the scene is taking place."). The scene stage (storycine.js) used one painted set per kind of place, at one of
// two hours. Here the set is built from the real place around the scene: the building's own wall colour, awning, roof
// and sign (the city's pixel letters, pixelsign.js), the street lamp and trees that stand there, the district's skyline
// and colour, the hour (dawn, morning, day, golden hour, dusk, night: windows and porch lights come on, the moon takes
// the key from the upper left) and the weather (rain wets the ground and the sky, fog swallows the far blocks). A call
// adds what is really there (two cars with crumpled fronts, smoke out back) and an interior has a window onto the same
// hour and weather. Painted once per place, hour band and weather and cached; the stage only lays it down.
//
// Loop: take a call / meet the people -> the scene stage. Reads the place (game.js stageFor: the lot, its building,
// the props), the clock and the weather; feeds the stage (storycine.js) and its sound bed. Cheap: one paint on the wipe
// in (about 6 ms), then one drawImage a frame; at most 16 sets kept.
import { pixelSign, GLYPHS } from './pixelsign.js';
// neon tubes in the city's own 5x7 letters (art guide: sign text is never a font)
function neon(g, text, cx, y, px, col, lit) { const t = String(text).toUpperCase(), w = t.length * 6 * px - px, x0 = Math.round(cx - w / 2); g.fillStyle = col; g.globalAlpha = lit ? 1 : .55; [...t].forEach((ch, i) => { const s = GLYPHS[ch] || GLYPHS['?']; for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) if (s[r * 5 + q] === '#') g.fillRect(x0 + (i * 6 + q) * px, y + r * px, px, px); }); g.globalAlpha = 1; return w; }
const neonName = (o) => { const n = String(o.name || '').replace(/\s*(diner|cafe|café)$/i, ''); return n && n.length <= 12 ? n : ''; };

const W = 480, H = 270, FL = 214;
const seeded = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 10000) / 10000; };
const C = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const hx = (h) => { const n = parseInt(String(h || '#888888').slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; };
const toHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const shade = (h, k) => toHex(hx(h).map((v) => v * k));
// the hour as a band, and what each band looks like: sky top and bottom, how much the world is lit, the ambient tint
export function bandOf(h) { return h >= 4.75 && h < 7.25 ? 'dawn' : h < 11 ? 'morning' : h < 16 ? 'day' : h < 18.5 ? 'golden' : h < 20 ? 'dusk' : 'night'; }
const SKY = { dawn: ['#3b4a7a', '#f2b38a', .72, '255,190,140'], morning: ['#5f93cf', '#cfe2f0', .95, '255,236,210'], day: ['#4f8ad0', '#c4dcef', 1, '255,248,232'], golden: ['#5b7fb8', '#f6c98a', .9, '255,200,130'], dusk: ['#2a2f5e', '#e07a5f', .6, '240,140,110'], night: ['#060b18', '#16213a', .32, '120,150,220'] };
const lit = (band) => band === 'dusk' || band === 'night' || band === 'dawn'; // windows, porch lights and street lamps on

const CARC = ['#7a2e2e', '#2c3e50', '#556b2f', '#d9d9d9', '#8a6d3b', '#3a4f7a', '#6b7280']; // parked cars, the street's own paints
// the frame's top row carried up into the band above it on a tall phone, averaged across into 24 steps first, so a star
// or the sun's glow in that row never stretches into a streak
export function rowUp(src, g) { const [t, tg] = C(24, 1); tg.imageSmoothingEnabled = true; tg.drawImage(src, 0, 7, W, 2, 0, 0, 24, 1); g.imageSmoothingEnabled = true; g.drawImage(t, 0, 0, 24, 1, 0, 0, W, 120); g.imageSmoothingEnabled = false; }
const CACHE = new Map();
export function backdrop(o) {
  const band = bandOf(o.hour == null ? 12 : o.hour), wet = !!(o.rain || o.storm), fog = !!o.fog, key = [o.kind, o.inside ? 'in' : 'out', o.name || '', o.did, band, wet ? 'w' : '', fog ? 'f' : '', o.storm ? 's' : '', (o.cues || []).join(',')].join('|');
  if (CACHE.has(key)) { const v = CACHE.get(key); CACHE.delete(key); CACHE.set(key, v); return v; }
  const t0 = performance.now(), out = paint(o, band, wet, fog); if (!out) return null; out.ms = performance.now() - t0; out.key = key; out.band = band;
  CACHE.set(key, out); if (CACHE.size > 16) CACHE.delete(CACHE.keys().next().value); return out;
}
export const backdropCache = () => CACHE;

function paint(o, band, wet, fog) {
  const [c, g] = C(W, H), r = seeded((o.name || o.kind) + '|' + o.did), S = SKY[band], night = band === 'night', on = lit(band), dcol = o.dcol || '#f5b800';
  const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const INK = 'rgba(12,16,28,.55)', line = (x, y, w, h) => { g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(Math.round(x) + .5, Math.round(y) + .5, Math.round(w) - 1, Math.round(h) - 1); };
  const L = { x: 120, y: 40, r: 260, col: S[3], a: night ? .22 : .16 }, glows = []; // the key light (sun or moon, upper left) and the practicals (lamps, windows, neon)
  const amb = (col) => (S[2] >= .9 ? col : mix(col, night ? '#0b1226' : band === 'dusk' ? '#3a2a4a' : '#5a4a5a', 1 - S[2])); // the world in this band's light
  const wetk = wet ? .82 : 1, wall = (col) => (wet ? shade(amb(col).startsWith('#') ? amb(col) : rgbHex(amb(col)), .86) : amb(col));
  // ---- sky: the band's gradient, the moon or sun on the upper left, stars when it's clear at night
  const sky = () => { const gr = g.createLinearGradient(0, 0, 0, FL); const top = wet ? mix(S[0], '#4a5260', .55) : S[0], bot = wet ? mix(S[1], '#8a929c', .6) : S[1]; gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, FL);
    if (night && !wet && !fog) for (let i = 0; i < 60; i++) R('rgba(255,255,255,' + (.15 + r() * .5) + ')', r() * W, r() * 110, 1, 1);
    if (!wet) { if (night || band === 'dusk') { g.fillStyle = '#e8ecf6'; g.beginPath(); g.arc(64, 34, 9, 0, 7); g.fill(); g.fillStyle = top; g.beginPath(); g.arc(68, 31, 8, 0, 7); g.fill(); glows.push([64, 34, 60, '200,215,255', .25]); }
      else { glows.push([70, 26, band === 'golden' || band === 'dawn' ? 120 : 90, band === 'golden' || band === 'dawn' ? '255,190,120' : '255,246,220', band === 'day' ? .35 : .5]); } }
    else { for (let i = 0; i < 7; i++) { const x = r() * W, y = 10 + r() * 60; g.fillStyle = 'rgba(70,78,92,.35)'; g.beginPath(); g.ellipse(x, y, 60 + r() * 60, 10 + r() * 8, 0, 0, 7); g.fill(); } } };
  // ---- the district on the horizon: its kind of skyline, lit windows after dark, a glow in the district's colour
  const skyline = (y0) => { const th = o.theme || 'downtown', far = night ? '#131c33' : amb(band === 'dusk' ? '#3a3552' : '#56627a'), rim = night ? 'rgba(170,190,240,.16)' : 'rgba(255,240,220,.12)', wins = [];
    for (let x = -10; x < W;) { const w = 16 + Math.floor(r() * 30), h = th === 'downtown' ? 50 + r() * 110 : th === 'civic' ? 30 + r() * 50 : th === 'industrial' ? 24 + r() * 40 : 18 + r() * 34; R(far, x, y0 - h, w, h + 4); R(rim, x, y0 - h, 1, h); R(rim, x, y0 - h, w, 1); /* the moon or sun catches the upper-left edges */
      if (th === 'industrial' && r() < .3) { R(far, x + w / 2 - 2, y0 - h - 26, 4, 26); } if (th === 'civic' && r() < .15) { g.fillStyle = far; g.beginPath(); g.arc(x + w / 2, y0 - h, w / 2.4, Math.PI, 0); g.fill(); }
      if (th === 'residential' && r() < .5) { g.fillStyle = far; g.beginPath(); g.arc(x + w / 2, y0 - h + 4, w * .55, 0, 7); g.fill(); } /* the treeline between the roofs */
      if (on) for (let k = 0; k < h / 9; k++) if (r() < .35) wins.push([x + 2 + Math.floor(r() * (w - 4)), y0 - h + 4 + Math.floor(r() * (h - 8))]); x += w + Math.floor(r() * 6); }
    wins.forEach(([x, y]) => R('rgba(253,230,138,.8)', x, y, 2, 2)); g.globalAlpha = night ? .18 : .1; const dg = g.createLinearGradient(0, y0 - 70, 0, y0); dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, dcol); g.fillStyle = dg; g.fillRect(0, y0 - 70, W, 70); g.globalAlpha = 1; /* the district's colour on the haze */
    if (fog) { g.fillStyle = 'rgba(196,204,214,.55)'; g.fillRect(0, 0, W, y0 + 4); } };
  const win = (x, y, w, h, onP, tint) => { const isOn = on && onP; R(isOn ? (tint || '#f5d08a') : night ? '#0f1626' : wet ? '#5d6b80' : '#8fb0cf', x, y, w, h); if (!isOn && !night) R('rgba(255,255,255,.35)', x + 1, y + 1, Math.max(1, w * .35), 1); R(INK, x, y + h - 1, w, 1); if (isOn) glows.push([x + w / 2, y + h / 2, w * 1.6, '255,214,150', .22]); };
  const lamp = (x) => { R('#2b3240', x - 1, 60, 3, FL - 60); R('#2b3240', x - 1, 58, 16, 3); R(on ? '#fff1c2' : '#cbd2dc', x + 9, 61, 7, 3); if (on) { glows.push([x + 12, 64, 26, '255,226,160', .7]); g.save(); g.globalAlpha = .16; g.fillStyle = '#ffe9b0'; g.beginPath(); g.moveTo(x + 9, 64); g.lineTo(x + 16, 64); g.lineTo(x + 46, FL + 30); g.lineTo(x - 22, FL + 30); g.closePath(); g.fill(); g.restore(); } };
  const tree = (x, palm) => { if (palm) { R('#5a4632', x, 60, 5, FL - 60); for (let k = 0; k < 7; k++) { g.save(); g.translate(x + 2, 62); g.rotate(-2.9 + k * .48); g.fillStyle = amb(night ? '#12261b' : '#2f6b3a'); g.fillRect(0, -3, 38, 6); g.restore(); } return; }
    R('#4a3626', x, 110, 6, FL - 110); g.fillStyle = amb(night ? '#11241a' : band === 'golden' ? '#4f7a33' : '#3d7040'); g.beginPath(); g.arc(x + 3, 96, 30, 0, 7); g.arc(x - 16, 110, 20, 0, 7); g.arc(x + 22, 108, 22, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,200,' + (night ? .06 : .14) + ')'; g.beginPath(); g.arc(x - 6, 86, 16, 0, 7); g.fill(); };
  const fit14 = (t) => { const w = String(t).split(/\s+/); let o = ''; for (const x of w) { if ((o ? o.length + 1 : 0) + x.length > 14) break; o += (o ? ' ' : '') + x; } return o || String(t).slice(0, 14); }; // a sign holds 14 letters: whole words, never a word cut in half
  const plate = (txt, cx, y, sc) => { if (!txt) return; const p = pixelSign(fit14(String(txt).toUpperCase()), night, false), w = p.lw || p.width, h = p.lh || p.height; g.drawImage(p, Math.round(cx - w * sc / 2), Math.round(y), w * sc, h * sc); if (on) glows.push([cx, y + h * sc / 2, w * sc * .6, '255,233,168', .18]); };
  const ground = (road) => { // the sidewalk the people stand on (and the road beyond it), wet and reflective in the rain
    if (road) { R(amb('#2b2f38'), 0, FL - 26, W, 26); for (let x = 8; x < W; x += 46) R(amb('#d6b13a'), x, FL - 14, 24, 2); }
    const sw = amb(o.kind === 'park' ? '#6a6458' : '#8a8f98'); R(sw, 0, FL, W, H - FL); R(shade(rgbHex(sw), .7), 0, FL, W, 2); for (let x = 0; x < W; x += 40) R(shade(rgbHex(sw), .82), x, FL + 2, 1, H - FL);
    if (wet) { g.fillStyle = 'rgba(30,40,60,.35)'; g.fillRect(0, FL, W, H - FL); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(150,170,200,.18)'; g.beginPath(); g.ellipse(r() * W, FL + 14 + r() * 40, 20 + r() * 30, 3, 0, 0, 7); g.fill(); } } };
  // ---- the building at the scene, from its own colours and sign
  const B = o.bld || {}, bc = B.color || '#a8a29e', aw = B.awning || '#2c5aa0', roof = B.roof || '#5b6470';
  const house = (x, w, h, col, rf, main) => { const y = FL - h; g.fillStyle = amb(rf); g.beginPath(); g.moveTo(x - 8, y + 2); g.lineTo(x + w / 2, y - 34); g.lineTo(x + w + 8, y + 2); g.closePath(); g.fill(); R(wall(col), x, y, w, h); line(x, y, w, h);
    for (let k = 0; k < h; k += 6) R('rgba(0,0,0,.05)', x, y + k, w, 1); /* siding */ R('rgba(255,240,220,.08)', x, y, 3, h); /* the lit edge, upper left */
    win(x + 16, y + 22, 24, 20, main ? r() < .8 : r() < .5); win(x + w - 40, y + 22, 24, 20, r() < .5);
    if (main) { R('#3b2a1e', x + w / 2 - 13, FL - 50, 26, 50); line(x + w / 2 - 13, FL - 50, 26, 50); R('#c9a46e', x + w / 2 + 7, FL - 26, 3, 3); /* the door */ const pl = night || band === 'dusk'; R(pl ? '#ffe3a0' : '#cbd2dc', x + w / 2 + 18, FL - 46, 5, 6); if (pl) glows.push([x + w / 2 + 20, FL - 43, 44, '255,214,150', .55]); /* the porch light: on after dark only */
      R(amb('#6b5340'), x - 10, FL - 8, w + 20, 6); for (let k = 0; k < 9; k++) R(amb('#7a604a'), x - 8 + k * ((w + 16) / 8), FL - 30, 3, 22); R(amb('#7a604a'), x - 10, FL - 32, w + 20, 3); /* the porch rail */
      R(amb('#59473a'), x - 10, FL - 70, 4, 62); R(amb('#59473a'), x + w + 6, FL - 70, 4, 62); R(amb(rf), x - 14, FL - 74, w + 28, 6); } };
  const shopfront = (x, w, h, col, awc, sign, main, diner) => { const y = FL - h; R(wall(col), x, y, w, h); line(x, y, w, h); R('rgba(255,240,220,.08)', x, y, 3, h); R(shade(col, .75), x - 2, y - 4, w + 4, 5);
    if (h > 90) for (let k = 0; k < Math.floor((h - 80) / 30); k++) for (let q = 0; q < Math.floor(w / 34); q++) win(x + 10 + q * 34, y + 12 + k * 30, 18, 16, r() < .4); /* the floors above the store */
    const sy = FL - 76; R(diner ? '#c7ccd4' : amb('#1e2430'), x + 8, sy, w - 16, 70); const open = o.open !== false; R(on && open ? (diner ? '#ffe7b8' : '#f3dca6') : night ? '#101828' : wet ? '#5d6b80' : '#9ab7d3', x + 12, sy + 8, w - 46, 44); if (on && open) glows.push([x + w / 2 - 16, sy + 30, w * .5, '255,214,150', .35]);
    if (!on || !open) R('rgba(255,255,255,.3)', x + 14, sy + 10, (w - 46) * .3, 2); /* daylight on the glass */ R(INK, x + 12, sy + 52, w - 46, 1);
    if (diner) { for (let k = 0; k < 4; k++) { R(amb('#b91c1c'), x + 18 + k * ((w - 60) / 4), sy + 36, 14, 14); R('#e5e7eb', x + 18 + k * ((w - 60) / 4), sy + 34, 14, 2); } R('#e2e8f0', x + 8, sy + 54, w - 16, 3); R('#94a3b8', x + 8, sy - 3, w - 16, 3); } /* booths in the window, the chrome band */
    R('#2a2f3a', x + w - 32, sy + 8, 22, 62); R(on && open ? '#f6dca2' : '#3a4250', x + w - 29, sy + 12, 16, 26); line(x + w - 32, sy + 8, 22, 62); /* the door */
    for (let k = 0; k < w - 8; k += 8) { R(k % 16 ? '#f2f2f2' : awc, x + 4 + k, sy - 16, 8, 12); } g.fillStyle = shade(awc, .7); for (let k = 0; k < w - 8; k += 8) { g.beginPath(); g.moveTo(x + 4 + k, sy - 4); g.lineTo(x + 8 + k, sy); g.lineTo(x + 12 + k, sy - 4); g.fill(); } /* the awning, striped, scalloped */
    if (sign) { if (diner) { neon(g, neonName(o) || sign, x + w / 2, sy - 40, 2, on ? '#ff7ab6' : '#b0567f', on); if (on) glows.push([x + w / 2, sy - 33, 70, '255,95,162', .6]); } else plate(sign, x + w / 2, y + 6, 2); } };
  const apt = (x, w, h, col, main) => { const y = FL - h; R(wall(col), x, y, w, h); line(x, y, w, h); R('rgba(255,240,220,.08)', x, y, 3, h); for (let k = 0; k < h; k += 4) R('rgba(0,0,0,.05)', x, y + k, w, 1);
    for (let f = 0; f < Math.floor((h - 60) / 34); f++) for (let q = 0; q < Math.floor((w - 10) / 30); q++) { win(x + 10 + q * 30, y + 12 + f * 34, 16, 20, r() < .45); R(amb('#3b4250'), x + 8 + q * 30, y + 32 + f * 34, 20, 2); }
    if (main) { R(amb('#2a2438'), x + w / 2 - 16, FL - 56, 32, 56); R(on ? '#f6dca2' : '#3a4250', x + w / 2 - 12, FL - 52, 24, 30); R(amb(aw), x + w / 2 - 24, FL - 64, 48, 8); R('#cbd2dc', x + w / 2 + 18, FL - 34, 4, 8); if (on) glows.push([x + w / 2, FL - 60, 46, '255,214,150', .45]); plate(o.name && o.name.length < 15 ? o.name : '', x + w / 2, FL - 82, 1.4); } };
  const civic = (x, w, h, col, sign) => { const y = FL - h; R(wall(col), x, y + 20, w, h - 20); g.fillStyle = wall(shade(col, .9)); g.beginPath(); g.moveTo(x - 10, y + 22); g.lineTo(x + w / 2, y - 8); g.lineTo(x + w + 10, y + 22); g.closePath(); g.fill(); for (let k = 0; k < 6; k++) { R(wall(shade(col, 1.12)), x + 14 + k * (w - 34) / 5, y + 30, 10, h - 46); R('rgba(0,0,0,.18)', x + 22 + k * (w - 34) / 5, y + 30, 2, h - 46); } for (let s = 0; s < 3; s++) R(wall(shade(col, 1 - s * .06)), x - 8 - s * 8, FL - 14 + s * 5, w + 16 + s * 16, 5); plate(sign, x + w / 2, y + 22, 1.6); for (let k = 0; k < 5; k++) win(x + 20 + k * (w - 40) / 4, y + 60, 10, 22, r() < .6); };
  const industrial = (x, w, h, col) => { const y = FL - h; R(wall(col), x, y, w, h); for (let k = 0; k < w; k += 6) R('rgba(0,0,0,.12)', x + k, y, 1, h); R(amb('#2b2f38'), x + 20, FL - 70, 70, 70); for (let k = 0; k < 70; k += 7) R('rgba(255,255,255,.08)', x + 20, FL - 70 + k, 70, 1); plate(o.sign || o.name, x + w / 2 + 30, y + 10, 1.4); R('#374151', x + w - 30, y - 4, 4, 14); R(on ? '#f8fafc' : '#cbd2dc', x + w - 34, y - 8, 12, 5); if (on) glows.push([x + w - 28, y - 4, 70, '226,232,240', .5]);
    for (let k = 0; k < W; k += 9) R('rgba(156,163,175,.3)', k, FL - 46, 1, 46); R('rgba(156,163,175,.45)', 0, FL - 46, W, 1); };
  // the station lobby (owner, 2026-12-21: "Make HQ look like a real station lobby"): the front desk behind its glass with
  // the desk officer's screen glowing, the seal and the name over it, a bulletin board with real notices, a clock that
  // reads the hour of the scene, the bench and the fountain, fluorescent tubes. All in the city's pixel letters.
  const lobby = () => { // laid out around the middle, so a phone held upright (which sees the middle of the set) gets the desk, the seal and the name
    R(amb('#2b3a5c'), 0, FL - 64, W, 64); R(amb('#c9a43a'), 0, FL - 66, W, 2); R('rgba(255,240,220,.1)', 0, FL - 64, W, 1); /* the wainscot and the gold rail */
    { const cx = 128, cy = 26; g.fillStyle = '#e5e7eb'; g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); const hh = (o.hour == null ? 12 : o.hour) % 12, mm = ((o.hour || 0) % 1) * 60; /* the clock reads the scene's own hour */
      g.strokeStyle = '#111827'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(hh / 12 * 6.283) * 6, cy - Math.cos(hh / 12 * 6.283) * 6); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(mm / 60 * 6.283) * 9, cy - Math.cos(mm / 60 * 6.283) * 9); g.stroke(); }
    R(amb('#8a6a44'), 14, 42, 96, 84); line(14, 42, 96, 84); R(amb('#a07c52'), 17, 45, 90, 78); /* the bulletin board */
    const note = (x, y, w, h, col, pin) => { R(amb(col), x, y, w, h); line(x, y, w, h); for (let q = y + 6; q < y + h - 3; q += 4) R('rgba(30,41,59,.45)', x + 3, q, w - 6 - ((q * 7) % 9), 1); R(pin, x + w / 2 - 1, y + 1, 2, 2); };
    note(20, 50, 26, 32, '#f1f5f9', '#ef4444'); note(50, 48, 24, 30, '#fde68a', '#2563eb'); note(78, 52, 26, 22, '#f1f5f9', '#16a34a'); note(22, 88, 30, 30, '#e0f2fe', '#ef4444'); note(58, 82, 44, 38, '#f8fafc', '#f59e0b');
    R('#1f2937', 62, 90, 12, 14); R('#d6b48a', 65, 92, 6, 6); R('#1f2937', 64, 98, 8, 6); R('#b91c1c', 78, 90, 20, 3); /* a missing-person poster: the photo and the red band */
    const sg = pixelSign('PATROL HQ', night, true); g.drawImage(sg, Math.round(240 - sg.lw), 6, sg.lw * 2, sg.lh * 2); /* the name over the desk, in gold */
    { const cx = 240, cy = 52; g.fillStyle = amb('#8a6a1c'); g.beginPath(); g.moveTo(cx, cy - 18); g.lineTo(cx + 15, cy - 11); g.lineTo(cx + 15, cy + 3); g.quadraticCurveTo(cx + 13, cy + 16, cx, cy + 22); g.quadraticCurveTo(cx - 13, cy + 16, cx - 15, cy + 3); g.lineTo(cx - 15, cy - 11); g.closePath(); g.fill();
      g.fillStyle = amb('#d4a537'); g.beginPath(); g.moveTo(cx, cy - 15); g.lineTo(cx + 12, cy - 9); g.lineTo(cx + 12, cy + 2); g.quadraticCurveTo(cx + 10, cy + 13, cx, cy + 18); g.quadraticCurveTo(cx - 10, cy + 13, cx - 12, cy + 2); g.lineTo(cx - 12, cy - 9); g.closePath(); g.fill(); R(amb('#1b2a4a'), cx - 5, cy - 3, 10, 10); R('#d4a537', cx - 1, cy - 1, 2, 6); R('#d4a537', cx - 3, cy + 1, 6, 2); R('rgba(255,248,220,.6)', cx - 9, cy - 8, 2, 10); } /* the department seal, lit upper left */
    for (const fx of [196, 284]) { R(amb('#6b7280'), fx, 30, 2, 70); R(amb(fx < 240 ? '#1e3a8a' : '#0f5132'), fx + 2, 32, 16, 11); R(amb('#f5b800'), fx + 2, 36, 16, 2); } /* the flags either side of the seal */
    R(amb('#1e293b'), 150, 96, 180, FL - 142); R(night ? 'rgba(125,211,252,.16)' : 'rgba(186,230,253,.22)', 153, 99, 174, FL - 148); for (const px of [150, 210, 268, 327]) R(amb('#94a3b8'), px, 96, 3, FL - 142); R(amb('#94a3b8'), 150, 96, 180, 3); R(amb('#0f172a'), 226, FL - 64, 28, 8); /* the glass over the counter, the slot */
    { const fd = pixelSign('FRONT DESK', night, false); R(amb('#6b7280'), 222, 76, 1, 6); R(amb('#6b7280'), 257, 76, 1, 6); g.drawImage(fd, Math.round(240 - fd.lw / 2), 82); } /* the desk's sign hangs over the glass, above everyone's heads (owner: the officer stood in front of it on the counter) */
    R('#0b1220', 168, 132, 26, 16); R(night ? '#7dd3fc' : '#bae6fd', 171, 135, 20, 10); glows.push([181, 140, 40, '125,211,252', .45]); R(amb('#334155'), 280, 136, 14, 12); R(amb('#16a34a'), 286, 138, 2, 2); R(amb('#f8fafc'), 300, 138, 18, 10); R(amb('#e2e8f0'), 302, 136, 18, 2); /* the desk officer's screen, a radio, a stack of forms */
    R(amb('#3b4a66'), 144, FL - 46, 192, 46); R(amb('#4b5d80'), 140, FL - 50, 200, 6); line(144, FL - 46, 192, 46); R('rgba(255,240,220,.12)', 140, FL - 50, 200, 1); /* the counter */
    R(amb('#3a2a1e'), 10, FL - 26, 104, 8); R(amb('#2a1e15'), 16, FL - 18, 6, 18); R(amb('#2a1e15'), 102, FL - 18, 6, 18); R(amb('#3a2a1e'), 10, FL - 44, 104, 5); /* the bench under the board */
    R(amb('#cbd5e1'), 344, FL - 52, 16, 22); R(amb('#94a3b8'), 348, FL - 30, 8, 30); R('#7dd3fc', 348, FL - 50, 8, 3); /* the fountain */
    for (const x of [120, 360]) { R('#475569', x - 30, 0, 60, 4); R(on ? '#fef9c3' : '#f1f5f9', x - 26, 4, 52, 3); glows.push([x, 10, 150, '235,245,255', .28]); } L.x = 120; L.y = 8; L.col = '235,245,255'; L.a = .3;
  };
  // ---------------------------------------------------------------- composing the place
  const k = o.kind, cues = new Set(o.cues || []);
  if (k === 'range' || k === 'briefing') return null; // the range and the briefing room keep their own hand-made sets (storycine.js)
  if (o.inside) { // an interior: a wall in the building's own colours, a window onto the street at this hour and weather
    const diner = /diner|cafe|pizza|bakery/.test(o.lot || '') || k === 'diner', station = !diner && (/^(hq|substation|dispatch|records)$/.test(o.lot || '') || /\b(HQ|Police|Precinct|Station|PMPD)\b/i.test(o.name || '')), wc = diner ? '#c95f3a' : station ? '#6b7fa8' : bc;
    R(shade(wc, .55), 0, 0, W, FL); for (let k2 = 0; k2 < W; k2 += 32) R('rgba(0,0,0,.06)', k2, 0, 1, FL); R(shade(wc, .42), 0, FL - 70, W, 70); R(shade(wc, .3), 0, FL - 72, W, 3);
    const wx = diner ? 252 : station ? 368 : 300, ww = diner ? 190 : station ? 100 : 140, wy = 30, wh = 96; // the window: the real sky, the alley or the street, smoke if there is smoke
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.translate(0, 0); const sg = g.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, wet ? mix(S[0], '#4a5260', .55) : S[0]); sg.addColorStop(1, wet ? mix(S[1], '#8a929c', .6) : S[1]); g.fillStyle = sg; g.fillRect(wx, wy, ww, wh);
    for (let x = wx - 4; x < wx + ww;) { const w = 14 + r() * 22, h = 20 + r() * 50; R(amb('#3a4458'), x, wy + wh - h, w, h); if (on) for (let q = 0; q < 4; q++) if (r() < .5) R('rgba(253,230,138,.85)', x + 2 + r() * (w - 4), wy + wh - h + 4 + r() * (h - 8), 2, 2); x += w + 2; }
    if (cues.has('smoke')) { R(amb('#1f4d3a'), wx + 12, wy + wh - 18, 30, 18); R('#1a1a1a', wx + 14, wy + wh - 20, 26, 3); for (let i = 0; i < 9; i++) { const yy = wy + wh - 20 - i * 10, xx = wx + 27 + i * 3 + Math.sin(i) * 4; g.fillStyle = 'rgba(52,54,62,' + (.7 - i * .06) + ')'; g.beginPath(); g.arc(xx, yy, 6 + i * 1.6, 0, 7); g.fill(); } } /* the burned dumpster out back, still smoking */
    if (wet) { g.strokeStyle = 'rgba(200,215,235,.35)'; g.lineWidth = 1; for (let i = 0; i < 40; i++) { const x = wx + r() * ww, y = wy + r() * wh; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 8); g.stroke(); } }
    if (fog) { g.fillStyle = 'rgba(196,204,214,.55)'; g.fillRect(wx, wy, ww, wh); } g.restore();
    R('#e5e7eb', wx - 4, wy - 4, ww + 8, 4); R('#e5e7eb', wx - 4, wy + wh, ww + 8, 6); R('#e5e7eb', wx + ww / 2 - 2, wy, 4, wh); R('#cbd2dc', wx - 4, wy, 4, wh); R('#cbd2dc', wx + ww, wy, 4, wh); /* the frame */
    if (!on && !wet) glows.push([wx + ww / 2, wy + wh / 2, 160, S[3], .35]); /* daylight through the window */
    if (diner) { R('#f1f5f9', 0, FL - 66, W, 3); R('#b91c1c', 0, FL - 63, W, 3); /* chrome and red trim */ R('#e2e8f0', 20, FL - 40, 220, 8); R('#94a3b8', 20, FL - 32, 220, 32); for (let q = 0; q < 6; q++) { R('#b91c1c', 30 + q * 36, FL - 12, 16, 6); R('#64748b', 36 + q * 36, FL - 6, 4, 6); } /* the counter and its stools */
      R('#1f2937', 128, 64, 108, 50); R('#3a2a1e', 126, 62, 112, 2); for (let q = 0; q < 5; q++) { R('#f8fafc', 134, 70 + q * 8, 44 + (q * 23) % 40, 2); R('#fde68a', 214, 70 + q * 8, 14, 2); } plate(o.sign || 'DINER', 182, 44, 1.4); /* the menu board: dishes and prices, the place's own sign over it (kept to the middle, where a phone sees it) */ /* the menu board */
      R('#d1d5db', 60, FL - 56, 26, 14); R('#f59e0b', 64, FL - 52, 18, 8); /* the pie case */ R('#111827', 150, FL - 54, 8, 12); R('#7c2d12', 151, FL - 50, 6, 7); /* the coffee pot */
      R('#374151', 239, 0, 2, 22); R(on ? '#fde68a' : '#e5e7eb', 230, 22, 20, 7); glows.push([240, 28, 140, '255,214,150', on ? .5 : .25]); L.x = 240; L.y = 28; }
    else if (station) lobby();
    else { R(amb('#3a2a1e'), 60, FL - 46, 160, 10); R(amb('#2a1e15'), 66, FL - 36, 8, 36); R(amb('#2a1e15'), 206, FL - 36, 8, 36); R('#475569', 120, 0, 2, 26); R(on ? '#fde68a' : '#e5e7eb', 112, 26, 18, 6); glows.push([121, 30, 130, '255,214,150', on ? .45 : .2]); L.x = 121; L.y = 30; plate(o.sign || '', 120, 60, 1.4); }
    R(diner ? '#e5e7eb' : shade(wc, .35), 0, FL, W, H - FL); if (diner) for (let y = FL; y < H; y += 10) for (let x = (y / 10) % 2 ? 10 : 0; x < W; x += 20) R('#1f2937', x, y, 10, 10); /* the checkered floor */
  } else if (k === 'light' || k === 'car') { return null; } // the Light and the car keep their own hand-made sets
  else {
    sky(); const hz = FL - 26; skyline(k === 'park' || k === 'yard' ? FL - 20 : hz);
    const bigs = { street: 'house', apt: 'apt', shop: 'shop', plaza: 'civic', court: 'civic', office: 'civic', yard: 'ind', garage: 'ind', motel: 'apt', school: 'civic', firehouse: 'ind', stop: 'road', park: 'park', marina: 'ind', records: 'civic', dispatch: 'civic', jail: 'civic' };
    const arch = o.lot === 'garage' ? 'deck' : o.lot === 'parking' ? 'lotp' : bigs[k] || 'civic', diner = /diner/.test(o.lot || ''), sign = o.sign || ''; /* a parking garage and a parking lot are themselves, not a warehouse wall */
    if (arch === 'house') { house(-90, 130, 96, rgbHex(mix(bc, '#d4dbe6', .5)), '#4b5563', false); house(370, 140, 100, rgbHex(mix(bc, '#e8d8b8', .5)), '#7a5a3a', false); house(130, 220, 112, bc, roof, true); }
    else if (arch === 'apt') { apt(-40, 150, 150, rgbHex(mix(bc, '#94a3b8', .4)), false); apt(360, 160, 140, rgbHex(mix(bc, '#a8a29e', .4)), false); apt(110, 260, 176, bc, true); }
    else if (arch === 'shop') { shopfront(-70, 150, 120, rgbHex(mix(bc, '#9ca3af', .4)), '#1f7a5a', '', false); shopfront(350, 170, 130, rgbHex(mix(bc, '#a8a29e', .4)), '#d98a1c', '', false); shopfront(90, 260, diner ? 110 : 140, bc, aw, diner && sign === 'DINER' ? 'DINER' : sign || o.name, true, diner);
      if (/gas/.test(o.lot || '')) { R(amb('#e5e7eb'), 40, 74, 400, 12); R(amb('#b91c1c'), 40, 84, 400, 4); for (const px of [90, 370]) { R(amb('#cbd5e1'), px, 86, 8, FL - 86); R(amb('#1f2937'), px - 14, FL - 46, 26, 40); R('#22c55e', px - 10, FL - 40, 18, 6); } if (on) glows.push([240, 90, 200, '240,246,255', .4]); } }
    else if (arch === 'civic') { civic(110, 260, 160, B.color || (k === 'office' ? '#3d4f7a' : '#b8b2a7'), sign || (k === 'office' ? 'POLICE' : o.name)); }
    else if (arch === 'ind') { industrial(40, 400, 120, B.color || '#6b7280'); }
    else if (arch === 'deck') { // a parking structure: concrete decks open to the air, cars nosed in on every level, the ceiling tubes lit after dark, the gate at street level
      const cc = B.color || '#9aa1a8', x0 = 14, x1 = 466; R(wall(shade(cc, .78)), x0, 58, x1 - x0, FL - 58); /* the back wall, deep in the shade */
      for (const [y0, h] of [[66, 30], [106, 30], [146, 30]]) { R(amb('#1c222c'), x0 + 6, y0, x1 - x0 - 12, h); /* the open level, dark inside */
        for (let x = x0 + 24; x < x1 - 40; x += 58) { if (r() < .28) continue; const col = CARC[Math.floor(r() * CARC.length)]; R(amb(col), x, y0 + h - 13, 40, 9); R(amb(shade(col, .8)), x + 8, y0 + h - 19, 22, 7); R(night ? '#1a2333' : '#7f9ab4', x + 10, y0 + h - 18, 8, 5); R(night ? '#1a2333' : '#7f9ab4', x + 20, y0 + h - 18, 8, 5); if (on && r() < .3) { R('#fecaca', x + 37, y0 + h - 11, 3, 3); } } /* the cars on this level, roofs and windows over the parapet */
        for (let x = x0 + 40; x < x1 - 20; x += 96) { R(on ? '#f8fafc' : '#cbd5e1', x, y0 + 1, 14, 2); if (on) glows.push([x + 7, y0 + 5, 14, '226,240,255', .35]); } /* the tubes under the deck above */ }
      for (const y of [58, 96, 136, 176]) { R(wall(cc), x0, y, x1 - x0, 10); R('rgba(255,240,220,.16)', x0, y, x1 - x0, 1); R('rgba(12,16,28,.25)', x0, y + 9, x1 - x0, 1); line(x0, y, x1 - x0, 10); } /* the slab edges and parapets, lit on top */
      for (let x = x0; x < x1; x += 112) { R(wall(shade(cc, .9)), x, 58, 8, FL - 58); R('rgba(255,240,220,.12)', x, 58, 1, FL - 58); } /* the columns */
      R(amb('#141922'), 196, 186, 88, FL - 186); R(amb('#facc15'), 208, 196, 64, 3); for (let x = 208; x < 272; x += 12) R(amb('#1f2937'), x, 196, 6, 3); R(amb('#374151'), 204, 192, 4, FL - 192); /* the way in: a dark mouth, the striped gate arm */
      R(amb('#475569'), 292, 192, 14, FL - 192); R(on ? '#93c5fd' : '#cbd5e1', 295, 196, 8, 5); if (on) glows.push([299, 198, 14, '147,197,253', .5]); /* the ticket machine */
      plate(sign || 'PARK', 240, 36, 1.4); R(amb('#6b7280'), 238, 50, 4, 8); /* the sign on the roof, up out of everyone's way */ L.x = 90; L.y = 30; }
    else if (arch === 'lotp') { // a parking lot: stall lines, a row of parked cars at the back, a tall pole light, the pay station
      for (let x = -10; x < W; x += 66) { if (r() < .25) continue; const col = CARC[Math.floor(r() * CARC.length)], y = FL - 6; R(amb(col), x, y - 20, 56, 15); R(amb(shade(col, .82)), x + 12, y - 31, 30, 12); R(night ? '#1a2333' : '#9ab7d3', x + 15, y - 29, 11, 8); R(night ? '#1a2333' : '#9ab7d3', x + 28, y - 29, 11, 8); R('#111827', x + 6, y - 7, 11, 8); R('#111827', x + 39, y - 7, 11, 8); R('rgba(255,240,220,.18)', x, y - 20, 56, 1); line(x, y - 20, 56, 15); }
      R('#2b3240', 330, 40, 4, FL - 40); R('#2b3240', 314, 38, 36, 4); for (const x of [314, 340]) { R(on ? '#fff7d6' : '#cbd2dc', x, 42, 10, 3); if (on) glows.push([x + 5, 48, 40, '255,240,200', .55]); } /* the pole light */
      R(amb('#334155'), 120, FL - 34, 12, 34); R(amb('#facc15'), 122, FL - 30, 8, 4); R(on ? '#86efac' : '#cbd5e1', 123, FL - 24, 6, 3); /* the pay station */ plate(sign || 'PARKING', 126, FL - 58, 1); }
    else if (arch === 'park') { for (let i = 0; i < 5; i++) tree(20 + i * 100 + r() * 30, o.palm && i % 2 === 0); R(amb('#3a2a1e'), 300, FL - 18, 74, 5); R(amb('#3a2a1e'), 304, FL - 13, 4, 13); R(amb('#3a2a1e'), 366, FL - 13, 4, 13); R(amb('#3a2a1e'), 300, FL - 30, 74, 4); /* the bench */ }
    else if (arch === 'road') { shopfront(-30, 190, 130, rgbHex(mix(bc, '#9ca3af', .3)), aw, '', false); shopfront(300, 200, 110, rgbHex(mix(bc, '#a8a29e', .5)), '#d22d3d', o.name && o.name.length < 15 ? '' : '', false); }
    ground(arch === 'road' || arch === 'shop' || arch === 'house' || arch === 'apt');
    if (arch === 'lotp') { g.fillStyle = night ? 'rgba(22,26,34,.82)' : 'rgba(58,63,72,.82)'; g.fillRect(0, FL + 2, W, H - FL - 2); } /* asphalt, not sidewalk */
    if (arch === 'lotp') for (let x = 20; x < W; x += 46) { g.fillStyle = 'rgba(241,245,249,.5)'; g.beginPath(); g.moveTo(x, FL + 4); g.lineTo(x + 2, FL + 4); g.lineTo(x - 18, H); g.lineTo(x - 20, H); g.closePath(); g.fill(); } /* the stall lines on the asphalt */
    if (arch === 'road') { // the roadside: what is really stopped there (a crash, or your stop: their car and your cruiser)
      const sideCar = (x, col, face, crumple, police) => { const y = FL - 6; R(amb(col), x, y - 22, 120, 18); R(amb(col), x + (face > 0 ? 22 : 30), y - 36, 66, 15); R(night ? '#1a2333' : '#9ab7d3', x + (face > 0 ? 28 : 36), y - 33, 26, 10); R(night ? '#1a2333' : '#9ab7d3', x + (face > 0 ? 58 : 66), y - 33, 22, 10); line(x, y - 22, 120, 18);
        R('#111827', x + 14, y - 8, 20, 12); R('#111827', x + 86, y - 8, 20, 12); R('#6b7280', x + 20, y - 4, 8, 4); R('#6b7280', x + 92, y - 4, 8, 4); R('rgba(255,240,220,.18)', x, y - 22, 120, 2);
        const fx = face > 0 ? x + 116 : x - 2; R(on ? '#fff1c2' : '#f8fafc', fx, y - 18, 6, 5); if (on) glows.push([fx + 3, y - 15, 30, '255,241,194', .5]); R('#ef4444', face > 0 ? x - 2 : x + 116, y - 18, 6, 5);
        if (police) { R('#f2f2f2', x + 30, y - 18, 60, 8); R('#ef4444', x + 44, y - 40, 14, 4); R('#3b82f6', x + 60, y - 40, 14, 4); glows.push([x + 59, y - 38, 60, '120,160,255', .35]); }
        if (crumple) { g.fillStyle = 'rgba(12,16,28,.8)'; g.beginPath(); const cx = face > 0 ? x + 110 : x + 10; g.moveTo(cx - 8, y - 22); g.lineTo(cx, y - 30); g.lineTo(cx + 8, y - 21); g.lineTo(cx + 2, y - 10); g.closePath(); g.fill(); R(amb(col), cx - 6, y - 30, 12, 4); R('#fbbf24', face > 0 ? x - 2 : x + 116, y - 12, 5, 4); glows.push([face > 0 ? x : x + 118, y - 10, 22, '251,191,36', .6]); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(230,236,244,' + (.45 - i * .06) + ')'; g.beginPath(); g.arc(cx + i * 2, y - 34 - i * 9, 5 + i * 2.2, 0, 7); g.fill(); } } };
      if (cues.has('crash')) { sideCar(98, o.carA || '#7a2e2e', 1, true); sideCar(232, o.carB || '#3a4f7a', -1, true); for (let i = 0; i < 14; i++) R('rgba(219,234,254,.8)', 200 + r() * 70, FL + 2 + r() * 8, 1, 1); }
      else if (cues.has('stop')) { sideCar(250, o.carA || '#4b5563', 1, false); sideCar(60, '#14171c', 1, false, true); } }
    if (o.props && o.props.lamp !== false && arch !== 'park') lamp(arch === 'house' ? 400 : 60); else if (arch === 'park') lamp(250);
    if (o.props && (o.props.tree || o.props.palm) && arch !== 'park' && arch !== 'house') tree(arch === 'apt' ? 450 : 20, !!o.props.palm); if (arch === 'house' && o.props && (o.props.palm || o.props.tree)) tree(20, !!o.props.palm);
    if (cues.has('smoke')) { for (let i = 0; i < 12; i++) { const yy = FL - 110 - i * 12, xx = 300 + i * 4 + Math.sin(i * 1.3) * 6; g.fillStyle = 'rgba(64,66,74,' + (.6 - i * .04) + ')'; g.beginPath(); g.arc(xx, yy, 10 + i * 2.6, 0, 7); g.fill(); } if (on) glows.push([300, FL - 100, 50, '249,115,22', .35]); } /* smoke behind the building */
    if (o.props && o.props.hydrant) { R('#b91c1c', 438, FL + 2, 10, 16); R('#991b1b', 436, FL, 14, 4); }
  }
  // ---- light: the world in this band, the practicals glowing, the key from the upper left
  const [lc, lg] = C(W, H), gstamp = (x, y, rr, col, a) => { if (!(rr > 1)) return; lg.globalAlpha = Math.min(1, a); lg.imageSmoothingEnabled = true; lg.drawImage(stampOf(col), x - rr, y - rr, rr * 2, rr * 2); lg.globalAlpha = 1; }; /* one soft stamp per colour, laid down scaled (was a new gradient per glow) */
  gstamp(L.x, L.y, L.r, L.col, L.a); glows.forEach(([x, y, rr, col, a]) => gstamp(x, y, rr, col, a));
  if (!o.inside) { g.fillStyle = night ? 'rgba(2,4,10,.28)' : band === 'dusk' ? 'rgba(30,10,40,.16)' : wet ? 'rgba(10,16,28,.12)' : 'rgba(0,0,0,0)'; g.fillRect(0, 0, W, H); } else if (night) { g.fillStyle = 'rgba(2,4,10,.18)'; g.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = 'lighter'; g.drawImage(lc, 0, 0); g.globalCompositeOperation = 'source-over';
  if (wet && !o.inside) { g.save(); g.globalAlpha = .22; g.translate(0, FL * 2 + 2); g.scale(1, -1); g.drawImage(c, 0, FL - 60, W, 60, 0, FL - 60, W, 60); g.restore(); g.fillStyle = 'rgba(20,30,46,.3)'; g.fillRect(0, FL, W, H - FL); } /* the street's lights, reflected in the wet pavement */
  if (fog && !o.inside) { const fg = g.createLinearGradient(0, 0, 0, H); fg.addColorStop(0, 'rgba(196,204,214,.35)'); fg.addColorStop(.75, 'rgba(196,204,214,.2)'); fg.addColorStop(1, 'rgba(196,204,214,.05)'); g.fillStyle = fg; g.fillRect(0, 0, W, H); }
  if (band === 'golden' || band === 'dawn') { g.fillStyle = 'rgba(255,170,90,.08)'; g.fillRect(0, 0, W, H); }
  // the close-up background: the same place, pushed in, dimmed and softened
  const [bc2, bg] = C(W, H); try { bg.filter = 'blur(3px)'; } catch (e) {} bg.drawImage(c, L.x * .4, L.y * .2, W * .6, H * .6, 0, 0, W, H); bg.filter = 'none'; bg.fillStyle = 'rgba(4,6,12,.4)'; bg.fillRect(0, 0, W, H);
  // what is above the frame, for a phone held upright (the stage reaches higher there): the ceiling and its lights inside,
  // the rest of the sky outside, so the top of the screen is the same place, not an empty band
  const [uc, ug] = C(W, 120); if (o.inside) { const wc = /diner|cafe|pizza|bakery/.test(o.lot || '') ? '#c95f3a' : /^(hq|substation|dispatch|records)$/.test(o.lot || '') || /\b(HQ|Police|Precinct|Station|PMPD)\b/i.test(o.name || '') ? '#6b7fa8' : bc; ug.fillStyle = shade(wc, .34); ug.fillRect(0, 0, W, 120); for (let x = 0; x < W; x += 40) { ug.fillStyle = 'rgba(0,0,0,.12)'; ug.fillRect(x, 0, 2, 120); } ug.fillStyle = shade(wc, .5); ug.fillRect(0, 112, W, 8);
    [120, 240, 360].forEach((x) => { ug.fillStyle = '#374151'; ug.fillRect(x - 1, 0, 2, 86); ug.fillStyle = on ? '#fde68a' : '#e5e7eb'; ug.fillRect(x - 10, 86, 20, 8); const gr = ug.createRadialGradient(x, 92, 1, x, 92, 60); gr.addColorStop(0, 'rgba(255,214,150,' + (on ? .45 : .2) + ')'); gr.addColorStop(1, 'rgba(255,214,150,0)'); ug.fillStyle = gr; ug.fillRect(x - 60, 32, 120, 88); });
    if (/diner/.test(o.lot || '')) { neon(ug, neonName(o) || 'OPEN ALL NIGHT', 240, 36, 2, on ? '#ff7ab6' : '#9f3d6a', on); if (on) { const gr = ug.createRadialGradient(240, 46, 2, 240, 46, 110); gr.addColorStop(0, 'rgba(255,95,162,.3)'); gr.addColorStop(1, 'rgba(255,95,162,0)'); ug.fillStyle = gr; ug.fillRect(130, 0, 220, 100); } } } /* the neon in the front window, from inside */
  else { rowUp(c, ug); const gr = ug.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, 'rgba(4,6,12,' + (fog ? .12 : .3) + ')'); gr.addColorStop(1, 'rgba(4,6,12,0)'); ug.fillStyle = gr; ug.fillRect(0, 0, W, 120); if (night && !wet && !fog) for (let i = 0; i < 40; i++) { ug.fillStyle = 'rgba(255,255,255,' + (.15 + r() * .5) + ')'; ug.fillRect(r() * W, r() * 118, 1, 1); } } /* the rest of the sky: the frame's own top row (row 7: the stage is drawn 6% larger) carried up and deepened, so the band meets the set with no step in the light, the rain or the fog */
  return { c, bg: bc2, light: lc, L, fl: FL, kind: k, band, wet, up: uc };
}
const STAMP = new Map(); function stampOf(col) { let c = STAMP.get(col); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); STAMP.set(col, c); return c; }
function rgbHex(s) { if (s[0] === '#') return s; const m = s.match(/\d+/g); return m ? toHex(m.slice(0, 3).map(Number)) : '#888888'; }

// above a hand-made set (storycine.js: the range, the jail, an office...) on a phone held upright: its top carried up into
// a ceiling with its tubes indoors, or the rest of its sky outdoors; painted once per set, never an empty band
const UPS = new WeakMap(), INSET = /^(office|records|dispatch|court|jail|range|briefing|apt|school|home|firehouse|garage)$/;
export function upOf(sv, kind) { if (UPS.has(sv)) return UPS.get(sv); const [c, g] = C(W, 120); rowUp(sv.c, g); /* row 7: the stage is drawn 6% larger, so that is the frame's top edge, and the band meets it without a step */ const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (INSET.test(kind)) { R('rgba(6,9,16,.55)', 0, 0, W, 120); for (let x = 0; x < W; x += 48) R('rgba(0,0,0,.25)', x, 0, 2, 104); for (let y = 0; y < 104; y += 34) R('rgba(0,0,0,.25)', 0, y, W, 2); R('rgba(255,255,255,.06)', 0, 104, W, 2); R('rgba(0,0,0,.35)', 0, 106, W, 14); /* ceiling tiles, the wall's top edge */
    [96, 240, 384].forEach((x) => { R('#475569', x - 30, 60, 60, 6); R('#f1f5f9', x - 27, 66, 54, 3); g.globalAlpha = .22; g.drawImage(stampOf('235,245,255'), x - 70, 0, 140, 140); g.globalAlpha = 1; }); R('#1f2937', 30, 20, 26, 14); for (let q = 0; q < 4; q++) R('#374151', 32, 22 + q * 3, 22, 1); /* the tubes and a vent */ }
  else { const gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, 'rgba(4,6,12,.55)'); gr.addColorStop(1, 'rgba(4,6,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 120); }
  UPS.set(sv, c); return c; }
