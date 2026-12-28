// Partner moments on the stage (satisfaction 53 and 54, Mech-AC, 2026-12-28). Lazy: loaded by mates.js.
//  53  The save, staged: when your partner stops a mistake (mates.js save), the call's stage pushes in on the two of
//      you, your partner steps in and puts a hand on your arm, you turn to look, the conversation dims for a half-second
//      hold, then their line; the hand lets go and the camera eases back as the choice comes back.
//  54  The fist bump, staged: after a clean call, a short two-shot of you and your partner at the call's place (or in
//      the car), the camera pushing in; they hold out a fist, you meet it, a knock of light where the knuckles touch, a
//      sound and a buzz, and their line. The trust it pays flies to the partner's pips.
// Both play on the officers' own sprites (the stage's cast, pixelfolk's reach and fist poses) at stage size, inside
// the stage's own canvas: nothing is drawn over the conversation or its controls, and the dialogue prints the line.
// While a stage or a dialogue is up, pacing beats, chips, toasts and the call card already wait (pacing.js cineUp,
// body.cine); the bump itself is a pacing payoff beat, so it never lands on a call or over another card.
// Cheap: the moment only edits the stage's cast list and its camera each stage frame; poses are cached sprites.
const pc = () => globalThis.__pc || {};
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const still = () => { const S = pc().S; return !!(S && S.cfg && S.cfg.motion === false); };
const tall = () => innerHeight > innerWidth;
let H = null;

// a moment on the open stage: fn(t, cast) edits the cast and returns the camera's push {k, fx, fy, z}
function run(st, fn) { const t0 = performance.now(); let camK = 0, last = null;
  st.mo = (now, cast) => { if (st.crowd) st.crowd(now, cast); const r = fn((now - t0) / 1000, cast) || null; if (!r) return null; camK = still() ? (r.k > .5 ? 1 : 0) : r.k; last = r; const z = 1 + (r.z - 1) * camK, W = 480, Hh = 270; return { z, x: W / 2 + (r.fx - W / 2) * camK, y: Hh / 2 + (r.fy - Hh / 2) * camK }; };
  return { get k() { return camK; }, get last() { return last; } }; }
const find = (cast, id) => cast.find((e) => e[8] === id);
const chestY = (st, e) => st.set.fl + 20 - 36 * (e ? e[2] : 1.6);

// ---------- 53: the partner's hand on your arm ----------
let GRAB = null;
export function grab() { const st = pc().SC && pc().SC.stageOn; if (!st || !st.pt || st.car || (GRAB && GRAB.st === st)) return false; const id = st.pt;
  const reach = st.body(id, 1, [null, 'reach']) || null, meL = st.body('@you', 7) || null; let x0 = null, relT = null, land = false;
  const ctl = run(st, (t, cast) => { const p = find(cast, id), me = find(cast, '@you'); if (!p || !me) return null; if (x0 == null) x0 = p[1];
    const out = relT == null ? ease(t / .38) : 1 - ease((t - relT) / .42); const to = me[1] - 33 * me[2] / 1.6; if (cast.indexOf(p) < cast.indexOf(me)) { cast.splice(cast.indexOf(p), 1); cast.splice(cast.indexOf(me) + 1, 0, p); } /* the hand comes across in front of you */ p[1] = x0 + (to - x0) * out;
    if (relT == null || t - relT < .2) { if (reach && t > .12) p[0] = reach; if (meL && t > .3) me[0] = meL; }
    if (!land && t >= .38 && relT == null) { land = true; touch(); }
    if (t > .38 && t < .62) me[5] = (me[5] || 0) + Math.sin((t - .38) * 40) * 1.2 * (1 - (t - .38) / .24); /* a small start where the hand lands */
    if (relT != null && t - relT > .9) { setTimeout(() => { if (st.mo && GRAB === api) { st.mo = st.crowd || null; GRAB = null; } }, 0); }
    const k = relT == null ? ease(t / .6) : 1 - ease((t - relT) / .6); return { k, z: tall() ? 1.32 : 1.48, fx: (p[1] + me[1]) / 2, fy: chestY(st, me) }; });
  const api = { st, ctl, release: () => { if (relT == null) relT = (performance.now() - t0) / 1000; } }; const t0 = performance.now();
  GRAB = api; hush(700); try { H.stat('ptSaveStaged'); } catch (e) {} return api; }
// the half-second hold: the choice you just made leaves the card (it no longer stands), the card dims, the stage plays
let CSS = false; function hush(ms) { if (!CSS) { CSS = true; const e = document.createElement('style'); e.textContent = '#dlg.mtHold .dlgOpts,#dlg.mtHold .dlgOpts~*{visibility:hidden}'; document.head.appendChild(e); }
  const d = document.getElementById('dlg'); if (!d) return; d.classList.add('mtHold'); d.querySelectorAll('.dlgOpts button').forEach((b) => { b.disabled = true; }); setTimeout(() => d.classList.remove('mtHold'), ms); }
export function release() { if (GRAB) GRAB.release(); }
function touch() { try { pc().PREM.buzz('tap'); } catch (e) {} try { H.beep(130, .05, 'sine', .04); H.beep(440, .06, 'triangle', .025, .08); } catch (e) {} }

// ---------- 54: the fist bump ----------
// lines for the dialogue that stages it: the partner opposite you on the stage, the knock, then their word
export function bumpLines(p, line, pay, told) { let hit = false;
  const start = () => { const st = pc().SC && pc().SC.stageOn; if (!st) { pay(null); try { pc().PREM.buzz('ok'); } catch (e) {} return told ? [['narr', told]] : null; } const id = p.id, car = !!st.car;
    try { H.stat('ptBumpStaged'); } catch (e) {} const pF = st.body(id, 7, [null, 'fist']), mF = st.body('@you', 1, [null, 'fist']); let a0 = null, b0 = null;
    run(st, (t, cast) => { const pe = find(cast, id), me2 = find(cast, '@you'); if (!pe || !me2) return null; if (a0 == null) { a0 = me2[1]; b0 = pe[1]; }
      const mid = (a0 + b0) / 2, gap = (car ? 54 : 34) * me2[2] / 1.6, cl = ease((t - .05) / .5); me2[1] = a0 + (mid - gap / 2 - a0) * cl; pe[1] = b0 + (mid + gap / 2 - b0) * cl;
      if (pF && t > .45) pe[0] = pF; if (mF && t > .75) me2[0] = mF;
      const hitT = .95; if (t > hitT - .08 && t < hitT + .1) { const s = Math.sin(((t - hitT + .08) / .18) * Math.PI) * 3; me2[1] += s; pe[1] -= s; }
      if (!hit && t >= hitT) { hit = true; knock(st, mid, chestY(st, me2) + 4 * me2[2]); pay(st); }
      return { k: ease(t / .7), z: tall() ? 1.3 : 1.5, fx: mid, fy: chestY(st, me2) }; });
    return null; };
  return [['fx', start], ['beat', { ms: 1250, hush: false }], [p.id, line]]; }
// the knock: a small ring of the stage's one light where the knuckles meet, drawn by the stage inside its own camera
function knock(st, x, y) { try { pc().PREM.buzz('ok'); } catch (e) {} try { H.beep(220, .05, 'square', .03); H.beep(880, .07, 'triangle', .03, .06); } catch (e) {}
  if (still()) return; const t0 = performance.now(); st.moAfter = (g, now) => { const k = (now - t0) / 420; if (k >= 1) { st.moAfter = null; return; } g.save(); g.globalAlpha = .7 * (1 - k); g.strokeStyle = '#fde68a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 3 + k * 12, 0, 7); g.stroke(); g.globalAlpha = .35 * (1 - k); g.fillStyle = '#fff7d6'; g.beginPath(); g.arc(x, y, 2.5 * (1 - k) + 1, 0, 7); g.fill(); g.restore(); }; }
// ---------- 78: the meeting's crowd (Mech-AE; seated and framed for a phone, Mech-AF) ----------
// the room's folding chairs, and who sat in them: how many came and how they sit is your standing (city29.js meeting).
// cold: a handful in the back rows, arms folded, one turned half away, the empty chairs in front of them; warm: every
// chair taken and people standing along the back wall, two wave as you come in. The rows fit what the screen shows:
// a phone held upright sees the middle of the stage (about x 140-340), so the chairs there are three rows of three,
// staggered; a wide screen gets two rows of five. ids are the district's people (their own looks); each seated pose is
// composed once from the stage's cached sprite (a chair behind and under them, the thighs foreshortened toward you).
const SEAT = new WeakMap(); let CHAIR = null;
function chairOn(q, y0) { q.fillStyle = '#3f4757'; q.fillRect(15, y0 - 18, 2, 27); q.fillRect(31, y0 - 18, 2, 27); q.fillStyle = '#596273'; q.fillRect(16, y0 - 17, 16, 7); q.fillStyle = '#6b7484'; q.fillRect(14, y0, 20, 3); q.fillStyle = '#2f3644'; q.fillRect(15, y0 + 3, 2, 7); q.fillRect(31, y0 + 3, 2, 7); q.fillRect(14, y0 + 3, 20, 1); } /* the back's two posts and panel, the seat, the legs */
function chair() { if (CHAIR) return CHAIR; const c = document.createElement('canvas'); c.width = 48; c.height = 64; chairOn(c.getContext('2d'), 52); return (CHAIR = c); }
function seated(s) { if (!s) return null; let c = SEAT.get(s); if (c) return c; c = document.createElement('canvas'); c.width = 48; c.height = 64; const q = c.getContext('2d'); q.imageSmoothingEnabled = false;
  chairOn(q, 52); q.drawImage(s, 0, 0, 48, 47, 0, 6, 48, 47); /* head and body, lowered onto the seat */ q.drawImage(s, 0, 47, 48, 4, 0, 52, 48, 3); /* the thighs, coming toward you */ q.drawImage(s, 0, 53, 48, 9, 0, 55, 48, 8); /* the shins and shoes */
  q.fillStyle = '#2f3644'; q.fillRect(14, 55, 2, 7); q.fillRect(32, 55, 2, 7); SEAT.set(s, c); return c; }
export function crowd(ids, mood) { const st = pc().SC && pc().SC.stageOn; if (!st || st.car || !ids.length) return false;
  const PZ = { cold: ['cross', 'cross'], mid: null, warm: ['hip', 'hip'] }[mood] || null, t0 = performance.now();
  const P0 = ids.map((id, i) => { const d = mood === 'cold' && i === 1 ? 3 : i % 2 ? 1 : 7, pz = mood === 'warm' && i % 3 === 2 ? null : PZ; return { rest: st.body(id, d, pz), wave: mood === 'warm' && i < 2 ? st.body(id, d, ['up', null]) : null }; }).filter((p) => p.rest);
  let lay = null; const plan = (cx) => { const tl = tall(), cols = tl ? 3 : 5, rows = tl ? 3 : 2, x0 = tl ? 172 : 92, dx = tl ? 68 : 74, R = [];
    for (let r = rows - 1; r >= 0; r--) for (let c = 0; c < cols; c++) { if (tl && r % 2 && c === cols - 1) continue; /* a tall screen's middle row has two seats in the gaps (the third sat on top of the second) */ R.push({ r, x: x0 + c * dx + (r % 2 ? dx / 2 - (tl ? 0 : 10) : 0), sc: 1 - r * .08, dy: -26 - r * 8 }); } /* back row first */
    for (let k = R.length - 1; k >= 0; k--) if (cx.some((x) => Math.abs(R[k].x - x) < (tl ? 30 : 34))) { if (mood === 'cold') R[k].aisle = 1; else R.splice(k, 1); } /* an aisle where the sergeant and the reps stand: nobody sits behind someone talking (Mech-AF: the warm front row overlapped the sergeant); who would have sat there stands at the back; a doubting room leaves those chairs empty */
    const open = R.map((_, k) => k).filter((k) => !R[k].aisle), n = P0.length, seats = R.length, sat = Math.min(n, open.length), order = mood === 'cold' ? open.filter((k) => R[k].r > 0).concat(open.filter((k) => R[k].r === 0)) : open.slice().reverse(); /* a doubting room sits at the back; the rest fill from the front */
    const who = new Array(seats).fill(null); for (let k = 0; k < sat; k++) { const q = order[mood === 'cold' ? (k * 2) % Math.max(1, order.length) : k]; if (who[q] == null) who[q] = P0[k]; } for (let k = 0; k < sat; k++) if (!who.includes(P0[k])) { const q = open.find((j) => who[j] == null); if (q != null) who[q] = P0[k]; } /* spread out, never side by side, when few came */
    const SL = P0.slice(sat), x1 = tl ? 150 : 70, span = tl ? 180 : 340, cand = []; for (let i = 0; i < 24; i++) { const x = x1 + (i + .5) * span / 24; if (!cx.some((q) => Math.abs(x - q) < (tl ? 26 : 30))) cand.push(x); } const pool = cand.length >= SL.length ? cand : Array.from({ length: 24 }, (_, i) => x1 + (i + .5) * span / 24);
    const stand = SL.map((p, k, A) => ({ p, x: pool[Math.min(pool.length - 1, Math.floor((k + .5) * pool.length / Math.max(1, A.length)))], sc: 1 - rows * .08 - .02, dy: -26 - rows * 8 - 4 })); /* along the back wall, and out of the aisle too: nobody's head sits behind the sergeant's */
    return { tl, seats: R.map((s, k) => Object.assign({ p: who[k] }, s)), stand }; };
  const fn = (now, cast) => { const t = (now - t0) / 1000, cx = lay && lay.tl === tall() ? null : cast.filter((c) => c && typeof c[1] === 'number' && !/^@(crowd|chair)/.test(c[8] || '')).map((c) => c[1]); if (!lay || lay.tl !== tall()) lay = plan(cx); /* planned once per layout, from where the cast stands: chairs never jump when the speaker changes */ const L = [];
    lay.stand.forEach((o, k) => { const p = o.p, s = p.wave && t > .6 && t < 2.4 ? p.wave : p.rest; L.push([s, o.x, o.sc, 'calm', 0, 0, o.dy, undefined, '@crowdS' + k]); });
    lay.seats.forEach((o, k) => { const p = o.p; if (!p) { L.push([chair(), o.x, o.sc, 'still', 0, 0, o.dy, undefined, '@chair' + k]); return; } const s = p.wave && t > .6 && t < 2.4 ? p.wave : p.rest; L.push([seated(s), o.x, o.sc, 'calm', 0, 0, o.dy, undefined, '@crowd' + k]); });
    for (let i = L.length - 1; i >= 0; i--) cast.unshift(L[i]); return null; };
  st.crowd = fn; if (!st.mo) st.mo = fn; st.crowdLay = () => lay; try { H && H.stat && H.stat('meetCrowd'); } catch (e) {} return P0.length; }
export function install(h) { H = h; return { grab, release, bumpLines, crowd }; }
