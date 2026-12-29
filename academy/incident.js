// Dispatch calls play out in the world (owner, 2026-12-20: "If there is a dispatch call I should be able to actually see
// what is happening on the map... This should make the world feel a little more alive."). When a call goes out, the
// incident is staged at its real address the way dispatch described it: two people arguing on a porch with a neighbor
// watching, two cars nosed together with steam coming off them and a driver sitting on the curb, smoke from a window and
// people gathered on the sidewalk. The people are the call's own people: callplay.js rolls the situation and the cast
// once at dispatch (CPL.pre), and the street, the radio and the scene all read that one roll, so the same person in the
// same clothes is on the curb, in the dialogue portrait and on the stage. The incident keeps going while you drive:
// a suspect leaves, an argument gets louder, a crowd grows. When you arrive the scene picks up where the street left it
// (an arrival line and the mood, read by callplay.js), and when the call is cleared the people go back to their day.
// The minimap and the full map show the call with a pulse and the people as live dots, so you can watch it from the car.
//
// Loop: drive the city -> take a call. Reads the call and its pre-rolled scene (callplay.js), the clock and the weather;
// feeds the call scene (arrival line, mood), the scene stage (who is standing there, incident dressing: storycine.js)
// and the two maps. Made from the city's own sprite caches (personFast, car, vehicle): no new renderer. Cheap: at most
// ten people and two cars, drawn only on screen; the logic runs at ten ticks a second and stops while you talk.
import { iso, T, TW, TH, personFast, car, vehicle, folkWarm } from './world.js';
import { paint } from './icons.js';

const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const SKIN = ['#f1c9a5', '#e0b48f', '#c68e63', '#a26a42', '#7a4b2a', '#5a3620'], SHIRT = ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#7f8c8d', '#16a085', '#d35400', '#2c3e50'], HAIR = ['#2b1d14', '#5a3825', '#1a1a1a', '#b07b3c', '#3b2416', '#c9c9c9'];
const PANTS = ['#3b4a5c', '#2c3e50', '#5d4037', '#455a64', '#1c1c1c'], CARC = ['#7a2e2e', '#2c3e50', '#556b2f', '#d9d9d9', '#8a6d3b', '#3a4f7a', '#6b7280'];
const DIRV = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// the 8 sprite directions from a step on the map (game.js dir8From): screen right is +x-y, screen down is +x+y
const dir8 = (dx, dy) => [2, 1, 0, 7, 6, 5, 4, 3][(Math.round(Math.atan2((dx + dy) * .5, dx - dy) / (Math.PI / 4)) + 8) % 8];
// raised voices, by who is shouting (civilians may shout; nobody here is a main character)
const SHOUT = { argue: ['Are you serious?', 'Don\'t touch me.', 'You hit ME.', 'Back up.', 'Unbelievable.', 'Listen to me.', 'No. No.', 'Look at my car.'],
  crowd: ['Somebody call it in.', 'Is he okay?', 'Stay back.', 'Did you see that?'], wave: ['Over here.', 'Here.', 'Officer.'], kid: ['It\'s just paint.'], none: [] };

export function installIncident(H) {
  let I = null; // the one incident on the street (the current call), and the one fading out after it
  let OLD = null, tick0 = 0, seq = 0;
  const now = () => performance.now();
  const W = () => H.W();
  const walkOK = (x, y) => { const w = W(); if (!w || x < 1 || y < 1 || x >= 144 || y >= 144) return false; const v = w.at(x, y); return v !== T.BLDG && v !== T.WATER && v !== T.ROAD && v !== T.FENCE && w.walkable(x, y); };
  const roadOK = (x, y) => { const w = W(); return !!w && w.at(x, y) === T.ROAD; };
  // ---------------------------------------------------------------- building a staging
  function kit(c) {
    const X = { c, ax: Math.floor(c.x), ay: Math.floor(c.y), people: [], cars: [], fx: [], used: new Set(), t: 0, lvl: 0, ev: [], near: 1e9, seen: false };
    // the nearest open tile to (ax+dx, ay+dy) that no one else is standing on
    // the ground on this side of the street: open tiles reachable from the address without crossing a road (5 steps out),
    // so a crowd gathers on the sidewalk in front of the place, never across the street
    X.reside = () => (X.side = (() => { const seen = new Map(), q = [[X.ax, X.ay, 0]]; seen.set(X.ax + ',' + X.ay, 0); while (q.length) { const [x, y, d] = q.shift(); if (d >= 5) continue; for (const [a, b] of DIRV) { const nx = x + a, ny = y + b, k = nx + ',' + ny; if (seen.has(k) || !walkOK(nx, ny)) continue; seen.set(k, d + 1); q.push([nx, ny, d + 1]); } } return seen; })()); X.reside();
    X.walk = (dx, dy) => { const tx = X.ax + (dx || 0), ty = X.ay + (dy || 0); let best = null, bd = 1e9; for (const [k, d] of X.side) { if (X.used.has(k)) continue; const [x, y] = k.split(',').map(Number), e = Math.hypot(x - tx, y - ty) + d * .05; if (e < bd) { bd = e; best = [x, y, k]; } }
      if (!best) return [X.ax + .5 + (Math.random() - .5) * .6, X.ay + .5 + (Math.random() - .5) * .6]; X.used.add(best[2]); return [best[0] + .5 + (Math.random() - .5) * .3, best[1] + .5 + (Math.random() - .5) * .3]; };
    // the nearest road and which way it runs
    X.road = () => { if (X._rd !== undefined) return X._rd; let best = null, bd = 1e9; for (let oy = -7; oy <= 7; oy++) for (let ox = -7; ox <= 7; ox++) { const x = X.ax + ox, y = X.ay + oy; if (!roadOK(x, y)) continue; const d = ox * ox + oy * oy; if (d < bd) { bd = d; best = [x, y]; } }
      if (!best) return (X._rd = null); const [x, y] = best, along = (roadOK(x + 1, y) ? 1 : 0) + (roadOK(x - 1, y) ? 1 : 0) >= (roadOK(x, y + 1) ? 1 : 0) + (roadOK(x, y - 1) ? 1 : 0) ? 0 : 1; return (X._rd = { x: x + .5, y: y + .5, axis: along }); };
    // a person: a callplay role (same look as the scene), a named extra, or someone from the block
    X.look = (id, name, role) => { const T0 = H.TEMP, t0 = T0[id]; T0[id] = { name, icon: '', role: role || '' }; try { return H.castLook(id); } finally { if (t0) T0[id] = t0; else delete T0[id]; } }; /* the look the scene will give them once it names them (game.js castLook) */
    X.cast = (k) => { const p = c.cpPre; if (!p || !p.names[k]) return null; return { id: 'cp_' + k, name: p.names[k][0], look: X.look('cp_' + k, p.names[k][0], p.roles[k] + ' · ' + c.where) }; };
    X.caller = (o) => { if (!H.caller) return X.ped(o); const cl = H.caller(c); return cl ? { id: 'caller', name: cl[0], look: X.look('caller', cl[0], 'Caller · ' + c.where) } : X.ped(o); }; /* the caller the scene will open on (variety.js caller, rolled once here), in the same look */
    X.ped = (o) => ({ id: 'inc_b' + (++seq), name: 'Bystander', look: Object.assign({ ph: Math.floor(Math.random() * 9), skin: rnd(SKIN), shirt: rnd(SHIRT), hair: rnd(HAIR), pants: rnd(PANTS), face: 1 }, o || {}) });
    X.add = (who, at, anim, o) => { if (!who || !who.look) return null; const a = Object.assign({ id: who.id, name: who.name, look: who.look, x: at[0], y: at[1], hx: at[0], hy: at[1], anim: anim || 'idle', ph: Math.random() * 9, sp: 1.2, s: who.look.kid ? .72 : 1, gone: false, alpha: 1 }, o || {}); a.o = Object.assign({}, who.look, { moving: false, face: 1, ph: a.ph, glance: false, gest: '', s: a.s }); const sit = a.anim === 'sit' || a.anim === 'sitarms'; a.key = 'inc' + (/^inc_b/.test(a.id) ? JSON.stringify(who.look) : a.id + '|' + a.name) + (sit ? '|s' : ''); /* a bystander's sprites are keyed by their look, so the next call's crowd reuses the ones already painted */ if (sit) a.o.sit = 1; Object.defineProperty(a.o, 'ent', { value: a.o }); X.people.push(a); return a; };
    X.car = (at, dir, o) => { const v = Object.assign({ x: at[0], y: at[1], dir, color: rnd(CARC), crumple: 0, steam: 0, haz: 0, alpha: 1 }, o || {}); X.cars.push(v); return v; };
    X.fxAt = (k, at, o) => { const f = Object.assign({ k, x: at[0], y: at[1], amt: 1 }, o || {}); X.fx.push(f); return f; };
    // the face of the building at the address that the camera sees (its south or east wall), for smoke and fire at a window
    // the building at the address and the face of it the camera sees (south or east): the fire goes in a window there at its
    // own height (b.h, screen pixels), and the smoke leaves from its roof
    X.facade = () => { const w = W(); let best = null, bd = 1e9; for (const b of (w && w.buildings) || []) { const dx = Math.max(b.x - X.ax - .5, 0, X.ax + .5 - (b.x + b.w)), dy = Math.max(b.y - X.ay - .5, 0, X.ay + .5 - (b.y + b.d)), d = dx * dx + dy * dy; if (d < bd) { bd = d; best = b; } }
      if (!best || bd > 25) return [X.ax + .3, X.ay - .7]; const b = best, east = X.ax + .5 >= b.x + b.w && !(X.ay + .5 >= b.y + b.d), cl = (v, lo, hi) => Math.max(lo + .4, Math.min(hi - .4, v));
      const at = east ? [b.x + b.w + .02, cl(X.ay + .5, b.y, b.y + b.d)] : [cl(X.ax + .5, b.x, b.x + b.w), b.y + b.d + .02]; X.bh = b.h || 40; X.face = east ? 1 : 0;
      if (bd > 1.5) { const fx = east ? Math.floor(at[0]) : Math.floor(at[0]), fy = east ? Math.floor(at[1]) : Math.floor(at[1]); if (walkOK(fx, fy)) { if (X.c.ox == null) { X.c.ox = X.c.x; X.c.oy = X.c.y; } /* where dispatch first put it: a premise run matches either spot (game.js premHist) */ X.ax = fx; X.ay = fy; X.c.x = fx + .5; X.c.y = fy + .5; X.reside(); } } /* the call was put on the street near it: dispatch's address becomes the burning building's door */
      return at; };
    X.at = (t, fn) => X.ev.push({ t, fn }); // something that happens t seconds after the call goes out (or when you come near: t < 0 is a distance)
    X.near0 = (d, fn) => X.ev.push({ d, fn });
    return X;
  }
  // which staging a call gets: its scene in callplay.js, its de-escalation or patrol job, or the words of the call
  function typeOf(c) {
    if (c.pursuit || c.sq || c.ops === 'traffic' || c.thread) return null;
    if (c.deesc) return 'de:' + c.deesc; if (c.ops) return 'op:' + c.ops;
    const p = H.pre ? H.pre(c) : null; if (p) return p.scene;
    const t = (c.title || '') + ' ' + (c.text || ''), f = WORDS.find(([re]) => re.test(t)); return f ? f[1] : null;
  }
  // calls with no written scene, staged from their words: the first family whose words match (family() adds more)
  const WORDS = [[/fire|smoke|burning/i, 'fire'], [/crash|collision|wreck|fender|rear-?ended/i, 'road'], [/domestic|yelling at|screaming|argu/i, 'domestic'], [/shoplift|stole|theft|robbery|snatch|drive-off|took off with/i, 'theft'],
    [/car doors|suspicious|prowler|loiter|casing/i, 'suspicious'], [/fight|disturb|noise|shouting|crowd|party/i, 'disturb']];
  // a new call family: family('lost', { words: /lost child/i, icon: 'eyes', stage(X) {...}, arrive: { key: ['line'] } }).
  // stage uses X.add/cast/caller/ped/car/fxAt/walk/road/facade/at/near0; X.changed = an arrive key. A callplay.js scene id wins.
  function family(id, o) { if (o.words) WORDS.unshift([o.words, id]); if (o.stage) STAGE[id] = o.stage; if (o.icon) ICON[id] = o.icon; if (o.arrive) Object.assign(ARRIVE, o.arrive); }
  const ICON = { prowler: 'flashlight', unsecured: 'warn', gunpublic: 'warn', shots: 'warn', barricade: 'warn', road: 'cruiser', driver: 'trafficlight', range: 'shield', line: 'shield', officer: 'siren', hazard: 'barrier', welfare: 'house', active: 'siren',
    'de:lockout': 'speech', 'de:citation': 'speech', 'de:fender': 'cruiser', 'de:teen': 'store', 'de:smoke': 'fire', 'de:followed': 'speech', 'de:garage': 'eyes', 'de:noise': 'speaker', 'op:welfare': 'house', 'op:warrant': 'house', 'op:business': 'store',
    fire: 'fire', domestic: 'speech', theft: 'dash', suspicious: 'eyes', disturb: 'speech' };
  // each staging lives in incstage.js, loaded after boot; family() entries made before it arrives are kept
  let STAGE = {}, READY = false; const ready = import('./incstage.js').then((m) => { STAGE = Object.assign(m.makeStages({ rnd, DIRV, CARC }), STAGE); READY = true; }).catch((e) => { try { console.error('incstage', e); } catch (x) {} });
  // what the street did while you drove, in one plain line the scene opens with (only when something changed)
  const ARRIVE = { argue: ['They\'re arguing by the time you pull up. The other driver is doing most of it.', 'By the time you get there they\'re face to face in the street, both talking at once.'],
    crowd: ['More people are out on the sidewalk now than when the call came in.', 'The crowd has grown since the call. Phones up, everybody watching the same window.'],
    smoke: ['The smoke at the window is thicker than when the call came in.', 'Gray smoke is still curling out of the window, heavier now.'],
    flee: ['People are still coming out the side doors when you pull up.'], cleared: ['Most of the people who were by the bench have cleared out.'],
    left: ['Whoever it was is gone by the time you pull up. The caller points the way they went.', 'By the time you get there, the one they called about is gone.'] };

  function stage(c) {
    if (!c || c.x == null || H.inside()) return null; const ty = typeOf(c); if (!ty || !STAGE[ty]) return null;
    const X = kit(c); X.type = ty; try { STAGE[ty](X); } catch (e) { try { console.error('incident', e); } catch (x) {} return null; }
    if (!X.people.length && !X.cars.length && !X.fx.length) return null; X.t0 = now(); warm(X); return X;
  }
  // ---------------------------------------------------------------- the street keeps going
  function step(X, dt) {
    for (const a of X.people) { if (a.gone) continue;
      if (a.go) { const dx = a.go[0] - a.x, dy = a.go[1] - a.y, d = Math.hypot(dx, dy), m = a.sp * dt; if (d < .05 || d <= m) { a.x = a.go[0]; a.y = a.go[1]; a.go = null; a.o.moving = false; if (a.leave) a.gone = true; }
        else { const nx = a.x + dx / d * m, ny = a.y + dy / d * m; if (a.leave || walkOK(Math.floor(nx), Math.floor(ny)) || !W().walkable || W().walkable(Math.floor(nx), Math.floor(ny))) { a.x = nx; a.y = ny; } else { a.go = null; if (a.leave) a.gone = true; } a.o.moving = true; a.o.stride = (a.o.stride || 0) + m; a.o.dir8 = dir8(dx, dy); } }
      else if (a.anim === 'pace' || a.anim === 'phonepace') { a.pk = (a.pk || 0) + dt; if (a.pk > 2.2) { a.pk = 0; const s = a.side = -(a.side || 1); a.go = [a.hx + s * .8, a.hy - s * .4]; } }
      else if (a.anim === 'doors' && a.cars && a.cars.length) { a.pk = (a.pk || 0) + dt; if (a.pk > 3.4) { a.pk = 0; a.ci = ((a.ci || 0) + 1) % a.cars.length; const v = a.cars[a.ci]; a.go = [v.x + DIRV[v.dir][1] * .7, v.y + DIRV[v.dir][0] * .7]; } } }
    for (const v of X.cars) if (v.go > 0 && !v.gone) { const d = DIRV[v.dir], m = Math.min(v.go, 5.5 * dt); const nx = v.x + d[0] * m, ny = v.y + d[1] * m; if (!roadOK(Math.floor(nx), Math.floor(ny))) { v.gone = true; continue; } v.x = nx; v.y = ny; v.go -= m; if (v.go <= 0) v.gone = true; }
  }
  function tick(dt) {
    const c = H.call(); if (I && I.c !== c) { retire(); } if (!I && c && !c._inc && !H.inside() && READY) { c._inc = 1; I = stage(c); if (I) { c.incType = I.type; H.stat && H.stat('incident'); } }
    if (OLD) { OLD.fade -= dt / 6; step(OLD, dt); if (OLD.fade <= 0) OLD = null; }
    if (!I) return; const busy = H.busy(); I.near = Math.hypot(H.P.x - I.ax, H.P.y - I.ay);
    if (busy || I.arrived) { step(I, dt * (I.arrived ? 1 : 0)); return; } /* the street waits while you talk; on scene, people finish the step they were taking */
    step(I, dt); I.t += dt; tick0 += dt; if (tick0 < .1) return; tick0 = 0;
    for (const e of I.ev) { if (e.done) continue; if ((e.t != null && I.t >= e.t) || (e.d != null && I.near <= e.d)) { e.done = 1; try { e.fn(); } catch (x) {} } }
    if (I.near < 22 && !I.seen) { I.seen = true; H.buzz && H.buzz('tap'); if (H.beep) { H.beep(740, .05, 'triangle', .025); H.beep(1110, .07, 'triangle', .02, .08); } } /* the scene comes into view: a light tap and two soft notes, the first look at what you're driving into */
  }
  // the call was cleared or handed off: the people go back to their day, the cars get towed (they fade off the street)
  function retire() { const X = I; I = null; if (!X) return; X.fade = 1; X.people.forEach((a) => { if (a.gone) return; a.anim = 'idle'; a.leave = 1; a.sp = 1.1 + Math.random() * .5; a.o.sit = 0; a.go = [a.x + (Math.random() - .5) * 10, a.y + (Math.random() - .5) * 10]; }); X.fx = X.fx.filter((f) => f.k === 'smoke' && f.hot); OLD = X; }
  // you pulled up: the street holds where it is and the scene picks up from it
  function arrive(c) { if (!I || I.c !== c || I.arrived) return; I.arrived = true; const p = c.cpPre;
    I.people.forEach((a) => { if (a.anim === 'wave' || a.anim === 'point') a.anim = 'watch'; if (a.anim === 'crouch' && a.name === 'The kid') a.anim = 'handsup'; });
    if (p) { if (I.changed === 'argue' || I.people.some((a) => !a.gone && a.anim === 'argue') || (I.lvl >= 2 && c.prio !== 1)) p.mood = 'angry'; /* people you watched arguing are angry when you get there, whatever the call's priority */ const k = I.changed; if (k && ARRIVE[k] && (k !== 'argue' || p.scene === 'road')) p.arrive = rnd(ARRIVE[k]); }
    else if (I.changed && ARRIVE[I.changed] && I.changed !== 'argue') c.incLine = rnd(ARRIVE[I.changed]); /* a call without a written scene opens on the same line (game.js) */
    c.incSeen = { type: I.type, lvl: I.lvl, changed: I.changed || null, people: I.people.filter((a) => !a.gone).length };
    c.incPpl = I.people.filter((a) => !a.gone && !a.hide && a.look && !a.look.cat).sort((a, b) => (/^inc_b/.test(a.id) ? 1 : 0) - (/^inc_b/.test(b.id) ? 1 : 0)).slice(0, 2).map((a) => a.look); } /* the call's own people, the cast before bystanders: the album draws them when the call had no talk (watchlog.js photo) */
  // ---------------------------------------------------------------- drawing
  // smoke and steam puffs in the pixel style: a hard-edged disc, lit on the upper left, shaded on the lower right
  let PUFF = null; const puff = () => { if (PUFF) return PUFF; PUFF = {}; for (const [k, base, lit, dark] of [['s', '#8a8f99', '#b4b9c2', '#62666f'], ['w', '#dfe4ea', '#f8fafc', '#b8c0cb'], ['d', '#4a4d56', '#6b6f79', '#2e3038']]) { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = x - 7.5, dy = y - 7.5; if (dx * dx + dy * dy > 56) continue; g.fillStyle = dx + dy < -5 ? lit : dx + dy > 5 ? dark : base; g.fillRect(x, y, 1, 1); } PUFF[k] = c; } return PUFF; };
  const glowC = new Map(); const glow = (ctx, x, y, r, col, a) => { const k = col; let c = glowC.get(k); if (!c) { c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); glowC.set(k, c); } const ga = ctx.globalAlpha; ctx.globalAlpha = ga * a; ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = ga; };
  // smoke and steam: soft puffs rising and widening, drifting with the wind, each on its own phase
  // (it loops every 4 s, so a whole plume can be kept as 40 frames: see plumeAt)
  function plume(ctx, sx, sy, t, n, rise, r0, kind, a0, drift) { const P = puff()[kind]; const ga = ctx.globalAlpha, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) { const ph = ((t / 4000) + i / n) % 1, x = sx + ph * drift + Math.sin(t / 4000 * 6.283 * 3 + i * 2.1) * 2 * ph, y = sy - ph * rise, r = r0 * (1 + ph * 2.2), a = a0 * Math.min(1, (1 - ph) * 2.2) * Math.min(1, ph * 6); if (a <= .02) continue; ctx.globalAlpha = ga * a; ctx.drawImage(P, Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); } ctx.globalAlpha = ga; ctx.imageSmoothingEnabled = sm; }
  // pixel flames: four frames painted once, cycled 12 a second; a light, so no ink line (the fire is a practical)
  let FLAME = null; const flameFrames = () => { if (FLAME) return FLAME; FLAME = [0, 1, 2, 3].map((k) => { const c = document.createElement('canvas'); c.width = 18; c.height = 22; const g = c.getContext('2d');
      for (let y = 0; y < 22; y++) for (let x = 0; x < 18; x++) { const tongues = [[5, 14 + ((k * 3) % 5)], [9, 19 - k], [13, 12 + ((k * 2) % 6)]]; let v = 0; for (const [tx, th] of tongues) { const dy = 21 - y, w = Math.max(0, 3.6 * (1 - dy / th)) + (dy < 4 ? 2 : 0), wob = Math.sin((y + k * 3) * .9) * .8; if (dy <= th && Math.abs(x - tx - wob) <= w) v = Math.max(v, 1 - dy / th); }
        if (v <= 0) continue; g.fillStyle = v > .62 ? '#fef08a' : v > .32 ? '#fb923c' : '#dc2626'; g.fillRect(x, y, 1, 1); } return c; }); return FLAME; };
  function flames(ctx, sx, sy, t) { const FF = flameFrames(), F = FF[Math.floor(t / 85) % 4], F2 = FF[(Math.floor(t / 85) + 2) % 4], sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(F, Math.round(sx - 14), Math.round(sy - 33), 27, 33); ctx.drawImage(F2, Math.round(sx + 4), Math.round(sy - 24), 18, 22); ctx.drawImage(F2, Math.round(sx - 22), Math.round(sy - 18), 14, 16); ctx.imageSmoothingEnabled = sm; } /* three tongues of it, out of step */
  // a plume kept as 40 frames of its 4-second loop, each painted when first needed: one image a frame (was 20-30 puffs, 0.9 ms)
  const PLC = new Map();
  function plumeAt(ctx, sx, sy, t, key, w, h, paintAt) { let F = PLC.get(key); if (!F) { if (PLC.size > 24) PLC.clear(); F = new Array(40).fill(null); PLC.set(key, F); }
    const i = Math.floor(t / 100) % 40; let c = F[i]; if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paintAt(g, w / 2, h - 8, i * 100); F[i] = c; }
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(sx - w / 2), Math.round(sy - h + 8)); ctx.imageSmoothingEnabled = sm; }
  const FWD = (dir) => { const d = DIRV[dir & 3]; return [(d[0] - d[1]) * TW / 2, (d[0] + d[1]) * TH / 2]; }; // a map step as a screen step
  function carDraw(ctx, v, sx, sy, t, night) {
    const ga = ctx.globalAlpha; ctx.globalAlpha = ga * v.alpha; if (v.v) vehicle(ctx, sx, sy, v.dir, v.v, t, night, !!v.police); else car(ctx, sx, sy, v.dir, v.color, !!v.police, t, night, 1, v.police ? 'full' : false);
    const f = FWD(v.dir), L = Math.hypot(f[0], f[1]), ux = f[0] / L, uy = f[1] / L, fx = sx + f[0] * .62, fy = sy + f[1] * .62 - 6; /* the front bumper, a little over half a tile out, at hood height */
    if (v.crumple) { // the crumpled front: the hood buckled up, a dark crease, glass on the ground
      const bx0 = fx - ux * 9, by0 = fy - uy * 4; /* the hood, folded up into a tent: a lit slope on the upper left (the key light), a shadowed slope, and the crease in ink */
      ctx.fillStyle = v.v ? v.v.body : v.color; ctx.beginPath(); ctx.moveTo(bx0 - 7, by0 + 1); ctx.lineTo(bx0 - ux * 1, by0 - 6); ctx.lineTo(bx0 + 7, by0 - 1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,240,220,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx0 - 7, by0 + 1); ctx.lineTo(bx0 - ux * 1, by0 - 6); ctx.stroke(); /* lit edge on the key-light side */
      ctx.fillStyle = 'rgba(12,16,28,.75)'; ctx.beginPath(); ctx.moveTo(bx0 - ux * 1, by0 - 6); ctx.lineTo(bx0 + 7, by0 - 1); ctx.lineTo(bx0 + 4, by0 + 3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(12,16,28,.85)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(fx - 8, fy + 4); ctx.lineTo(fx - 3, fy + 1); ctx.lineTo(fx, fy + 5); ctx.lineTo(fx + 4, fy + 1); ctx.lineTo(fx + 8, fy + 4); ctx.stroke(); /* the bumper, pushed in */ }
    if (v.haz && Math.floor(t / 420) % 2 === 0) { const bx = sx - f[0] * .62, by = sy - f[1] * .62 - 5; ctx.fillStyle = '#fbbf24'; ctx.fillRect(fx - uy * 6 - 1, fy + 3, 2, 2); ctx.fillRect(fx + uy * 6 - 1, fy + 3, 2, 2); ctx.fillRect(bx - uy * 6 - 1, by, 2, 2); ctx.fillRect(bx + uy * 6 - 1, by, 2, 2); glow(ctx, fx, fy + 4, night ? 12 : 7, '251,191,36', night ? .4 : .3); glow(ctx, bx, by + 1, night ? 12 : 7, '251,191,36', night ? .4 : .3); } /* hazards: the one light at a crash */
    if (v.steam) plumeAt(ctx, fx - ux * 6, fy - 4, t + v.x * 300, 'steam', 48, 72, (g, x, y, tt) => plume(g, x, y, tt, 7, 34, 4.2, 'w', .75, 8));
    if (v.kid) { /* the new driver, frozen behind the wheel */ }
    ctx.globalAlpha = ga; }
  const winUp = (bh) => (bh > 70 ? bh * .62 : Math.min(Math.max(22, bh * .42), bh - 12)); // how far up its wall the smoking window sits
  function fxDraw(ctx, f, sx, sy, t, night, X) {
    const k = f.k;
    if (k === 'smoke') { const am = Math.max(.7, f.amt), hot = !!f.hot, bh = f.bh || 40, wy = sy - winUp(bh), roof = sy - bh, st = f.face ? [-11, 5.5] : [11, 5.5]; /* a window up the wall; the face runs this way on screen */
      if (hot) { glow(ctx, sx, wy, night ? 60 : 40, '249,115,22', (night ? .55 : .36) + Math.sin(t / 90) * .07);
        for (const k2 of [-1, 1]) { const fl = .55 + Math.sin(t / 70 + k2 * 2) * .2; ctx.fillStyle = 'rgba(251,146,60,' + fl + ')'; ctx.fillRect(Math.round(sx + st[0] * k2 * 1.6 - 4), Math.round(wy + st[1] * k2 * 1.6 - 6), 8, 9); } /* the rooms beside it, glowing orange */
        ctx.fillStyle = 'rgba(12,16,28,.9)'; ctx.fillRect(Math.round(sx - 9), Math.round(wy - 10), 18, 16); ctx.fillStyle = 'rgba(15,18,26,.4)'; ctx.fillRect(Math.round(sx - 10), Math.round(wy - 30), 20, 20); flames(ctx, sx, wy + 6, t); } /* the blown-out window, scorched above, flames in it */
      else { ctx.fillStyle = 'rgba(55,58,66,.85)'; ctx.fillRect(Math.round(sx - 7), Math.round(wy - 8), 14, 12); } /* a window gone gray with smoke */
      const ab = Math.round(am * 4) / 4; plumeAt(ctx, sx, wy - 6, t, 'win|' + (hot ? 1 : 0) + '|' + ab + '|' + (night ? 1 : 0), 80, 120, (g, x, y, tt) => plume(g, x, y, tt, 8, 60, 4 + 2 * ab, night ? 'w' : 's', .7, 14)); /* smoke pouring out of the window and up the wall */
      if (hot || ab >= 1) plumeAt(ctx, sx + 6, roof, t + 1300, 'sm|' + (hot ? 1 : 0) + '|' + ab + '|' + (night ? 1 : 0), 150, 300, (g, x, y, tt) => { plume(g, x, y, tt, hot ? 18 : 14, (hot ? 120 : 80) + 60 * ab, (hot ? 8 : 6) + 3.5 * ab, night ? 's' : 'd', hot ? .86 : .74, 22); plume(g, x + 4, y - 4, tt + 900, hot ? 12 : 9, (hot ? 100 : 70) + 45 * ab, (hot ? 6 : 5) + 2.5 * ab, night ? 'w' : 's', .55, 16); }); /* the column off the roof, seen from blocks away */
      if (hot) { ctx.fillStyle = '#fbbf24'; for (let i = 0; i < 6; i++) { const ph = ((t / 1000) * (.5 + (i % 3) * .15) + i / 6) % 1; if (ph > .7) continue; ctx.globalAlpha = (1 - ph / .7); ctx.fillRect(Math.round(sx + Math.sin(t / 300 + i * 2) * 6 * ph + (i - 3) * 2), Math.round(wy - 12 - ph * 50), 1, 1); } ctx.globalAlpha = 1; } /* embers */
      return; }
    if ((k === 'puff' || k === 'pop') && f.flinch && (X.t % f.every) < .15) X.flinchT = t + 420; /* a bang: everyone near it flinches */
    if (k === 'puff') { const ph = (X.t % f.every) / f.every; if (ph < .25) plume(ctx, sx, sy - 4, t, 4, 16, 3 + ph * 8, 'd', .7 * (1 - ph * 4), -4); return; }
    if (k === 'pop') { const ph = (X.t % f.every) / f.every; if (ph < .08) { const r = 6 + ph * 90; glow(ctx, sx, sy - 6, r, '255,214,120', .8 - ph * 8); for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283, q = 3 + ph * 120; ctx.fillStyle = i % 2 ? '#fde68a' : '#f87171'; ctx.fillRect(sx + Math.cos(an) * q, sy - 6 + Math.sin(an) * q * .6, 1.5, 1.5); } } else if (ph < .4) plume(ctx, sx, sy - 6, t, 3, 14, 3, 's', .4, 3); return; }
    if (k === 'flood') { ctx.fillStyle = '#374151'; ctx.fillRect(sx - 1, sy - 34, 2, 34); ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx - 4, sy - 37, 8, 3); if (night) glow(ctx, sx, sy - 34, 40, '226,232,240', .32); return; }
    if (k === 'spark') { if (!X.people.some((a) => a.anim === 'crouch' && !a.gone)) return; if (Math.floor(t / 90) % 5 < 2) { glow(ctx, sx, sy - 4, 7, '253,224,71', .8); ctx.fillStyle = '#fef08a'; for (let i = 0; i < 4; i++) ctx.fillRect(sx + Math.sin(t / 37 + i * 3) * 4, sy - 4 - Math.abs(Math.cos(t / 41 + i)) * 4, 1, 1); } return; }
    if (k === 'paint') { ctx.fillStyle = 'rgba(236,72,153,.85)'; ctx.fillRect(sx - 4, sy - 10, 7, 2); ctx.fillStyle = 'rgba(56,189,248,.85)'; ctx.fillRect(sx - 2, sy - 8, 6, 2); return; }
    if (k === 'glass') { ctx.fillStyle = 'rgba(219,234,254,.85)'; for (let i = 0; i < 9; i++) ctx.fillRect(sx + ((i * 37) % 17) - 8, sy + ((i * 23) % 7) - 3, 1, 1); return; }
    if (k === 'oil') { ctx.fillStyle = 'rgba(15,18,26,.6)'; ctx.beginPath(); ctx.ellipse(sx, sy, 14, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(167,139,250,.25)'; ctx.fillRect(sx - 6, sy - 1, 9, 1); return; }
    if (k === 'cone') { ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(sx, sy - 9); ctx.lineTo(sx + 3, sy); ctx.lineTo(sx - 3, sy); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx - 2, sy - 5, 4, 1); return; }
    if (k === 'mail') { ctx.fillStyle = '#e5e7eb'; ctx.fillRect(sx - 5, sy - 3, 6, 3); ctx.fillStyle = '#fde68a'; ctx.fillRect(sx - 2, sy - 4, 6, 3); ctx.fillStyle = '#93c5fd'; ctx.fillRect(sx, sy - 2, 5, 2); return; } /* days of mail on the step */
    if (k === 'blind') { if (Math.floor(t / 1700) % 4 === 0) { ctx.fillStyle = night ? 'rgba(253,230,138,.6)' : 'rgba(15,23,42,.5)'; ctx.fillRect(sx - 2, sy - 22, 3, 6); } return; } /* a blind moves in the window */
    if (k === 'notes') { const ph = (t / 900) % 1; ctx.fillStyle = 'rgba(232,236,242,' + (1 - ph) + ')'; ctx.fillRect(sx + ph * 6, sy - 4 - ph * 14, 2, 3); ctx.fillRect(sx + 2 + ph * 6, sy - 5 - ph * 14, 1, 1); return; } /* bass through the wall */
    if (k === 'honk') { if (f.every && (X.t % f.every) < .6) H.speech && H.speech(sx, sy - 30, 'HONK'); return; }
    if (k === 'bin') { ctx.fillStyle = '#1f4d3a'; ctx.fillRect(sx - 7, sy - 9, 14, 9); ctx.fillStyle = '#16362a'; ctx.fillRect(sx - 8, sy - 11, 16, 2); return; }
    if (k === 'bag') { ctx.fillStyle = '#374151'; ctx.fillRect(sx - 3, sy - 5, 6, 5); return; }
    if (k === 'door') { ctx.fillStyle = night ? 'rgba(253,230,138,.5)' : 'rgba(15,23,42,.5)'; ctx.fillRect(sx - 1, sy - 16, 3, 14); return; } /* a door that isn't shut */
    if (k === 'engine') { const v = f._v || (f._v = { kind: 'van', body: '#b91c1c', side: '#b91c1c', text: 'FIRE', scale: 1.2 }); vehicle(ctx, sx, sy, f.dir || 0, v, t, night, true); }
  }
  // every pose a staged person will strike, painted in the sprite worker as soon as the incident is staged, so a gesture's
  // first frame is never drawn on the main thread mid-drive (optimization pass: the first seconds of an incident in view)
  const ARGUE = ['raise', 'hip+hip', 'raise+raise', ''], POSES = { argue: ARGUE, shout: ['raise+raise', 'up', 'raise'], phone: ['mic'], phonepace: ['mic'], point: ['raise'], handsup: ['up+up'], show: ['raise', 'hold'], hold: ['hold+hold'], hand: ['cross'], arms: ['cross+cross'], sitarms: ['cross+cross'], knock: ['raise'], watch: ['cross+cross', 'hip', 'raise+raise'], play: ['up'], doors: ['raise'], crouch: ['up+up'], sit: ['mic'] };
  function warm(X) { for (const a of X.people) { const o = a.o, g0 = o.gest; for (const g of [''].concat(POSES[a.anim] || [])) { o.gest = g; try { folkWarm(o, a.key); } catch (e) {} } o.gest = g0; } }
  // what a person is doing this frame: the pose (both arms when it takes both), facing, a hop in an argument
  function pose(a, X, t) { const o = a.o; let g = '', wave = false; const anim = a.go && !a.leave && a.anim !== 'argue' ? 'walk' : a.anim, k = Math.floor((t / 1000) * (1.7 + X.lvl * .5) + a.ph * 3);
    if (a.first == null) { a.first = 1; o.gest = ''; return; } /* the first frame is the rest pose, so the sprite's design never bakes a gesture in */
    switch (anim) {
      case 'argue': g = ARGUE[k % 4]; break;
      case 'shout': g = ['raise+raise', 'up', '', 'raise'][k % 4]; break;
      case 'phone': case 'phonepace': g = 'mic'; break;
      case 'point': g = 'raise'; break;
      case 'wave': wave = true; break;
      case 'handsup': g = 'up+up'; break;
      case 'show': g = k % 3 ? 'raise' : 'hold'; break;
      case 'hold': g = 'hold+hold'; break;
      case 'hand': g = 'cross'; break;
      case 'arms': case 'sitarms': g = 'cross+cross'; break;
      case 'knock': g = Math.floor(t / 260) % 2 ? 'raise' : ''; break;
      case 'watch': g = (k >> 2) % 3 === 0 ? 'cross+cross' : (k >> 2) % 3 === 1 ? 'hip' : ''; break;
      case 'play': g = k % 4 === 0 ? 'up' : ''; break;
      case 'doors': g = a.go ? '' : 'raise'; break;
      case 'crouch': break;
    }
    if (a.anim2 === 'phone' && !g) g = 'mic'; if (X.flinchT > t && anim !== 'run') g = 'raise+raise'; /* the flinch: hands come up */
    o.gest = g; o.wave = wave && !o.moving;
    if (!o.moving) { const tg = a.tgt && (a.tgt.x != null ? [a.tgt.x, a.tgt.y] : a.tgt), to = anim === 'wave' || (X.arrived && !a.go) ? [H.P.x, H.P.y] : tg; if (to) o.dir8 = dir8(to[0] - a.x, to[1] - a.y); } }
  function personDraw(ctx, a, X, sx, sy, t, night) {
    pose(a, X, t); const o = a.o, hop = (a.anim === 'argue' || a.anim === 'shout') && !o.moving && !H.still() ? -Math.max(0, Math.sin(t / 160 + a.ph)) * (1 + X.lvl * .5) : 0, dip = a.anim === 'crouch' ? 5 : a.anim === 'sit' || a.anim === 'sitarms' ? 7 : 0;
    if (X.flinchT > t && !H.still()) sx += Math.sin(t / 22 + a.ph) * 1.4 * ((X.flinchT - t) / 420);
    const ga = ctx.globalAlpha; ctx.globalAlpha = ga * a.alpha * (X.fade != null ? Math.max(0, Math.min(1, X.fade * 2)) : 1);
    if (a.anim === 'crouch') { ctx.save(); ctx.translate(sx, sy); ctx.scale(1, .8); personFast(ctx, 0, 0, o, t, a.key); ctx.restore(); } else personFast(ctx, sx, sy + dip + hop - (a.high ? 46 : 0), o, t, a.key);
    if (a.gun && !a.gone && a.anim !== 'run') { const d = o.dir8 == null ? 2 : o.dir8, sd = d >= 1 && d <= 3 ? 1 : d >= 5 || d === 0 ? -1 : 1, y0 = sy + dip + hop, up = a.gun === 'hand' && /raise/.test(o.gest || ''), low = a.gun === 'low';
      const gx = Math.round(sx + sd * (a.gun === 'belt' ? 3 : up ? 8 : 6)), gy = Math.round(y0 - (a.gun === 'belt' ? 19 : up ? 34 : low ? 16 : 22)); ctx.fillStyle = 'rgba(12,16,28,.9)';
      if (a.gun === 'belt') { ctx.fillRect(gx - 1, gy - 1, 4, 5); ctx.fillStyle = '#3a3f4a'; ctx.fillRect(gx, gy, 2, 3); } /* the grip over the waistband */
      else { ctx.fillRect(gx - (sd > 0 ? 0 : 6), gy - 1, 7, 4); ctx.fillStyle = '#3a3f4a'; ctx.fillRect(gx - (sd > 0 ? -1 : 5), gy, 5, 2); ctx.fillRect(gx - (sd > 0 ? 0 : 1), gy + 1, 2, 3); } } /* a pistol in the hand, the way dispatch described it */
    if (a.light && night && !a.gone) { const lx = sx + Math.sin(t / 600 + a.ph) * 6, ly = sy - 12; glow(ctx, lx, ly, 10, '255,240,200', .55 + Math.sin(t / 130) * .1); }
    if (a.flinch > t) { /* drawn shifted by the flinch below */ }
    ctx.globalAlpha = ga;
    if (a.shout && !X.arrived && X.near < 13 && SHOUT[a.shout].length && Math.floor((t / 1000 + a.ph) / 3.4) % 2 === 0 && (t / 1000 + a.ph) % 3.4 < 1.6) { const pool = SHOUT[a.shout], line = pool[Math.floor((t / 1000 + a.ph) / 6.8) % pool.length]; H.speech && H.speech(sx, sy - 58, line); } /* raised voices you can read from the car */
  }
  function draw(list, vis, ctx, t) {
    if (H.inside()) return; const night = H.night();
    for (const X of [I, OLD]) { if (!X) continue;
      for (const a of X.people) { if (a.gone) continue; const q = iso(a.x, a.y), sx = q[0], sy = q[1]; if (!vis(sx, sy)) continue; a._sx = sx; a._sy = sy; const it = a._it || (a._it = { d: 0, f: () => personDraw(ctx, a, X, a._sx, a._sy, performance.now(), night) }); it.d = a.x + a.y; list.push(it); }
      for (const v of X.cars) { if (v.gone) continue; const q = iso(v.x, v.y), sx = q[0], sy = q[1]; if (!vis(sx, sy)) continue; v._sx = sx; v._sy = sy; v.alpha = X.fade != null ? Math.max(0, Math.min(1, X.fade * 2)) : 1; const it = v._it || (v._it = { d: 0, f: () => carDraw(ctx, v, v._sx, v._sy, performance.now(), night) }); it.d = v.x + v.y; list.push(it); }
      for (const f of X.fx) { const q = iso(f.x, f.y), sx = q[0], sy = q[1]; if (!vis(sx, sy)) continue; f._sx = sx; f._sy = sy; const it = f._it || (f._it = { d: 0, f: () => { const ga = ctx.globalAlpha; if (X.fade != null) ctx.globalAlpha = Math.max(0, Math.min(1, X.fade * 2)); fxDraw(ctx, f, f._sx, f._sy, performance.now(), night, X); ctx.globalAlpha = ga; } }); it.d = f.x + f.y + (f.k === 'smoke' ? 40 : f.k === 'glass' || f.k === 'oil' || f.k === 'paint' ? -1 : 0); list.push(it); } }
  }
  // ---------------------------------------------------------------- the scene stage (storycine.js, backdrop.js)
  // the real place around a scene (backdrop.js): the building there and its sign, the lamp and trees, the hour, the weather,
  // the district, and what the street shows right now (smoke, a crash, a stop)
  function place(lot, kind, h, c, lines) { const inside = H.inside2(), W = H.W(), FX = H.FX(), P = H.P, Wd = inside ? inside.O.W : W, fx0 = inside ? inside.O.FX : FX, l = inside ? inside.lot : lot || (c ? (W.lots || []).find((x) => x.door && Math.abs(x.door[0] + .5 - c.x) < 1.6 && Math.abs(x.door[1] + .5 - c.y) < 1.6) : null), D = (Wd && Wd.D) || W.D; /* a call at a door is at that building */
    const b = l && (l.bld || (Wd.buildings || []).find((b2) => b2.x >= l.ox && b2.x <= l.ox + 8 && b2.y >= l.oy && b2.y <= l.oy + 8)); const at = c ? [c.x, c.y] : l && l.door ? l.door : [P.x, P.y], pr = {};
    if (!inside) for (const p of W.props || []) { if (Math.abs(p.x - at[0]) > 4 || Math.abs(p.y - at[1]) > 4) continue; if (p.t === 'lamp') pr.lamp = true; else if (p.t === 'palm') pr.palm = true; else if (p.t === 'tree') pr.tree = true; else if (p.t === 'hydrant') pr.hydrant = true; }
    const txt = (lines || []).map((x) => (Array.isArray(x) && typeof x[1] === 'string' ? x[1] : '')).join(' ') + ' ' + (c ? c.title + ' ' + (c.text || '') : ''), cues = [], ic = I && c && I.c === c ? I : null;
    if (/\b(smoke|fire|burn(ed|ing|t)?|dumpster)\b/i.test(txt) && !/fireworks|fire (a|the|your) (pistol|gun|weapon)|ceasefire|cease fire|range/i.test(txt)) cues.push('smoke'); if (ic && ic.cars.some((v) => v.crumple)) cues.push('crash'); else if (kind === 'stop' && /\b(stop|pull(ed)? over|citation|ticket|red light|plate)\b/i.test(c ? c.title + ' ' + (c.text || '') : txt) && !(ic && ic.type !== 'driver' && !/^de:citation$/.test(ic.type))) cues.push('stop'); /* their car and your cruiser only on a real stop */
    const cars = ic ? ic.cars.filter((v) => !v.police) : [];
    return { kind, inside: !!inside, lot: l && l.kind, name: l && l.name, sign: (l && l.sign) || (b && b.sign) || '', bld: b ? { color: b.color, awning: b.awning, roof: b.roof, style: b.style } : null, did: D ? D.id : W.did, dcol: D && D.color, theme: D && D.theme, hour: h, rain: !!(fx0 && fx0.rain), storm: !!(fx0 && fx0.storm), fog: !!(fx0 && fx0.fog), props: pr, cues, carA: cars[0] && cars[0].color, carB: cars[1] && cars[1].color }; }
  // who else is really standing there (incident.js), as stage extras: [speaker id, pose]
  const EXPOSE = { argue: 'argue', shout: 'argue', phone: 'phone', phonepace: 'phone', point: 'point', wave: 'wave', handsup: 'hands', watch: 'arms', arms: 'arms', show: 'point' };
  // the scene's named people first (they may speak), then the bystanders; [stage id, pose, the id they speak as]
  function extras(c, who) { const ic = I; if (!ic || !c || ic.c !== c) return []; return ic.people.filter((a) => !a.gone && a.id !== who && !a.hide).sort((a, b) => (/^inc_b/.test(a.id) ? 1 : 0) - (/^inc_b/.test(b.id) ? 1 : 0)).slice(0, 5).map((a, i) => [H.sayAs('stx' + i, { name: a.name, icon: '', look: a.look }), EXPOSE[a.anim] || null, a.id, a.gun || null]); }
  // who stands opposite you on the stage: on a call played as a scene (callplay.js), its first speaker who is really on the
  // street, else its first speaker; otherwise the caller the game opens on (null: game.js keeps its own pick)
  function who(c, lines) { if (!c || !c.cplay) return null; const here = new Set(I && I.c === c ? I.people.filter((a) => !a.gone && !a.hide).map((a) => a.id) : []), sp = (lines || []).filter((l) => Array.isArray(l) && typeof l[1] === 'string' && /^cp_/.test(l[0])).map((l) => l[0]);
    return sp.find((id) => here.has(id)) || sp[0] || null; }

  // the call's name tag [x, y] (game.js): 66 px over its pin, slid sideways off a smoking or burning window (owner's phone)
  const TAG = [0, 0];
  function tag(c, sx, sy, txt) { TAG[0] = sx; TAG[1] = sy - 66; const X = I && I.c === c ? I : null; if (!X) return TAG; const hw = (txt || '').length * 3.3 + 10, y0 = sy - 76, y1 = sy - 56;
    for (const f of X.fx) { if (f.k !== 'smoke') continue; const q = iso(f.x, f.y), wy = q[1] - winUp(f.bh || 40); if (sx + hw > q[0] - 28 && sx - hw < q[0] + 28 && y1 > wy - (f.hot ? 36 : 14) && y0 < wy + 10) TAG[0] = q[0] >= sx ? q[0] - 30 - hw : q[0] + 30 + hw; }
    return TAG; }
  // ---------------------------------------------------------------- the maps
  // the icon says what is happening now, not just what the call was: flames, an argument, someone running, a crowd
  const nowIcon = (X) => { if (X.fx.some((f) => f.k === 'smoke' && f.hot)) return 'fire'; if (X.people.some((a) => !a.gone && a.go && a.leave && a.anim === 'run')) return 'dash'; if (X.people.some((a) => !a.gone && a.anim === 'argue')) return 'speech'; if (X.changed === 'crowd') return 'eyes'; return ICON[X.type] || 'warn'; };
  // optimization: the minimap asks every frame; kept for 100 ms (people move on the 10 Hz tick), not rebuilt 60 times a second
  let LV = null, LVT = 0, LVI = null; const live = () => { if (!I) return null; const n = performance.now(); if (LV && LVI === I && n - LVT < 100) return LV; LVT = n; LVI = I; return (LV = live0()); };
  const live0 = () => { return { x: I.ax + .5, y: I.ay + .5, icon: nowIcon(I), lvl: I.lvl, type: I.type, dots: I.people.filter((a) => !a.gone).map((a) => [a.x, a.y, a.o.kit ? a.o.kit.shirt : a.look.shirt || '#e5e7eb', a.o.moving ? 1 : 0]).concat(I.cars.filter((v) => !v.gone).map((v) => [v.x, v.y, v.police ? '#1d4ed8' : v.v ? v.v.body : v.color, 2])), prio: I.c.prio }; };
  // the minimap (game.js drawMini): a pulse that quickens as it heats up, the people as live dots, the icon above
  function mini(g, mm, s, Z, U) { const L = live(); if (!L) return; const t = performance.now(), at = (x, y) => [mm.a * x * s + mm.c * y * s + mm.e, mm.b * x * s + mm.d * y * s + mm.f], [X, Y] = at(L.x, L.y), per = 1400 - L.lvl * 300, ph = (t % per) / per, col = L.prio === 1 ? '255,59,78' : '245,184,0';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgba(' + col + ',' + (1 - ph) + ')'; g.lineWidth = 1.6 * U; g.beginPath(); g.arc(X, Y, (5 + ph * 14) * U, 0, 6.283); g.stroke();
    for (const d of L.dots) { const [x, y] = at(d[0], d[1]); g.fillStyle = '#060a12'; g.fillRect(x - 1.6 * U, y - 1.6 * U, 3.2 * U, 3.2 * U); g.fillStyle = d[2]; g.fillRect(x - 1 * U, y - 1 * U, 2 * U, 2 * U); }
    const ic = iconImg(L.icon, Math.round(12 * U)); if (ic) g.drawImage(ic, Math.round(X - 6 * U), Math.round(Y - 20 * U)); g.restore(); }
  // the icon over the call, painted once per icon and size (it was drawn from its vector shapes every minimap frame)
  const ICONS = new Map(); function iconImg(name, px) { const k = name + '|' + px; if (ICONS.has(k)) return ICONS.get(k); let c = null; try { c = document.createElement('canvas'); c.width = c.height = Math.max(4, px); paint(c.getContext('2d'), name, 0, 0, px); } catch (e) { c = null; } if (ICONS.size > 40) ICONS.clear(); ICONS.set(k, c); return c; }
  return { tick, draw, arrive, live, mini, tag, typeOf, family, place, extras, who, ready, get STAGE() { return STAGE; }, busy: () => H.busy(), get cur() { return I; }, _stage: stage, iconImg, _use: (X) => { I = X; }, clear: () => { I = null; OLD = null; }, restage: (c) => { I = null; OLD = null; if (c) { c._inc = 0; c.cpPre = undefined; } } };
}
