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
// ---------- 78: the meeting's crowd (Mech-AE) ----------
// the people in the folding chairs, drawn behind whoever is talking: how many came and how they sit is your standing
// (city29.js meeting). cold: few, arms folded, one turned half away; warm: the room full, two wave as you come in.
// ids are the district's people (their own looks); sprites come from the stage's cache, drawn once a pose.
export function crowd(ids, mood) { const st = pc().SC && pc().SC.stageOn; if (!st || st.car || !ids.length) return false;
  const PZ = { cold: ['cross', 'cross'], mid: null, warm: ['hip', 'hip'] }[mood] || null, n = ids.length, t0 = performance.now(), W = 480;
  const row = (i) => (n > 7 && i % 2 ? 1 : 0), X = ids.map((id, i) => { const r = row(i), k = r ? Math.floor(i / 2) : n > 7 ? Math.floor(i / 2) : i, m = r ? Math.floor(n / 2) : n > 7 ? Math.ceil(n / 2) : n; return 34 + (k + .5 + r * .5) * (W - 68) / Math.max(1, m); });
  const P = ids.map((id, i) => { const d = mood === 'cold' && i === 1 ? 3 : i % 2 ? 1 : 7, pz = mood === 'warm' && i % 3 === 2 ? null : PZ; return { rest: st.body(id, d, pz), wave: mood === 'warm' && i < 2 ? st.body(id, d, ['up', null]) : null, x: X[i], r: row(i) }; }).filter((p) => p.rest);
  const fn = (now, cast) => { const t = (now - t0) / 1000; for (let i = P.length - 1; i >= 0; i--) { const p = P[i], s = p.wave && t > .6 && t < 2.4 ? p.wave : p.rest; cast.unshift([s, p.x, p.r ? .92 : 1.08, 'calm', 0, 0, p.r ? -34 : -18, undefined, '@crowd' + i]); } return null; };
  st.crowd = fn; if (!st.mo) st.mo = fn; try { H && H.stat && H.stat('meetCrowd'); } catch (e) {} return P.length; }
export function install(h) { H = h; return { grab, release, bumpLines, crowd }; }
