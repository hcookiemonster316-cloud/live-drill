// The scene director (scene recs 482, 483, 2026-12-27). One shared director stages every scripted scene the same way:
// it reads a scene written as data (one row per beat: speaker, line, mood, gesture, camera, light, cue, transition,
// mark), checks it against the cut-scene rules, and compiles it into the shot list the scene player (storycine.js
// run()) already plays. What it adds on top of the player is the film grammar the 500 scene recommendations ask for:
//   - a transition library (149): wipe on the cruiser, radio static, a page turn, the Ledger spinning in, a map pin,
//     a door, an iris for 1987, fades through the district's color, through white (memory) and to black;
//   - camera moves as one small table (51, 64, 66, 69, 95, 98): push, pull, punch, tilt, whip, drift, shake, dutch,
//     low and high angle, each on an ease curve, each with a still version for reduced motion (100, 466);
//   - light as one small table (151-195): key light on whoever speaks, blinds, golden and blue hour, dawn, noon,
//     sepia for 1987, a failing tube, the light bar's wash (softened for photosensitive players, 199, 465);
//   - camera rest positions per stage (97), letterbox by who is in control and by scale (43, 44);
//   - silence before and after the line that matters (258, 259), a reaction shot after a choice lands (31), more
//     than two people on a stage, placed on their marks (245, 248);
//   - the player's controls inside a scene (331, 459, 473): speed 1x / 1.5x / 2x, remembered; the scene's log,
//     which pauses the scene while it's open; a hidden tab pauses the scene at its line.
// Made from scratch: every transition is drawn here in code (the cruiser, the door, the paper and its masthead in the
// city's own pixel letters), cached on first use, at the stage's 480x270.
// Loop: the city remembers / take a call: every scripted scene in the loop. Reads the scene player's kit (sets, cast,
// shots), the score's cue clock and the settings (motion, flashing); feeds the scene player, the cutscene log (the
// case file's album, with a one-line summary when a scene was skipped) and the pacing director (one scene at a time).
// Cheap: nothing per frame unless a scene is up; every overlay is painted once and stamped.
import { GLYPHS } from './pixelsign.js';

export const W = 480, H = 270;
// ---------- easing (98): nothing starts or stops dead except on purpose ----------
export const EASE = {
  linear: (k) => k,
  in: (k) => k * k * k,
  out: (k) => 1 - Math.pow(1 - k, 3),
  inOut: (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  back: (k) => { const c = 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
  snap: (k) => (k < .15 ? k / .15 : 1) // an impact: arrives at once, then holds (69)
};
const cl = (k) => Math.max(0, Math.min(1, k));

// ---------- who is in control, and how big the moment is (43, 44) ----------
// bars slide in for scripted scenes and stay out of player-driven calls; a side case is thinner than the story, and the
// finale's verdict is the widest. Classes match storycine's run() (w1 thin, w2 the default, w3 full) plus w0 and w4.
export const LB = { call: 'w0', beat: 'w1', side: 'w2', story: 'w3', finale: 'w4' };
export const lbClass = (scale) => LB[scale] || null;

// ---------- camera rest positions per stage (97) ----------
// three named spots per kind of set: [zoom, focus x, focus y] (focus as a share of the frame); scenes say 'rest:two'
// and reuse a good angle instead of inventing one. The kinds are storycine's (kindOf) plus the car and home.
const R3 = (w, t, c) => ({ wide: w, two: t, close: c });
export const REST = {
  office: R3([1.04, .5, .52], [1.16, .52, .58], [1.34, .6, .5]), records: R3([1.02, .5, .5], [1.14, .46, .58], [1.3, .4, .52]),
  dispatch: R3([1.04, .5, .5], [1.15, .5, .56], [1.32, .58, .5]), shop: R3([1.04, .5, .54], [1.16, .5, .6], [1.32, .62, .52]),
  street: R3([1.02, .5, .5], [1.14, .5, .6], [1.3, .62, .54]), plaza: R3([1.0, .5, .48], [1.12, .5, .6], [1.28, .6, .54]),
  marina: R3([1.0, .5, .5], [1.12, .48, .6], [1.28, .58, .54]), garage: R3([1.04, .5, .52], [1.15, .52, .6], [1.3, .6, .52]),
  motel: R3([1.04, .5, .52], [1.16, .5, .6], [1.32, .6, .52]), yard: R3([1.0, .5, .5], [1.12, .5, .6], [1.28, .6, .54]),
  court: R3([1.0, .5, .46], [1.12, .5, .56], [1.3, .5, .48]), jail: R3([1.04, .5, .52], [1.16, .5, .58], [1.32, .58, .5]),
  school: R3([1.02, .5, .52], [1.14, .5, .6], [1.3, .6, .52]), firehouse: R3([1.02, .5, .5], [1.14, .5, .58], [1.3, .6, .52]),
  light: R3([1.0, .5, .46], [1.12, .5, .56], [1.28, .58, .5]), home: R3([1.04, .5, .52], [1.16, .48, .58], [1.32, .42, .5]),
  car: R3([1.0, .5, .5], [1.08, .5, .54], [1.22, .36, .5])
};
// the places the list names that share a set with another kind (the diner and the bakery are shops, the station an office)
const KIND_ALIAS = { diner: 'shop', bakery: 'shop', bodega: 'shop', gym: 'garage', station: 'office', annex: 'records', harbor: 'marina', courthouse: 'court', porch: 'street', apartment: 'home', academy: 'office' };
export const restOf = (kind, spot) => { const k = REST[kind] || REST[KIND_ALIAS[kind]] || REST.plaza; return k[spot] || k.wide; };

// ---------- blocking marks (248): where people stand on a stage, by name ----------
// x on the 480-wide stage, a depth step (0 near, 1 middle, 2 back) and the scale that depth draws at
export const MARKS = { L: [140, 0], C: [240, 0], R: [330, 0], FL: [95, 0], FR: [395, 0], BL: [180, 2], BC: [250, 2], BR: [320, 2], ML: [120, 1], MR: [360, 1] };
const DEPTH_SC = [1.6, 1.35, 1.1], DEPTH_DY = [0, -14, -26];

// ---------- the vocabularies a row can use ----------
export const CAMS = ['wide', 'two', 'close', 'clean', 'ots', 'group', 'push', 'pull', 'punch', 'tiltdown', 'tiltup', 'whip', 'drift', 'shake', 'dutch', 'low', 'high', 'hold', 'rest:wide', 'rest:two', 'rest:close'];
export const MOVES = { push: 1, pull: 1, punch: 1, tiltdown: 1, tiltup: 1, whip: 1, drift: 1, shake: 1, dutch: 1, low: 1, high: 1 };
export const LIGHTS = ['flare', 'key', 'blinds', 'golden', 'blue', 'dawn', 'noon', 'sepia', 'flicker', 'bar', 'under', 'desat', 'cold', 'warm', 'vignette'];
export const GESTS = ['ask', 'point', 'open', 'hips', 'arms', 'wave', 'hands', 'argue', 'phone', 'rest'];
// mood picks the acting when a row names no gesture (249): the conversation state's mood, said with the body
export const MOOD_GEST = { tense: 'arms', angry: 'hips', hostile: 'hips', warm: 'open', glad: 'open', calm: 'rest', sad: 'rest', hurt: 'arms', scared: 'hands', pleading: 'hands', curious: 'ask', proud: 'open' };
// time budgets per kind of scene (347, 488): seconds, [target, ceiling]
export const TARGET = { arrival: [4, 8], beat: [12, 25], interview: [60, 90], debrief: [15, 25], story: [30, 60], signature: [20, 75], side: [15, 35], finale: [45, 120] };

// ---------- the scene data format (483, 398, 50, 248, 299) ----------
// { id, title, kind (a TARGET key), scale (an LB key), set (a kind of place), at (the place's name), mood (a cue),
//   turn (what this scene changes, 352), hook (the question it leaves, 369), cue: { start, end: 'resolve'|'open' },
//   lights (how many lights the set uses, 200), cast: { id: { mark, d } },
//   rows: [[speaker, line, { mood, gest, cam, light, cue, tr, mark, sil, react, d, hold }], ...] }
// speaker '' or 'narr' is narration, '@you' the cadet, '@think' the cadet's thought. A row is the same shape as every
// other line in the game ([speaker, text, options]), so a writer already knows it.
export function parse(sc) {
  const rows = (sc.rows || []).map((r, k) => { const o = (r && typeof r[2] === 'object' && r[2]) || {}; return { k, id: r[0] || '', line: String(r[1] || ''), o }; });
  const shots = rows.map((r) => (r.o.cam ? String(r.o.cam).replace(/^rest:/, '') : !r.id || r.id === 'narr' ? 'wide' : r.id === '@think' ? 'close' : 'single'));
  rows.forEach((r) => { if (r.o.react) shots.push('reaction'); if (r.o.insert) shots.push('insert'); });
  return { ...sc, rows, shots: [...new Set(shots)] };
}
const words = (l) => (String(l).match(/\S+/g) || []).length;
export const estimate = (sc) => parse(sc).rows.reduce((a, r) => a + (r.o.d || Math.max(2.4, Math.min(9.5, r.line.length / 38 + 2.6))) + (r.o.react ? 1.4 : 0) + (r.o.sil ? (r.o.sil === 'both' ? 2.1 : 1) : 0), 0);
// the rules a scene is checked against (50, 99, 148, 150, 200, 248, 299, 300, 352, 357, 369, 488): errors stop a scene from
// shipping, warnings are read by a person
export function lint(sc0) {
  const sc = parse(sc0), err = [], warn = [], E = (m) => err.push(m), Wn = (m) => warn.push(m);
  if (!sc.id) E('no id'); if (!sc.rows.length) E('no rows');
  if (!sc.turn) E('no turn: say what this scene changes (one turn per scene)');
  if (!sc.hook && !/\?\s*["\u201d]?$/.test((sc.rows[sc.rows.length - 1] || {}).line || '')) Wn('no hook: the scene ends without a question or a pull forward');
  if (!sc.cue || !sc.cue.start || !sc.cue.end) E('no cue sheet: a scene starts and ends a cue');
  if (sc.scale && !LB[sc.scale]) E('unknown letterbox scale ' + sc.scale);
  if (sc.kind && !TARGET[sc.kind]) E('unknown scene kind ' + sc.kind);
  if ((sc.lights || 1) > 2) E('more than two lights (' + sc.lights + '): one light, one line');
  for (const [id, c] of Object.entries(sc.cast || {})) if (c && c.mark && !MARKS[c.mark]) E(id + ' stands on an unknown mark ' + c.mark);
  sc.rows.forEach((r) => { const at = 'row ' + r.k + ' (' + (r.id || 'narr') + ')', o = r.o;
    const cams = Array.isArray(o.cam) ? o.cam : o.cam ? [o.cam] : [];
    if (cams.length > 1) E(at + ': more than one camera move on a line'); /* the movement budget (99) */
    cams.forEach((c) => { if (CAMS.indexOf(c) < 0) E(at + ': unknown camera ' + c); });
    if (o.tr && !TRANS[o.tr]) E(at + ': unknown transition ' + o.tr);
    if (o.light && LIGHTS.indexOf(o.light) < 0) E(at + ': unknown light ' + o.light);
    if (o.gest && GESTS.indexOf(o.gest) < 0) E(at + ': unknown gesture ' + o.gest);
    if (o.mark && !MARKS[o.mark]) E(at + ': unknown mark ' + o.mark);
    if (o.marks) for (const [who, mk] of Object.entries(o.marks)) if (!MARKS[mk]) E(at + ': ' + who + ' moves to an unknown mark ' + mk);
    if (o.on && o.on !== '@you' && !(sc.cast || {})[o.on] && !sc.rows.some((x) => x.id === o.on)) E(at + ': the camera is on ' + o.on + ', who is not in the scene');
    const cuts = (o.tr ? 1 : 0) + (o.react ? 1 : 0) + (o.insert ? 1 : 0) + (cams.some((c) => !MOVES[c] && c !== 'hold') ? 1 : 0);
    if (cuts > 2) E(at + ': cuts ' + cuts + ' times on one line (two at most)');
    if (o.choice && (o.tr || cams.some((c) => !MOVES[c]))) E(at + ': cuts while choice buttons are up');
    if (words(r.line) > 25 && !o.monologue) Wn(at + ': ' + words(r.line) + ' words in one box (short lines; a monologue says so)');
    if (/\b(lesson|remember this|that's the job)\b[:.]?/i.test(r.line) && r.id !== 'narr') Wn(at + ': reads like a lecture tail'); });
  // repetition is spaced out (owner's rule, 2026-12-27): the same transition, picture or light move never comes twice in a row
  sc.rows.forEach((r, k) => { const p = sc.rows[k - 1]; if (!p) return; if (r.o.tr && r.o.tr === p.o.tr) Wn('row ' + k + ': the same transition (' + r.o.tr + ') twice in a row'); if (r.o.pic && r.o.pic === p.o.pic) Wn('row ' + k + ': the same picture twice in a row'); if (r.o.cam && MOVES[r.o.cam] && r.o.cam === p.o.cam) Wn('row ' + k + ': the same camera move (' + r.o.cam + ') twice in a row'); });
  const motifs = sc.rows.filter((r) => r.o.cue && /^@/.test(r.o.cue)); for (let i = 1; i < motifs.length; i++) if (motifs[i].k === motifs[i - 1].k) E('two motifs on one line');
  const tg = TARGET[sc.kind || 'beat'], len = estimate(sc); if (tg && len > tg[1]) Wn('runs about ' + Math.round(len) + ' s, past the ' + tg[1] + ' s ceiling for a ' + (sc.kind || 'beat'));
  return { ok: !err.length, err, warn, len: Math.round(len), shots: sc.shots };
}

// ---------- accessibility gates (100, 466, 199, 465) ----------
let CFG = () => ({});
export const setCfg = (f) => { CFG = f; };
export const still = () => { const c = CFG() || {}; return c.motion === false || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches && c.motion !== true); };
export const soft = () => { const c = CFG() || {}; return c.flash === 'reduced' || c.flash === true || !!globalThis.__pcRF; };
// no flash faster than three a second, ever; slower and dimmer with reduced flashing (199)
export const flashHz = () => (soft() ? 0.8 : 2.5);

// ---------- painting helpers (cached) ----------
const MK = (w, h) => { const c = typeof document !== 'undefined' ? document.createElement('canvas') : null; if (!c) return [null, null]; c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const CACHE = new Map(); const once = (k, f) => { if (CACHE.has(k)) return CACHE.get(k); const v = f(); CACHE.set(k, v); return v; };
export const flush = () => CACHE.clear();
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
// letters from the city's own 5x7 alphabet (pixelsign.js), never a font
function letters(g, text, x, y, px, col) { g.fillStyle = col; [...String(text).toUpperCase()].forEach((ch, i) => { const s = GLYPHS[ch] || GLYPHS[' '] || ''; for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) if (s[r * 5 + q] === '#') g.fillRect(x + (i * 6 + q) * px, y + r * px, px, px); }); }
const INK = '#0c101c';
// the cruiser in profile, lit from the upper left, with the one-pixel ink line (118)
const cruiser = () => once('cruiser', () => { const [c, g] = MK(150, 52); if (!c) return null;
  R(g, INK, 4, 20, 142, 22); R(g, INK, 30, 7, 80, 16); R(g, '#e9edf3', 6, 22, 138, 9); R(g, '#141a28', 6, 31, 138, 9); R(g, '#c9d1dd', 32, 9, 76, 12);
  R(g, '#2b3a55', 36, 11, 30, 9); R(g, '#2b3a55', 70, 11, 34, 9); R(g, '#f5b800', 52, 26, 40, 3); R(g, '#c0392b', 58, 3, 12, 5); R(g, '#2f6fe0', 70, 3, 12, 5); R(g, INK, 56, 2, 28, 1);
  R(g, '#ffe9a8', 140, 24, 5, 4); R(g, '#a02020', 6, 24, 4, 4); for (const wx of [32, 116]) { g.fillStyle = INK; g.beginPath(); g.arc(wx, 42, 10, 0, 7); g.fill(); g.fillStyle = '#5a6478'; g.beginPath(); g.arc(wx, 42, 5, 0, 7); g.fill(); g.fillStyle = '#8d97ab'; g.fillRect(wx - 3, 39, 2, 2); }
  R(g, 'rgba(255,255,255,.35)', 8, 22, 70, 1); return c; });
// a door filling the frame: painted wood, a lit upper-left edge, a knob, a window with blinds (119)
const door = () => once('door', () => { const [c, g] = MK(W, H); if (!c) return null; R(g, '#3a2a1e', 0, 0, W, H); for (let x = 0; x < W; x += 24) R(g, x % 48 ? '#43301f' : '#3d2b1d', x, 0, 22, H);
  R(g, '#5a412c', 0, 0, W, 6); R(g, '#5a412c', 0, 0, 6, H); R(g, '#1c140e', W - 6, 0, 6, H); R(g, '#1c140e', 0, H - 6, W, 6);
  R(g, INK, 150, 34, 180, 92); R(g, '#9fb3c8', 154, 38, 172, 84); for (let y = 42; y < 120; y += 8) R(g, '#6f8297', 154, y, 172, 3); R(g, '#2a1d13', 60, 150, 360, 4);
  g.fillStyle = INK; g.beginPath(); g.arc(410, 150, 11, 0, 7); g.fill(); g.fillStyle = '#c9a227'; g.beginPath(); g.arc(410, 150, 8, 0, 7); g.fill(); R(g, '#f3d77a', 405, 145, 3, 3); return c; });
// radio static: four frames of grain at a quarter of the stage, scaled up (120)
const statics = () => once('static', () => [0, 1, 2, 3].map((n) => { const [c, g] = MK(W / 4, H / 4); if (!c) return null; let h = 2166136261 + n * 977; for (let y = 0; y < H / 4; y++) for (let x = 0; x < W / 4; x++) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const v = 60 + (h % 150); g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 8) + ')'; g.fillRect(x, y, 1, 1); } for (let y = (n * 7) % 17; y < H / 4; y += 17) { g.fillStyle = 'rgba(230,236,245,.35)'; g.fillRect(0, y, W / 4, 1); } return c; }));
// the Ledger's front page: masthead in pixel letters, columns, a photo box where the next scene shows through (122)
const paper = () => once('paper', () => { const [c, g] = MK(240, 150); if (!c) return null; R(g, INK, 0, 0, 240, 150); R(g, '#efe6cf', 1, 1, 238, 148); R(g, '#f7f0dc', 1, 1, 238, 2);
  letters(g, 'THE LEDGER', 61, 6, 2, '#1a1a1a'); R(g, '#1a1a1a', 8, 23, 224, 1); R(g, '#1a1a1a', 8, 26, 224, 1); letters(g, 'PORT MERIDIAN', 82, 29, 1, '#3a3a3a');
  R(g, '#2a2a2a', 10, 41, 220, 6); R(g, '#2a2a2a', 10, 50, 150, 4); R(g, '#111', 10, 60, 120, 78); g.clearRect(11, 61, 118, 76);
  for (let y = 60; y < 140; y += 5) { R(g, '#8a8476', 138, y, 92, 2); } c.photo = [11, 61, 118, 76]; return c; });
// the city map under a dropping pin (123)
const mapBg = () => once('map', () => { const [c, g] = MK(W, H); if (!c) return null; R(g, '#0b1630', 0, 0, W, H); g.fillStyle = '#13244a'; for (let x = 0; x < W; x += 40) g.fillRect(x, 0, 2, H); for (let y = 0; y < H; y += 34) g.fillRect(0, y, W, 2);
  g.fillStyle = '#1d3566'; g.fillRect(0, 120, W, 6); g.fillRect(212, 0, 6, H); g.fillStyle = '#0e2a44'; g.beginPath(); g.moveTo(0, 220); g.quadraticCurveTo(200, 190, W, 236); g.lineTo(W, H); g.lineTo(0, H); g.fill(); return c; });
const pin = () => once('pin', () => { const [c, g] = MK(24, 34); if (!c) return null; g.fillStyle = INK; g.beginPath(); g.arc(12, 11, 11, 0, 7); g.fill(); g.beginPath(); g.moveTo(3, 15); g.lineTo(12, 33); g.lineTo(21, 15); g.fill(); g.fillStyle = '#d63b3b'; g.beginPath(); g.arc(12, 11, 9, 0, 7); g.fill(); g.beginPath(); g.moveTo(5, 15); g.lineTo(12, 30); g.lineTo(19, 15); g.fill(); g.fillStyle = '#ffb3b3'; g.fillRect(7, 6, 3, 3); g.fillStyle = '#fff'; g.beginPath(); g.arc(12, 11, 3, 0, 7); g.fill(); return c; });
const vigStamp = () => once('vig', () => { const [c, g] = MK(W, H); if (!c) return null; const r = Math.hypot(W, H) / 2, gr = g.createRadialGradient(W / 2, H / 2, r * .35, W / 2, H / 2, r); gr.addColorStop(0, 'rgba(2,4,10,0)'); gr.addColorStop(1, 'rgba(2,4,10,.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); return c; });
const glowStamp = (col) => once('glow' + col, () => { const [c, g] = MK(200, 240); if (!c) return null; const gr = g.createRadialGradient(100, 96, 4, 100, 110, 110); gr.addColorStop(0, 'rgba(' + col + ',.16)'); gr.addColorStop(.55, 'rgba(' + col + ',.07)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 200, 240); return c; });
// one lens flare from a light pointing at the lens (193): the hot spot, a soft streak and three ghosts along the line
// through the frame's centre; painted once
const flareStamp = () => once('flare', () => { const [c, g] = MK(W, H); if (!c) return null; const sx = 392, sy = 118, ln = (k) => [sx + (W / 2 - sx) * k, sy + (H / 2 - sy) * k];
  const blob = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  blob(sx, sy, 90, '255,236,200', .55); blob(sx, sy, 22, '255,255,245', .9); const st = g.createLinearGradient(sx - 220, 0, sx + 90, 0); st.addColorStop(0, 'rgba(255,230,190,0)'); st.addColorStop(.7, 'rgba(255,230,190,.22)'); st.addColorStop(1, 'rgba(255,230,190,0)'); g.fillStyle = st; g.fillRect(sx - 220, sy - 2, 310, 4);
  [[1.3, 14, '160,200,255', .18], [1.75, 26, '255,200,150', .12], [2.3, 9, '200,255,220', .2]].forEach(([k, r, col, a]) => { const [x, y] = ln(k); blob(x, y, r, col, a); }); return c; });
// a person as an outline against the light (27, 185): the sprite filled with ink, a thin warm rim on the lit side
export const silOf = (s) => { if (!s) return null; if (s._sil) return s._sil; const [c, g] = MK(s.width, s.height); if (!c) return null; g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0c101c'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = .55; g.drawImage(s, 1, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,214,160,.55)'; g.fillRect(c.width - 2, 0, 2, c.height); return (s._sil = c); };
const blindsStamp = () => once('blinds', () => { const [c, g] = MK(W, H); if (!c) return null; g.save(); g.translate(W * .1, 0); g.transform(1, 0, -.35, 1, 0, 0); for (let y = 0; y < H + 40; y += 18) { g.fillStyle = 'rgba(255,226,170,.16)'; g.fillRect(-60, y, W + 200, 7); g.fillStyle = 'rgba(4,6,14,.28)'; g.fillRect(-60, y + 7, W + 200, 11); } g.restore(); return c; });

// ---------- the transition library (149) ----------
// draw(g, k, prev, o): called over the first d seconds of the new shot, after the new shot drew; k 0..1, prev the last
// frame of the shot before (a canvas). Each one has its reduced-motion form: a plain fade (100). sfx: a cinesound hit.
const fadeFrom = (g, prev, k) => { if (!prev) return; g.globalAlpha = 1 - k; g.drawImage(prev, 0, 0); g.globalAlpha = 1; };
const fill = (g, col, a) => { if (a <= 0) return; g.fillStyle = col; g.globalAlpha = Math.min(1, a); g.fillRect(0, 0, W, H); g.globalAlpha = 1; };
export const TRANS = {
  cut: { d: 0, draw: () => {} },
  dissolve: { d: .6, draw: (g, k, prev) => fadeFrom(g, prev, EASE.inOut(k)) },
  black: { d: 2.4, draw: (g, k) => fill(g, '#000', k < .75 ? 1 : 1 - (k - .75) / .25) }, // smash to black (107): two seconds of nothing, then the morning
  dip: { d: .6, draw: (g, k, prev) => { if (k < .5) { fadeFrom(g, prev, 0); fill(g, '#000', k * 2); } else fill(g, '#000', 2 - k * 2); } },
  white: { d: .9, draw: (g, k, prev) => { const pk = soft() ? .7 : 1; if (k < .5) { fadeFrom(g, prev, 0); fill(g, '#fbf7ee', k * 2 * pk); } else fill(g, '#fbf7ee', (2 - k * 2) * pk); } }, // memory only (125)
  color: { d: 1, draw: (g, k, prev, o) => { const col = (o && o.tint) || '#f5b800'; if (k < .5) { fadeFrom(g, prev, 0); fill(g, col, k * 1.6); } else fill(g, col, (1 - k) * 1.6); } }, // through the district's tint (124)
  iris: { d: 1.1, moves: 1, draw: (g, k, prev) => { const r0 = Math.hypot(W, H) / 2, r = Math.max(.5, r0 * (k < .5 ? 1 - EASE.inOut(k * 2) : EASE.inOut(k * 2 - 1))); if (k < .5 && prev) g.drawImage(prev, 0, 0); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.moveTo(W / 2 + r, H / 2); g.arc(W / 2, H / 2, r, 0, Math.PI * 2, true); g.fillStyle = '#0a0806'; g.fill('evenodd'); g.restore(); } }, // 1987 only (117)
  wipe: { d: 1, moves: 1, sfx: 'car', draw: (g, k, prev) => { const car = cruiser(), x = -170 + (W + 340) * EASE.inOut(k); if (prev) { g.save(); g.beginPath(); g.rect(x + 75, 0, W, H); g.clip(); g.drawImage(prev, 0, 0); g.restore(); } if (car) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 2, 224, 154, 5); g.drawImage(car, x, 176); } } }, // the cruiser wipes (118)
  door: { d: 1.2, moves: 1, sfx: 'door', draw: (g, k, prev) => { const d = door(); if (!d) return; if (k < .5) { if (prev) g.drawImage(prev, 0, 0); const w = W * EASE.in(k * 2); g.drawImage(d, W - w, 0, w, H); fill(g, '#000', k * .5); } else { const w = W * (1 - EASE.out((k - .5) * 2)); g.drawImage(d, 0, 0, Math.max(1, w), H); } } }, // a door swings shut and opens on the next room (119)
  static: { d: .55, sfx: 'static', draw: (g, k) => { const fr = statics(); if (!fr || !fr[0]) return; const n = soft() ? 0 : Math.floor(k * 14) % 4; g.globalAlpha = k < .7 ? .92 : .92 * (1 - (k - .7) / .3); g.drawImage(fr[n], 0, 0, W, H); g.globalAlpha = 1; } }, // half a second of radio static and the squelch tail (120)
  page: { d: .8, moves: 1, sfx: 'paper', draw: (g, k, prev) => { if (!prev) return; const e = EASE.inOut(k), w = Math.max(1, W * (1 - e)); g.drawImage(prev, 0, 0, W, H, 0, 0, w, H); const sh = g.createLinearGradient(w, 0, w + 30, 0); sh.addColorStop(0, 'rgba(0,0,0,.45)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(w, 0, 30, H); R(g, 'rgba(240,232,210,.9)', w - 2, 0, 2, H); } }, // the case file's next page (121)
  gazette: { d: 1.8, moves: 1, sfx: 'paper', draw: (g, k, prev, o) => { const p = paper(); if (!p) return; if (k < .62) { fill(g, '#0b0d12', .88); const u = EASE.out(k / .62), a = (1 - u) * Math.PI * 4, s = .08 + u * .92; g.save(); g.translate(W / 2, H / 2); g.rotate(a); g.scale(s * 1.4, s * 1.4); g.drawImage(p, -120, -75); g.restore(); }
    else { const u = EASE.inOut((k - .62) / .38), [px, py, pw, ph] = p.photo, s = 1.4 + u * (W / pw - 1.4), cx = (px + pw / 2 - 120) * s * (1 - u), cy = (py + ph / 2 - 75) * s * (1 - u); g.save(); g.globalAlpha = 1 - u; g.translate(W / 2 - cx, H / 2 - cy); g.scale(s, s); g.translate(-(px + pw / 2), -(py + ph / 2)); g.drawImage(p, 0, 0); g.restore(); g.globalAlpha = 1; } } }, // the photo becomes the scene (122)
  pin: { d: 1.5, moves: 1, sfx: 'pin', draw: (g, k) => { const m = mapBg(), p = pin(); if (!m || !p) return; if (k < .55) { g.drawImage(m, 0, 0); const u = k / .55, y = H / 2 - 33 - (1 - EASE.back(Math.min(1, u * 1.3))) * 140; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(W / 2, H / 2 + 1, 7 * Math.min(1, u * 1.3), 2.5, 0, 0, 7); g.fill(); g.drawImage(p, W / 2 - 12, y); }
    else { const u = EASE.in((k - .55) / .45), s = 1 + u * 14; g.save(); g.globalAlpha = 1 - u; g.translate(W / 2, H / 2 - 22); g.scale(s, s); g.translate(-W / 2, -(H / 2 - 22)); g.drawImage(m, 0, 0); g.drawImage(p, W / 2 - 12, H / 2 - 33); g.restore(); g.globalAlpha = 1; } } } // the camera dives into the pin (123)
};
// the reduced-motion form of a transition: a fade (or the color dip it already is)
export const trOf = (name) => { const t = TRANS[name]; if (!t) return null; return t.moves && still() ? TRANS.dissolve : t; };
export function drawTr(g, name, t, prev, o) { const tr = trOf(name); if (!tr || !tr.d || t >= tr.d) return false; tr.draw(g, cl(t / tr.d), prev, o); return true; }

// ---------- camera moves as one table (51, 53-69, 95, 98) ----------
// wraps a shot's draw: the move is a transform around the shot's focus, eased; reduced motion lands on the end frame
export function camWrap(draw, cam, d, focus) {
  if (!cam || !MOVES[cam]) return draw; const [fx, fy] = focus || [W / 2, H / 2];
  return (g, t) => { const k = cl(t / Math.max(.5, d || 3)), st = still(); let z = 1, dx = 0, dy = 0, rot = 0;
    if (cam === 'push') z = 1 + .12 * (st ? 1 : EASE.inOut(k)); // slow push on realization and on the quiet line (51, 95)
    else if (cam === 'pull') z = 1.14 - .14 * (st ? 1 : EASE.inOut(k)); // pull back to show reach (52, 87)
    else if (cam === 'punch') z = st ? 1 : 1 + .1 * (t < .14 ? 1 : Math.max(0, 1 - EASE.out((t - .14) / .5))); // a 10% punch held four frames (69)
    else if (cam === 'tiltdown') { z = 1.1; dy = (st ? -1 : -1 + 2 * EASE.inOut(k)) * 22; } // down to the clue (73)
    else if (cam === 'tiltup') { z = 1.1; dy = (st ? 1 : 1 - 2 * EASE.inOut(k)) * 22; } // up the building (72)
    else if (cam === 'whip') { if (!st && t < .22) dx = (1 - EASE.out(t / .22)) * 160; } // a whip between speakers (61, 62)
    else if (cam === 'drift') { z = 1.02; dx = st ? 0 : Math.sin(t * .4) * 2; } // a barely visible drift on long lines (66)
    else if (cam === 'shake') { z = 1.03; if (!st) { dx = Math.sin(t * 23) * 2.4 + Math.sin(t * 9.1) * 1.2; dy = Math.cos(t * 19) * 1.6; } } // 2 to 3 pixels of chaos (64); stops cold after (65)
    else if (cam === 'dutch') { z = 1.12; rot = 6 * Math.PI / 180; } // the world off balance (14)
    else if (cam === 'low') { z = 1.1; dy = -14; } else if (cam === 'high') { z = 1.08; dy = 12; } // angles on authority and vulnerability (11, 12)
    g.save(); g.translate(fx + dx, fy + dy); if (rot) g.rotate(rot); g.scale(z, z); g.translate(-fx, -fy); draw(g, t); g.restore();
    if (cam === 'whip' && !st && t < .22) { g.globalAlpha = .35 * (1 - t / .22); g.fillStyle = '#0b0f1a'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } };
}

// ---------- light as one table (151-195) ----------
// overlays painted once and stamped; o.x is the speaker's x for the key light
export function lightDraw(g, light, t, o) { o = o || {};
  switch (light) {
    case 'flare': { const s = flareStamp(); if (s) { const a = soft() ? .55 : 1; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * Math.min(1, t / .5); g.drawImage(s, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } break; } // headlights into the lens, once (193)
    case 'key': { const s = glowStamp('255,226,170'); if (s) { g.globalCompositeOperation = 'lighter'; g.drawImage(s, (o.x || 330) - 100, 30); g.globalCompositeOperation = 'source-over'; } break; } // whoever speaks is lit a step brighter (151)
    case 'blinds': { const s = blindsStamp(); if (s) g.drawImage(s, 0, 0); break; } // noir slats (158)
    case 'golden': fill(g, 'rgb(255,170,80)', .14); break; case 'warm': fill(g, 'rgb(255,190,120)', .08); break; // good endings (160)
    case 'blue': fill(g, 'rgb(60,90,170)', .2); break; case 'cold': fill(g, 'rgb(120,150,200)', .1); break; // melancholy, institutions (161, 171)
    case 'dawn': fill(g, 'rgb(250,180,170)', .1); break; case 'noon': fill(g, 'rgb(255,255,250)', .1); break; // new starts, exposure (162, 163)
    case 'sepia': fill(g, 'rgb(150,105,50)', .32); fill(g, '#000', .06); break; // 1987 (170)
    case 'desat': fill(g, 'rgb(120,124,132)', .28); break; // the scene after a loss (168)
    case 'under': { const gr = g.createLinearGradient(0, H, 0, H * .45); gr.addColorStop(0, 'rgba(150,200,255,.22)'); gr.addColorStop(1, 'rgba(150,200,255,0)'); g.fillStyle = gr; g.fillRect(0, H * .45, W, H * .55); fill(g, '#000', .18); break; } // a phone screen from below, once (157)
    case 'flicker': { const on = Math.sin(t * 2.3) + Math.sin(t * 5.7) > (soft() ? 1.9 : 1.2); if (on) fill(g, '#000', soft() ? .12 : .3); break; } // a failing tube, slow and irregular, never above three a second (181, 199)
    case 'bar': { const hz = flashHz(), ph = Math.floor(t * hz * 2) % 2, a = soft() ? .07 : .13; const gr = g.createLinearGradient(ph ? 0 : W, 0, W / 2, 0); gr.addColorStop(0, ph ? 'rgba(255,40,40,' + a + ')' : 'rgba(40,90,255,' + a + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); break; } // the light bar's wash at safe rates (153, 199)
    case 'vignette': { const s = vigStamp(); if (s) { g.globalAlpha = .55 + .2 * Math.min(1, t / 3); g.drawImage(s, 0, 0); g.globalAlpha = 1; } break; } // breathes tighter on a tense hold (195)
  }
}

// ---------- compile a scene for the player (482) ----------
// kit: storycine's staging (set, cast, stage, wide, closeUp, acting, reactShot, thinkShot, fit, kindOf)
let PICS = null; export const setPics = (p) => { PICS = p; };
export function compile(sc0, kit, X) {
  const sc = parse(sc0), kind = sc.set || (kit.kindOf ? kit.kindOf(sc.at) : 'plaza'), car = kind === 'car' && kit.carSet, sv = car ? kit.carSet(!!sc.wet) : kit.set(kind, sc.at || sc.id, null, X && X.day ? X.day() : true);
  const ids = Object.keys(sc.cast || {}); sc.rows.forEach((r) => { if (r.id && r.id !== 'narr' && r.id !== '@think' && ids.indexOf(r.id) < 0) ids.push(r.id); });
  const others = ids.filter((id) => id !== '@you'), me = kit.cast('@you', 1), them = others[0] ? kit.cast(others[0], 7) : null, group = others.length >= 2;
  const actors = {}; ids.forEach((id) => { actors[id] = id === '@you' ? me : id === others[0] ? them : kit.cast(id, 7); });
  const markOf = (id, k) => { const r = sc.rows.slice(0, k + 1).reverse().find((x) => (x.id === id && x.o.mark) || (x.o.marks && x.o.marks[id])); if (r && r.o.marks && r.o.marks[id] && !(r.id === id && r.o.mark)) return MARKS[r.o.marks[id]]; return MARKS[(r && r.o.mark) || ((sc.cast || {})[id] || {}).mark || (id === '@you' ? 'L' : group ? ['C', 'R', 'BR', 'FR'][Math.max(0, others.indexOf(id))] : 'R')]; };
  // a group stage (245): everyone on their marks, the one speaking lit (151) and a little forward; back rows smaller
  // phones held upright crop the stage's sides (45, 469): the marks draw closer together so nobody stands off the edge
  let VIS = 0; const vis = () => { if (VIS) return VIS; try { const cv = document.querySelector('.brief.sc .bfCv'), r = cv && cv.getBoundingClientRect(); VIS = r && r.width ? Math.min(1, innerWidth / r.width) : 1; } catch (e) { VIS = 1; } return VIS; };
  if (typeof addEventListener !== 'undefined') addEventListener('resize', () => { VIS = 0; }, { passive: true });
  const mx = (x) => { const v = vis(); return v >= .98 ? x : 240 + (x - 240) * Math.max(.45, v * 1.05 - .12); };
  const groupShot = (r, k) => { const d = r.o.d || kit.fit(r.line), sp = r.id;
    return { d, cap: [!r.id || r.id === 'narr' ? '' : ((X && X.who && X.who(r.id)) || {}).name || '', r.line], _row: k,
      draw: (g, t) => { const cast = ids.map((id) => { const m1 = markOf(id, k), m0 = k > 0 ? markOf(id, k - 1) : m1, u = still() || m0 === m1 ? 1 : EASE.inOut(cl(t / 1.4)), m = [m0[0] + (m1[0] - m0[0]) * u, u < .5 ? m0[1] : m1[1]], a = actors[id]; /* a mark that changes on this line is walked to, eased (248) */ const [s] = id === sp && kit.acting ? kit.acting(a, r.line, t, .3, r.o.gest || MOOD_GEST[r.o.mood] || null) : [a && a.rest]; return [s, mx(m[0]), DEPTH_SC[m[1]], null, id === sp ? .6 : 0, 0, DEPTH_DY[m[1]]]; }).sort((a, b) => b[6] - a[6]);
        const rz = restOf(kind, 'wide'); kit.wide(g, sv, t / Math.max(1, d), rz[0] + .03, rz[0], cast, 0, true); if (sp && actors[sp]) lightDraw(g, 'key', t, { x: mx(markOf(sp, k)[0]) }); } }; };
  const lines = sc.rows.map((r) => [r.id === 'narr' ? '' : r.id, r.line]);
  const staged = group ? sc.rows.map((r, k) => (r.id === '@think' ? kit.thinkShot(sv, me, r.line) : groupShot(r, k))) : kit.stage(lines, sv, me, them, !them, null);
  // match each staged shot back to its row (stage() adds reactions and inserts between them)
  let j = 0; staged.forEach((s) => { if (s._row != null) { j = s._row; return; } if (s.cap && sc.rows[j] && s.cap[1] === sc.rows[j].line) { s._row = j; j++; } });
  const out = []; const seenRow = {};
  staged.forEach((s) => { const k = s._row; if (k == null || seenRow[k]) { out.push(s); return; } seenRow[k] = 1; const r = sc.rows[k], o = r.o, cam = Array.isArray(o.cam) ? o.cam[0] : o.cam;
    if (o.sil === 'pre' || o.sil === 'both') out.push({ d: .9, hush: 1, draw: (g, t) => s.draw(g, 0) }); // silence before the big line (258)
    if (car && (cam === 'wide' || !r.id || r.id === 'narr')) { const two = [[me && me.rest, 170, 1.6]].concat(them ? [[them.rest, 310, 1.6]] : []); s.draw = (g, t) => kit.carWide(g, sv, t + k * 3, two); } // the car is a set: you at the wheel, the street sliding away behind
    else if (cam === 'wide' || /^rest:/.test(cam || '')) { const rz = restOf(kind, (cam || 'rest:wide').replace(/^rest:|^wide$/, '') || 'wide'), cast = [[me && me.rest, 150, 1.6]].concat(them ? [[them.rest, 318, 1.6]] : []); const d0 = s.d; s.draw = (g, t) => kit.wide(g, sv, t / Math.max(1, d0), rz[0] + .04, rz[0], cast, 0, false); }
    if (o.pic && PICS && PICS[o.pic]) { const pic = PICS[o.pic](); if (pic) { if (o.d) s.d = o.d; s.draw = (g, t) => { const z = 1.02 + (still() ? 0 : .05 * EASE.inOut(cl(t / Math.max(2, s.d)))); g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.drawImage(pic, -W / 2, -H / 2); g.restore(); }; } } // the scene's own picture (a document, a place in 1987)
    else if (o.on && kit.closeUp && actors[o.on]) { const a = actors[o.on], side = o.on === '@you' ? -1 : 1; s.draw = (g, t) => kit.closeUp(g, sv, a.rest, t, .025, side, { bob: Math.sin(t * 1.2) * .12 }); } // the camera stays on the one listening (93, 132): the words land on their face
    else if ((o.silhouette || cam === 'clean') && kit.closeUp && actors[r.id]) { const a = actors[r.id], side = r.id === '@you' ? -1 : 1; s.draw = (g, t) => { const [sp] = kit.acting ? kit.acting(a, r.line, t, .3, o.gest || null) : [a.rest]; kit.closeUp(g, sv, o.silhouette ? silOf(a.rest) : sp, t, .04, side, {}); }; } // an outline before a face (27); a clean single with nothing between them and the lens (10)
    if (cam && MOVES[cam]) s.draw = camWrap(s.draw, cam, s.d);
    if (o.light) { const d0 = s.draw, x = o.light === 'key' ? (r.id === '@you' ? 170 : 310) : 0; s.draw = (g, t) => { d0(g, t); lightDraw(g, o.light, t, { x }); }; }
    ['card', 'title', 'stamp', 'who'].forEach((f) => { if (o[f]) s[f] = o[f]; }); if (o.title) s.keepTitle = false; // a time stamp card (327), a date card (328), a name plate (48), a stamp
    if (o.tr) s.tr = o.tr; if (o.hush) s.hush = 1; if (o.hold) s.d += o.hold; // hold the pose for the punchline (214)
    if (o.cue) s.cue = o.cue; out.push(s);
    if (o.react && !(staged[staged.indexOf(s) + 1] || {}).react) { const lis = r.id === '@you' ? them : me; if (lis && kit.reactShot) { const rs = kit.reactShot(sv, lis, r.id === '@you' ? 1 : -1, null); rs.react = 1; out.push(rs); } } // hold on the person it affected (31)
    if (o.freeze) { const fd = s.draw, at = Math.min(s.d - .2, 1.2), who = o.freeze === true ? null : o.freeze; out.push({ d: 1.6, hush: 1, who: who || s.who, draw: (g) => { fd(g, at); lightDraw(g, 'desat', 0); } }); } // the frame freezes on a face, with the name (129, 306)
    if (o.lcut && s.cap) { const nx = staged[staged.indexOf(s) + 1]; if (nx && nx.draw) { const d1 = Math.max(1.4, s.d * .55), tail = { d: s.d - d1 + .3, cap: s.cap, capAt: .3 - d1, draw: (g, t) => nx.draw(g, t * .25), lcut: 1 }; s.d = d1; out.push(tail); } } // the words follow them out: the line keeps running over the next picture (105)
    if (o.sil === 'post' || o.sil === 'both') out.push({ d: 1.2, hush: 1, draw: (g, t) => s.draw(g, s.d) }); }); // silence after it, then the room comes back (259)
  // a character's motif when they first speak (251): the same gateway the dialogue box uses, once a minute at most
  { const said = {}; out.forEach((s) => { const k = s._row, r = k != null ? sc.rows[k] : null; if (!r || !r.id || r.id === 'narr' || r.id === '@you' || r.id === '@think' || said[r.id]) return; said[r.id] = 1; const g0 = s.go; s.go = () => { try { const pc = globalThis.__pc; if (pc && pc.charMotif) pc.charMotif(r.id); } catch (e) {} if (g0) g0(); }; }); }
  // the cue sheet's last chord on the outcome line (256), left open on a cliffhanger (257), and a row's own sting on a reveal (255)
  const sting = (k) => { try { const pc = globalThis.__pc; if (pc && pc.S && pc.S.sound && pc.music && pc.music.sting) pc.music.sting(k); } catch (e) {} };
  out.forEach((s) => { const r = s._row != null ? sc.rows[s._row] : null; if (r && r.o.sting) { const g0 = s.go; s.go = () => { sting(r.o.sting); if (g0) g0(); }; } });
  { const lastK = sc.rows.length - 1, ls = out.filter((s) => s._row === lastK).pop(), end = sc.cue && sc.cue.end; if (ls && (end === 'resolve' || end === 'open') && !(sc.rows[lastK].o.sting)) { const g0 = ls.go; ls.go = () => { setTimeout(() => sting(end === 'open' ? 'leadOpen' : 'lead'), 700); if (g0) g0(); }; } }
  if (sc.tr0 && out[0]) out[0].tr = sc.tr0;
  out.lb = lbClass(sc.scale || 'story'); out.cueEnd = sc.cue && sc.cue.end;
  return out;
}

// ---------- the player's controls inside a scene (331, 459, 473, 457) ----------
export const SPEEDS = [1, 1.5, 2];
let STYLED = false;
function style() { if (STYLED || typeof document === 'undefined') return; STYLED = true; const s = document.createElement('style'); s.textContent =
  '.sc.w0 .bfBars{height:0}.sc.w4 .bfBars{height:16vh}.sdCtl{position:fixed;right:calc(116px + var(--safe-r,0px));bottom:calc(18px + var(--safe-b,0px));z-index:4;display:flex;gap:8px}' +
  '.sdCtl button{min-height:44px;min-width:52px;padding:0 12px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.4);color:var(--g2,#dfe4ec);font:700 .78rem \'Meridian Text\',system-ui;letter-spacing:.08em}' +
  '.sdCtl button[aria-pressed=true]{color:var(--gold,#f5b800);border-color:rgba(245,184,0,.55)}.sdLog{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + var(--safe-b,0px));z-index:5;width:min(520px,calc(100% - 24px));max-height:52vh;overflow:auto;padding:12px 14px;border-radius:14px;background:rgba(11,22,48,.96);border:1px solid rgba(201,210,220,.3);font:400 .92rem/1.45 \'Meridian Text\',system-ui;color:var(--ink,#eef2fa)}' +
  '.sdLog p{margin:0 0 8px}.sdLog b{display:block;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:var(--soft,#a5b0c7)}.sdLog .k{color:var(--soft,#a5b0c7);font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px}' +
  '.sdGalRow{display:flex;flex-wrap:wrap;gap:8px}.sdGalI{display:flex;align-items:center;gap:8px;min-height:44px;padding:6px 12px 6px 6px;border-radius:10px;border:1px solid rgba(201,210,220,.3);background:rgba(11,22,48,.6);color:var(--ink,#eef2fa);font:600 .86rem \'Meridian Text\',system-ui}.sdGalI i{width:44px;height:26px;border-radius:5px;background:linear-gradient(160deg,#2a3758,#0b1630);box-shadow:inset 0 0 0 1px rgba(245,184,0,.4)}.sdGalI.lock{color:var(--soft,#a5b0c7);opacity:.7}.sdGalI.lock i{background:#0b0f1a;box-shadow:inset 0 0 0 1px rgba(201,210,220,.2)}.sdGalI em{font-style:normal;color:var(--gold,#f5b800);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase}' +
  '@media (max-width:420px){.sdCtl{right:auto;left:calc(12px + var(--safe-l,0px))}}'; document.head.appendChild(s); }
// the controls under a playing scene: speed (remembered) and the log; h: the scene's handle from run()
export function chrome(el, h, S) { style(); if (!el || !h) return; const c = document.createElement('div'); c.className = 'sdCtl';
  const cfg = (S.cfg = S.cfg || {}), sp0 = SPEEDS.indexOf(cfg.cineSpd) >= 0 ? cfg.cineSpd : 1; if (sp0 !== 1) h.setSpd(sp0);
  c.innerHTML = '<button type="button" class="sdSpd" aria-label="Scene speed" aria-pressed="' + (sp0 !== 1) + '">' + sp0 + 'x</button><button type="button" class="sdLogB" aria-label="Scene log" aria-pressed="false">Log</button>';
  const bs = c.querySelector('.sdSpd'), bl = c.querySelector('.sdLogB'); let log = null;
  bs.onclick = (e) => { e.stopPropagation(); const n = SPEEDS[(SPEEDS.indexOf(h.spd || 1) + 1) % SPEEDS.length]; h.setSpd(n); cfg.cineSpd = n; bs.textContent = n + 'x'; bs.setAttribute('aria-pressed', String(n !== 1)); try { globalThis.__grammar && globalThis.__grammar.push(['speed', String(n), Math.round(performance.now())]); } catch (x) {} };
  bl.onclick = (e) => { e.stopPropagation(); if (log) { log.remove(); log = null; h.paused = false; bl.setAttribute('aria-pressed', 'false'); return; } h.paused = true; bl.setAttribute('aria-pressed', 'true'); log = document.createElement('div'); log.className = 'sdLog'; log.setAttribute('role', 'log');
    const L = h.lines ? h.lines() : []; log.innerHTML = '<div class="k">This scene so far \u00b7 paused</div>' + (L.length ? L.map((x) => '<p>' + (x[0] ? '<b>' + esc(x[0]) + '</b>' : '') + esc(x[1]) + '</p>').join('') : '<p>Nothing said yet.</p>'); log.onclick = (ev) => ev.stopPropagation(); el.appendChild(log); log.scrollTop = log.scrollHeight; };
  el.appendChild(c); }
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
// a skipped scene leaves its one line in the case file's album (333, 457)
export function skipped(S, key, cut, from) { if (!key) return; const k1 = cut.slice(Math.max(0, from)).map((s) => s.cap).filter((c) => c && c[1]).sort((a, b) => b[1].length - a[1].length)[0]; const T = S.cutT && S.cutT[key]; if (T && k1) T[2] = (k1[0] ? k1[0] + ': ' : '') + k1[1].slice(0, 90); }

// ---------- install: the director, wired to the scene player ----------
export function installSceneDir(SC, X) { setCfg(() => X.S.cfg || {}); style();
  const play = (sc, done) => { const L = lint(sc); if (!L.ok) { try { console.warn('scene ' + sc.id + ': ' + L.err.join('; ')); } catch (e) {} } const cut = compile(sc, SC.kit(), X); SC._run(sc.id, sc.mood || 'hope', cut, (shown) => done && done(shown)); return L; };
  // a signature scene by id (scenebook.js): once each, the content module's call waits for it (401-450); what it was
  // played with is kept so the case file's gallery can play it again (334, 450), and it's marked new there once (496)
  let BK = null; const book = () => (BK ? Promise.resolve(BK) : import('./scenebook.js').then((m) => { setPics(m.PIC); return (BK = m); }));
  const sig = (id, done, map) => { const S = X.S; if ((S.cutSeen || {})[id]) { done && done(false); return; } book().then((m) => { const f = m.BOOK[id], sc = f && f(map || {}, X); if (!sc) { done && done(false); return; } (S.cutM = S.cutM || {})[id] = map || {}; (S.cutNew = S.cutNew || {})[id] = 1; play(sc, done); }).catch(() => done && done(false)); };
  const replay = (id) => book().then((m) => { const f = m.BOOK[id], sc = f && f((X.S.cutM || {})[id] || {}, Object.assign({}, X, { hour: () => '0400 HRS' })); if (sc && !SC.on) play(Object.assign({}, sc, { id: sc.id + ':again' + Date.now() }), () => {}); });
  // the gallery in the case file: every signature scene, the ones you've earned playable, the rest a locked outline
  const gallery = () => { if (!BK) { book(); return ''; } const S = X.S, seen = S.cutSeen || {}, ids = Object.keys(BK.BOOK), got = ids.filter((id) => seen[id]); const nw = S.cutNew || {};
    const h = '<div class="jLedger sdGal"><b>Signature scenes · ' + got.length + ' of ' + ids.length + '</b><div class="sdGalRow">' + ids.map((id) => { const t = (BK.TITLES || {})[id] || id; return seen[id] ? '<button type="button" class="sdGalI" data-sig="' + esc(id) + '"><i></i>' + esc(t) + (nw[id] ? ' <em>New</em>' : '') + '</button>' : '<span class="sdGalI lock"><i></i>Not yet</span>'; }).join('') + '</div></div>';
    S.cutNew = {}; return h; };
  if (typeof document !== 'undefined') document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('[data-sig]'); if (b) { e.preventDefault(); replay(b.dataset.sig); } });
  setTimeout(() => book().catch(() => {}), 4000);
  return { sig, replay, gallery, play, compile: (sc) => compile(sc, SC.kit(), X), lint, parse, estimate, TRANS, CAMS, LIGHTS, GESTS, MARKS, REST, EASE, LB, drawTr, trOf, camWrap, lightDraw, chrome: (el, h) => chrome(el, h, X.S), skipped: (key, cut, from) => skipped(X.S, key, cut, from), lbClass, restOf, still, soft, flush };
}
