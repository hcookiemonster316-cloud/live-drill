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
    X.side = (() => { const seen = new Map(), q = [[X.ax, X.ay, 0]]; seen.set(X.ax + ',' + X.ay, 0); while (q.length) { const [x, y, d] = q.shift(); if (d >= 5) continue; for (const [a, b] of DIRV) { const nx = x + a, ny = y + b, k = nx + ',' + ny; if (seen.has(k) || !walkOK(nx, ny)) continue; seen.set(k, d + 1); q.push([nx, ny, d + 1]); } } return seen; })();
    X.walk = (dx, dy) => { const tx = X.ax + (dx || 0), ty = X.ay + (dy || 0); let best = null, bd = 1e9; for (const [k, d] of X.side) { if (X.used.has(k)) continue; const [x, y] = k.split(',').map(Number), e = Math.hypot(x - tx, y - ty) + d * .05; if (e < bd) { bd = e; best = [x, y, k]; } }
      if (!best) return [X.ax + .5 + (Math.random() - .5) * .6, X.ay + .5 + (Math.random() - .5) * .6]; X.used.add(best[2]); return [best[0] + .5 + (Math.random() - .5) * .3, best[1] + .5 + (Math.random() - .5) * .3]; };
    // the nearest road and which way it runs
    X.road = () => { if (X._rd !== undefined) return X._rd; let best = null, bd = 1e9; for (let oy = -7; oy <= 7; oy++) for (let ox = -7; ox <= 7; ox++) { const x = X.ax + ox, y = X.ay + oy; if (!roadOK(x, y)) continue; const d = ox * ox + oy * oy; if (d < bd) { bd = d; best = [x, y]; } }
      if (!best) return (X._rd = null); const [x, y] = best, along = (roadOK(x + 1, y) ? 1 : 0) + (roadOK(x - 1, y) ? 1 : 0) >= (roadOK(x, y + 1) ? 1 : 0) + (roadOK(x, y - 1) ? 1 : 0) ? 0 : 1; return (X._rd = { x: x + .5, y: y + .5, axis: along }); };
    // a person: a callplay role (same look as the scene), a named extra, or someone from the block
    X.look = (id, name, role) => { const T0 = H.TEMP, t0 = T0[id]; T0[id] = { name, icon: '', role: role || '' }; try { return H.castLook(id); } finally { if (t0) T0[id] = t0; else delete T0[id]; } }; /* the look the scene will give them once it names them (game.js castLook) */
    X.cast = (k) => { const p = c.cpPre; if (!p || !p.names[k]) return null; return { id: 'cp_' + k, name: p.names[k][0], look: X.look('cp_' + k, p.names[k][0], p.roles[k] + ' · ' + c.where) }; };
    X.ped = (o) => ({ id: 'inc_b' + (++seq), name: 'Bystander', look: Object.assign({ ph: Math.random() * 9, skin: rnd(SKIN), shirt: rnd(SHIRT), hair: rnd(HAIR), pants: rnd(PANTS), face: 1 }, o || {}) });
    X.add = (who, at, anim, o) => { if (!who || !who.look) return null; const a = Object.assign({ id: who.id, name: who.name, look: who.look, x: at[0], y: at[1], hx: at[0], hy: at[1], anim: anim || 'idle', ph: Math.random() * 9, sp: 1.2, s: who.look.kid ? .72 : 1, gone: false, alpha: 1 }, o || {}); a.o = Object.assign({}, who.look, { moving: false, face: 1, ph: a.ph, glance: false, gest: '', s: a.s }); const sit = a.anim === 'sit' || a.anim === 'sitarms'; a.key = 'inc' + a.id + '|' + a.name + (sit ? '|s' : ''); if (sit) a.o.sit = 1; Object.defineProperty(a.o, 'ent', { value: a.o }); X.people.push(a); return a; };
    X.car = (at, dir, o) => { const v = Object.assign({ x: at[0], y: at[1], dir, color: rnd(CARC), crumple: 0, steam: 0, haz: 0, alpha: 1 }, o || {}); X.cars.push(v); return v; };
    X.fxAt = (k, at, o) => { const f = Object.assign({ k, x: at[0], y: at[1], amt: 1 }, o || {}); X.fx.push(f); return f; };
    X.at = (t, fn) => X.ev.push({ t, fn }); // something that happens t seconds after the call goes out (or when you come near: t < 0 is a distance)
    X.near0 = (d, fn) => X.ev.push({ d, fn });
    return X;
  }
  // which staging a call gets: its scene in callplay.js, its de-escalation or patrol job, or the words of the call
  function typeOf(c) {
    if (c.pursuit || c.sq || c.ops === 'traffic' || c.thread) return null;
    if (c.deesc) return 'de:' + c.deesc; if (c.ops) return 'op:' + c.ops;
    const p = H.pre ? H.pre(c) : null; if (p) return p.scene;
    const t = (c.title || '') + ' ' + (c.text || '');
    return /fire|smoke|burning/i.test(t) ? 'fire' : /crash|collision|wreck|fender|rear-?ended/i.test(t) ? 'road' : /domestic|yelling at|screaming|argu/i.test(t) ? 'domestic' : /shoplift|stole|theft|robbery|snatch|drive-off|took off with/i.test(t) ? 'theft'
      : /car doors|suspicious|prowler|loiter|casing/i.test(t) ? 'suspicious' : /fight|disturb|noise|shouting|crowd|party/i.test(t) ? 'disturb' : null;
  }
  const ICON = { prowler: 'flashlight', unsecured: 'warn', gunpublic: 'warn', shots: 'warn', barricade: 'warn', road: 'cruiser', driver: 'trafficlight', range: 'shield', line: 'shield', officer: 'siren', hazard: 'barrier', welfare: 'house', active: 'siren',
    'de:lockout': 'speech', 'de:citation': 'speech', 'de:fender': 'cruiser', 'de:teen': 'store', 'de:smoke': 'fire', 'de:followed': 'speech', 'de:garage': 'eyes', 'de:noise': 'speaker', 'op:welfare': 'house', 'op:warrant': 'house', 'op:business': 'store',
    fire: 'fire', domestic: 'speech', theft: 'dash', suspicious: 'eyes', disturb: 'speech' };
  // each staging: who stands where, what they do, and how it moves on while you drive. Every one reads the call's own
  // roll (X.cast) and says only what dispatch said or what the scene will say.
  const STAGE = {
    prowler(X) { const T0 = X.c.cpPre.truth, fm = X.add(X.cast('caller'), X.walk(0, 0), 'phone', { look2: 1 }); X.fxAt('flood', X.walk(1, -1));
      const at = X.walk(3, -3), who = T0 === 'kid' ? { id: 'cp_kid', name: 'The kid', look: X.look('cp_kid', 'The kid', 'Row six') } : T0 === 'cold' ? { id: 'cp_man', name: 'The man in the boxcar', look: X.look('cp_man', 'The man in the boxcar', 'Row six') } : X.ped({ shirt: '#2b2f38', pants: '#1c1c1c', top: 'hoodie' });
      const p = X.add(who, at, T0 === 'cold' ? 'sit' : 'crouch', { tgt: [at[0] + 1, at[1]], light: T0 !== 'cold', hide: 1 }); if (p) p.s = T0 === 'kid' ? .86 : 1;
      if (fm) fm.tgt = p || at; if (T0 === 'kid' && p) X.fxAt('paint', [at[0] + .6, at[1] - .2]);
      if (T0 === 'thief' && p) { X.fxAt('spark', [at[0] + .6, at[1]]); const run = () => { if (!p.gone && p.anim !== 'run') { p.anim = 'run'; p.sp = 3.4; p.go = [at[0] + 6, at[1] - 6]; p.leave = 1; X.changed = 'left'; } }; X.at(40, run); X.near0(14, run); }
      X.near0(12, () => { if (fm) fm.anim = 'wave'; }); },
    unsecured(X) { const nb = X.add(X.cast('caller'), X.walk(3, 1), 'point'); const k1 = X.add(X.ped({ kid: true, shirt: '#f59e0b' }), X.walk(-1, 1), 'play'), k2 = X.add(X.ped({ kid: true, shirt: '#22c55e' }), X.walk(0, 2), 'play');
      if (nb) nb.tgt = [X.ax + .5, X.ay - .5]; if (k1) k1.tgt = k2; if (k2) k2.tgt = k1; X.near0(10, () => { if (nb) nb.anim = 'wave'; }); },
    gunpublic(X) { const T0 = X.c.cpPre.truth, sj = X.cast('subj'), at = X.walk(0, 0), sp = sj ? Object.assign({}, sj, T0 === 'toy' ? { look: Object.assign({}, sj.look, { kid: true }) } : {}) : null;
      const s = X.add(sp, at, T0 === 'sale' ? 'idle' : 'show', { gun: 1 }); const fr = T0 !== 'toy' ? X.add(X.ped(), X.walk(1, 0), 'watch', { tgt: s }) : null; if (s && fr) s.tgt = fr;
      const cl = X.add(X.cast('caller'), X.walk(-5, 3), 'phone', { tgt: s }); const by = [X.add(X.ped(), X.walk(-2, -2), 'watch', { tgt: s }), X.add(X.ped({ acc: 'coffee' }), X.walk(2, -3), 'watch', { tgt: s })];
      X.at(15, () => { by.forEach((b) => { if (b) { b.anim = 'run'; b.sp = 2.6; b.go = [b.x - 5, b.y + 4]; b.leave = 1; } }); X.changed = 'cleared'; }); if (T0 === 'sale' && s) X.fxAt('bag', [at[0] + .3, at[1] + .2]); void cl; },
    shots(X) { const T0 = X.c.cpPre.truth, cl = X.add(X.cast('caller'), X.walk(-2, 1), 'crouch', { tgt: [X.ax + 3, X.ay - 2] }), by = X.add(X.ped(), X.walk(2, 2), 'crouch', { tgt: [X.ax + 3, X.ay - 2] });
      if (T0 === 'fireworks') { const k1 = X.add(X.ped({ kid: true, shirt: '#ef4444' }), X.walk(4, -3), 'play'), k2 = X.add(X.ped({ kid: true, shirt: '#3b82f6' }), X.walk(5, -2), 'play'); if (k1) k1.tgt = k2; if (k2) k2.tgt = k1; X.fxAt('pop', X.walk(4, -2), { every: 4.5, flinch: 1 }); X.fxAt('bin', [X.ax + 4.2, X.ay - 3.6]); }
      else if (T0 === 'backfire') { const rd = X.road(); if (rd) { const v = X.car([rd.x, rd.y], rd.axis, { v: { kind: 'van', body: '#f5f5f5', side: '#f5f5f5', text: 'PARCEL' } }); X.fxAt('puff', [rd.x - DIRV[rd.axis][0] * .9, rd.y - DIRV[rd.axis][1] * .9], { every: 6, flinch: 1, car: v }); } }
      else { const rd = X.road(); if (rd) { const v = X.car([rd.x, rd.y], rd.axis, { color: '#111827' }); X.at(4, () => { v.go = 14; X.changed = 'left'; }); } }
      void cl; void by; },
    barricade(X) { const mg = X.add(X.cast('caller'), X.walk(2, 2), 'phone', { tgt: [X.ax + .5, X.ay - .5] }); X.fxAt('blind', [X.ax + .5, X.ay - .6]);
      const crowd = []; const more = () => { if (crowd.length >= 6) return; const b = X.add(X.ped(), X.walk(2 + (crowd.length % 3), 1 + Math.floor(crowd.length / 3)), 'watch', { tgt: [X.ax + .5, X.ay - .5], from: [X.ax + .5, X.ay] }); if (b) { crowd.push(b); X.lvl = Math.min(3, Math.floor(crowd.length / 2)); X.changed = crowd.length >= 4 ? 'crowd' : X.changed; } };
      more(); more(); for (let k = 1; k <= 5; k++) X.at(k * 11, more); void mg; },
    road(X) { const T0 = X.c.cpPre.truth, rd = X.road() || { x: X.ax + .5, y: X.ay + .5, axis: 0 }, v = DIRV[rd.axis];
      X.car([rd.x - v[0] * .66, rd.y - v[1] * .66], rd.axis, { crumple: 1, steam: 1, haz: 1 }); X.car([rd.x + v[0] * .66, rd.y + v[1] * .66], (rd.axis + 2) % 4, { crumple: 1, haz: 1, color: rnd(CARC) });
      const dr = X.add(X.cast('driver'), X.walk(0, 0), 'sit', { tgt: [rd.x, rd.y] }), ot = X.add(X.cast('other'), X.walk(1, 1), T0 === 'noins' ? 'phonepace' : 'pace', { tgt: dr }); X.fxAt('glass', [rd.x + .1, rd.y + .1]);
      if (dr && T0 === 'phone') dr.anim2 = 'phone'; const by = X.add(X.ped(), X.walk(-3, 2), 'watch', { tgt: [rd.x, rd.y] }); void by;
      X.at(30, () => { if (ot && dr) { ot.anim = 'argue'; ot.go = [dr.x + .7, dr.y + .3]; X.lvl = 2; X.changed = 'argue'; } }); },
    driver(X) { const T0 = X.c.cpPre.truth, rd = X.road() || { x: X.ax + .5, y: X.ay + .5, axis: 0 }, v = DIRV[rd.axis]; X.car([rd.x, rd.y], rd.axis, { haz: 1, color: '#d9d9d9', kid: 1 });
      const q = X.car([rd.x - v[0] * 1.5, rd.y - v[1] * 1.5], rd.axis, { honk: 1 }); if (T0 === 'dare') { q.color = '#7a2e2e'; q.honk = 0; X.add(X.ped({ kid: true }), X.walk(-2, 1), 'watch', { tgt: [rd.x, rd.y], s: .86 }); } X.fxAt('honk', [q.x, q.y], { every: T0 === 'dare' ? 0 : 5 }); },
    range(X) { const b = X.add(X.cast('boss'), X.walk(0, 0), 'idle'), cd = X.add(X.cast('cadet'), X.walk(1, 0), X.c.cpPre.truth === 'hand' ? 'hand' : 'idle'); if (b) b.tgt = cd; if (cd) cd.tgt = b; X.near0(10, () => { if (b) b.anim = 'wave'; }); },
    line(X) { STAGE.range(X); },
    officer(X) { const T0 = X.c.cpPre.truth, of = X.add(X.cast('off'), X.walk(0, 0), T0 === 'hurt' ? 'hand' : 'idle'); const rd = X.road(); if (rd) X.car([rd.x, rd.y], rd.axis, { police: 1, haz: 0 });
      if (/resist|threat/i.test(X.c.title)) { const sj = X.add(X.ped({ shirt: '#1f2937' }), X.walk(1, 0), 'argue', { tgt: of }); if (of) { of.tgt = sj; of.anim = 'hold'; } X.at(25, () => { X.lvl = 2; }); } X.near0(10, () => { if (of && of.anim === 'idle') of.anim = 'wave'; }); },
    hazard(X) { const rd = X.road() || { x: X.ax + .5, y: X.ay + .5, axis: 0 }, ow = X.add(X.cast('owner'), X.walk(0, 0), X.c.cpPre.truth === 'boss' ? 'phone' : 'idle', { tgt: [rd.x, rd.y] });
      X.car([rd.x, rd.y], rd.axis, { v: { kind: /cruiser/i.test(X.c.title) ? 'sedan' : 'pickup', body: /cruiser/i.test(X.c.title) ? '#14171c' : '#8a6d3b', side: '#8a6d3b' }, haz: 1 }); if (/oil/i.test(X.c.title)) X.fxAt('oil', [rd.x + .4, rd.y + .4]); X.fxAt('cone', [rd.x + .9, rd.y - .4]); void ow; },
    welfare(X) { const T0 = X.c.cpPre.truth, t = X.c.title + ' ' + X.c.text, smoke = T0 === 'heater' || /smoke|heater/i.test(t);
      const nb = X.add(X.ped({ old: true, top: 'jacket' }), X.walk(3, 1), smoke ? 'point' : 'watch', { tgt: [X.ax + .5, X.ay - .5] }); X.fxAt('mail', [X.ax + .3, X.ay + .2]);
      if (smoke) { const f = X.fxAt('smoke', [X.ax + .2, X.ay - 1.2], { amt: .5 }); X.at(25, () => { f.amt = .8; X.lvl = 1; }); X.at(55, () => { f.amt = 1.1; X.lvl = 2; X.changed = 'smoke'; }); X.at(20, () => X.add(X.ped(), X.walk(4, 2), 'watch', { tgt: [X.ax + .5, X.ay - .5] })); } void nb; },
    active(X) { const T0 = X.c.cpPre.truth, bl = X.add(X.cast('caller'), X.walk(0, 1), 'wave'); const flee = () => { const b = X.add(X.ped(), X.walk(0, 0), 'run', { sp: 2.8, leave: 1 }); if (b) { b.go = [b.x + (Math.random() < .5 ? 7 : -7), b.y + 6]; } };
      for (let k = 0; k < 4; k++) X.at(k * 3, flee); for (let k = 0; k < 4; k++) X.at(20 + k * 9, () => { flee(); X.changed = 'flee'; }); if (T0 === 'fled') X.at(2, () => { const r = X.add(X.ped({ shirt: '#111827', top: 'hoodie' }), X.walk(3, -2), 'run', { sp: 3.6, leave: 1 }); if (r) r.go = [r.x + 9, r.y - 7]; }); void bl; },
    // the de-escalation encounters, as their setups say
    'de:lockout'(X) { const m = X.add({ id: 'inc_de', name: 'Ray Kessler', look: X.look('inc_de', 'Ray Kessler', 'Tenant') }, X.walk(0, 0), 'argue', { tgt: [X.ax + .5, X.ay - .6], shout: 'argue' }), mg = X.add({ id: 'inc_mg', name: 'The manager', look: X.look('inc_mg', 'Linda Ames', 'Leasing manager') }, X.walk(0, -1), 'phone', { tgt: m });
      X.add(X.ped(), X.walk(3, 0), 'watch', { tgt: m }); X.at(25, () => X.add(X.ped(), X.walk(3, 1), 'watch', { tgt: m })); X.at(30, () => { X.lvl = 2; }); void mg; },
    'de:citation'(X) { const rd = X.road() || { x: X.ax + .5, y: X.ay + .5, axis: 0 }, v = DIRV[rd.axis]; X.car([rd.x, rd.y], rd.axis); X.car([rd.x - v[0] * 1.6, rd.y - v[1] * 1.6], rd.axis, { police: 1 });
      const d = X.add({ id: 'inc_de', name: 'Curtis Bell', look: X.look('inc_de', 'Curtis Bell', 'Driver') }, X.walk(0, 0), 'argue', { shout: 'argue' }), w = X.add({ id: 'inc_wf', name: 'His wife', look: X.look('inc_wf', 'Tanya Bell', 'Passenger') }, X.walk(1, 0), 'idle', { tgt: d }); if (d) d.tgt = w; },
    'de:fender'(X) { const rd = X.road() || { x: X.ax + .5, y: X.ay + .5, axis: 0 }, v = DIRV[rd.axis]; X.car([rd.x - v[0] * .66, rd.y - v[1] * .66], rd.axis, { crumple: 1, haz: 1, steam: 1 }); X.car([rd.x + v[0] * .66, rd.y + v[1] * .66], (rd.axis + 2) % 4, { crumple: 1, haz: 1 });
      const m = X.add({ id: 'inc_de', name: 'Monique Hale', look: X.look('inc_de', 'Monique Hale', 'Driver') }, [rd.x + v[1] * .9, rd.y + v[0] * .9], 'phonepace', { shout: 'argue' }), p = X.add(X.ped(), X.walk(0, 0), 'watch', { tgt: m }); if (m) m.tgt = p; X.fxAt('honk', [rd.x - v[0] * 2.4, rd.y - v[1] * 2.4], { every: 6 }); X.at(30, () => { X.lvl = 2; if (m) m.anim = 'argue'; }); },
    'de:teen'(X) { const g = X.add(X.ped({ kit: { shirt: '#1f2937', pants: '#111827', hat: 'none', patch: '#9ca3af', plain: 1 } }), X.walk(0, 0), 'hold'), k = X.add({ id: 'inc_de', name: 'Jordan', look: X.look('inc_de', 'Jordan, 15', 'Teenager') }, X.walk(1, 0), 'sitarms', { s: .86 }); if (g) g.tgt = k; if (k) k.tgt = g; X.add(X.ped({ acc: 'none' }), X.walk(-1, -1), 'watch', { tgt: k }); },
    'de:smoke'(X) { X.fxAt('smoke', [X.ax + .2, X.ay - 1.6], { amt: .9, hot: 1 }); const o = X.add({ id: 'inc_de', name: 'Mrs. Odessa Grant', look: X.look('inc_de', 'Mrs. Odessa Grant', 'Resident') }, X.walk(0, 0), 'arms'); const rd = X.road(); if (rd) X.fxAt('engine', [rd.x, rd.y], { dir: rd.axis });
      for (let k = 0; k < 3; k++) X.add(X.ped(), X.walk(3 + k, 2), 'watch', { tgt: [X.ax + .5, X.ay - 1] }); X.at(30, () => { X.add(X.ped(), X.walk(4, 3), 'watch', { tgt: [X.ax + .5, X.ay - 1] }); X.changed = 'crowd'; }); void o; },
    'de:followed'(X) { const e = X.add({ id: 'inc_de', name: 'Elijah', look: X.look('inc_de', 'Elijah', 'Man on the bench') }, X.walk(0, 0), 'shout', { shout: 'none', bench: 1 }); const so = X.add(X.ped({ top: 'button' }), X.walk(-2, -1), 'phone', { tgt: e }); if (e) e.tgt = [X.ax + 2, X.ay + 2]; void so; },
    'de:garage'(X) { const t = X.add({ id: 'inc_de', name: 'Thad Corliss', look: X.look('inc_de', 'Thad Corliss', 'Man on the garage') }, X.walk(0, -2), 'sit', { high: 1 }); const g = X.add(X.ped({ kit: { shirt: '#1f2937', pants: '#111827', hat: 'cap', hatCol: '#111827', patch: '#9ca3af', plain: 1 } }), X.walk(2, 1), 'hold', { tgt: t }); void g; },
    'de:noise'(X) { const f = X.add({ id: 'inc_de', name: 'Mr. Feld', look: X.look('inc_de', 'Mr. Feld', 'Neighbor in scrubs') }, X.walk(0, 0), 'knock', { tgt: [X.ax + .5, X.ay - .7] }); X.fxAt('notes', [X.ax + .4, X.ay - 1.2]); X.add(X.ped(), X.walk(2, 0), 'watch', { tgt: f }); X.at(25, () => { if (f) { f.anim = 'argue'; f.shout = 'argue'; } X.lvl = 2; }); },
    'op:welfare'(X) { X.fxAt('mail', [X.ax + .3, X.ay + .2]); X.add(X.ped({ old: true }), X.walk(3, 1), 'watch', { tgt: [X.ax + .5, X.ay - .5] }); },
    'op:warrant'(X) { const rd = X.road(); if (rd) X.car([rd.x, rd.y], rd.axis); X.fxAt('blind', [X.ax + .5, X.ay - .6]); },
    'op:business'(X) { X.fxAt('door', [X.ax + .5, X.ay - .4]); },
    // calls from other chapters, staged from their words
    fire(X) { X.fxAt('smoke', [X.ax + .2, X.ay - 1.4], { amt: 1, hot: 1 }); for (let k = 0; k < 3; k++) X.add(X.ped(), X.walk(3 + k, 2), 'watch', { tgt: [X.ax + .5, X.ay - 1] }); X.at(20, () => { X.add(X.ped(), X.walk(5, 3), 'point', { tgt: [X.ax + .5, X.ay - 1] }); X.changed = 'crowd'; }); },
    domestic(X) { const a = X.add(X.ped({ top: 'tee' }), X.walk(0, 0), 'argue', { shout: 'argue' }), b = X.add(X.ped({ top: 'dress' }), X.walk(1, 0), 'argue', { shout: 'argue' }); if (a) a.tgt = b; if (b) b.tgt = a; X.add(X.ped({ old: true }), X.walk(4, 1), 'watch', { tgt: a }); X.at(30, () => { X.lvl = 2; }); },
    theft(X) { const ck = X.add(X.ped({ kit: { shirt: '#b91c1c', pants: '#1f2937', hat: 'none', patch: '#fde68a', plain: 1, apron: '#ffffff' } }), X.walk(0, 0), 'point'), r = X.add(X.ped({ top: 'hoodie', acc: 'bag' }), X.walk(2, 1), 'run', { sp: 3.2, leave: 1 }); if (r) { r.go = [r.x + 8, r.y + 5]; if (ck) ck.tgt = r; } X.changed = 'left'; },
    suspicious(X) { const rd = X.road(); const cs = rd ? [X.car([rd.x, rd.y], rd.axis), X.car([rd.x + DIRV[rd.axis][0] * 1.6, rd.y + DIRV[rd.axis][1] * 1.6], rd.axis)] : []; const p = X.add(X.ped({ top: 'hoodie', shirt: '#4b5563' }), rd ? [rd.x + DIRV[rd.axis][1] * .7, rd.y + DIRV[rd.axis][0] * .7] : X.walk(0, 0), 'doors', { cars: cs });
      X.add(X.ped(), X.walk(-3, -2), 'phone', { tgt: p }); },
    disturb(X) { const ps = []; for (let k = 0; k < 4; k++) ps.push(X.add(X.ped(), X.walk(k % 2, Math.floor(k / 2)), k < 2 ? 'argue' : 'watch', { shout: k < 2 ? 'argue' : 'crowd' })); if (ps[0] && ps[1]) { ps[0].tgt = ps[1]; ps[1].tgt = ps[0]; } ps.slice(2).forEach((p) => { if (p) p.tgt = ps[0]; }); X.at(15, () => { X.add(X.ped(), X.walk(3, 2), 'watch', { tgt: ps[0] }); X.lvl = 1; }); X.at(35, () => { X.add(X.ped(), X.walk(3, 3), 'watch', { tgt: ps[0] }); X.lvl = 2; X.changed = 'crowd'; }); }
  };
  // what the street did while you drove, in one plain line the scene opens with (only when something changed)
  const ARRIVE = { argue: ['They\'re arguing by the time you pull up. The other driver is doing most of it.', 'By the time you get there they\'re face to face in the street, both talking at once.'],
    crowd: ['More people are out on the sidewalk now than when the call came in.', 'The crowd has grown since the call. Phones up, everybody watching the same window.'],
    smoke: ['The smoke at the window is thicker than when the call came in.', 'Gray smoke is still curling out of the window, heavier now.'],
    flee: ['People are still coming out the side doors when you pull up.'], cleared: ['Most of the people who were by the bench have cleared out.'] };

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
    const c = H.call(); if (I && I.c !== c) { retire(); } if (!I && c && !c._inc && !H.inside()) { c._inc = 1; I = stage(c); if (I) { c.incType = I.type; H.stat && H.stat('incident'); } }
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
    if (p) { if (I.lvl >= 2 && c.prio !== 1) p.mood = 'angry'; const k = I.changed; if (k && ARRIVE[k] && (k !== 'argue' || p.scene === 'road')) p.arrive = rnd(ARRIVE[k]); }
    c.incSeen = { type: I.type, lvl: I.lvl, changed: I.changed || null, people: I.people.filter((a) => !a.gone).length }; }
  // ---------------------------------------------------------------- drawing
  // smoke and steam puffs in the pixel style: a hard-edged disc, lit on the upper left, shaded on the lower right
  let PUFF = null; const puff = () => { if (PUFF) return PUFF; PUFF = {}; for (const [k, base, lit, dark] of [['s', '#8a8f99', '#b4b9c2', '#62666f'], ['w', '#dfe4ea', '#f8fafc', '#b8c0cb'], ['d', '#4a4d56', '#6b6f79', '#2e3038']]) { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = x - 7.5, dy = y - 7.5; if (dx * dx + dy * dy > 56) continue; g.fillStyle = dx + dy < -5 ? lit : dx + dy > 5 ? dark : base; g.fillRect(x, y, 1, 1); } PUFF[k] = c; } return PUFF; };
  const glowC = new Map(); const glow = (ctx, x, y, r, col, a) => { const k = col; let c = glowC.get(k); if (!c) { c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); glowC.set(k, c); } const ga = ctx.globalAlpha; ctx.globalAlpha = ga * a; ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = ga; };
  // smoke and steam: soft puffs rising and widening, drifting with the wind, each on its own phase
  function plume(ctx, sx, sy, t, n, rise, r0, kind, a0, drift) { const P = puff()[kind]; const ga = ctx.globalAlpha, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) { const ph = ((t / 1000) * (.22 + (i % 3) * .03) + i / n) % 1, x = sx + ph * drift + Math.sin(t / 700 + i * 2.1) * 2 * ph, y = sy - ph * rise, r = r0 * (1 + ph * 2.2), a = a0 * Math.min(1, (1 - ph) * 2.2) * Math.min(1, ph * 6); if (a <= .02) continue; ctx.globalAlpha = ga * a; ctx.drawImage(P, Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); } ctx.globalAlpha = ga; ctx.imageSmoothingEnabled = sm; }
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
    if (v.steam) plume(ctx, fx - ux * 6, fy - 4, t + v.x * 300, 7, 34, 4.2, 'w', .75, 8);
    if (v.kid) { /* the new driver, frozen behind the wheel */ }
    ctx.globalAlpha = ga; }
  function fxDraw(ctx, f, sx, sy, t, night, X) {
    const k = f.k;
    if (k === 'smoke') { const am = Math.max(.7, f.amt); plume(ctx, sx, sy - 22, t, 14, 70 + 50 * am, 6 + 3 * am, night ? 's' : 'd', .72, 18); plume(ctx, sx + 3, sy - 26, t + 900, 9, 60 + 40 * am, 5 + 2 * am, night ? 'w' : 's', .5, 14); /* a dark core and a paler edge: it reads against roofs by day and against the dark at night */ if (f.hot) glow(ctx, sx, sy - 26, 18, '249,115,22', (night ? .35 : .18) + Math.sin(t / 90) * .06); return; } /* drawn over the roofs: smoke you can see from blocks away */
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
    if (/\b(smoke|fire|burn(ed|ing|t)?|dumpster)\b/i.test(txt) && !/fireworks|fire (a|the|your) (pistol|gun|weapon)|ceasefire|cease fire|range/i.test(txt)) cues.push('smoke'); if (ic && ic.cars.some((v) => v.crumple)) cues.push('crash'); else if (kind === 'stop' && /\b(stop|pull(ed)? over|traffic|citation|ticket|red light|plate)\b/i.test(txt)) cues.push('stop'); /* their car and your cruiser only on a real stop */
    const cars = ic ? ic.cars.filter((v) => !v.police) : [];
    return { kind, inside: !!inside, lot: l && l.kind, name: l && l.name, sign: (l && l.sign) || (b && b.sign) || '', bld: b ? { color: b.color, awning: b.awning, roof: b.roof, style: b.style } : null, did: D ? D.id : W.did, dcol: D && D.color, theme: D && D.theme, hour: h, rain: !!(fx0 && fx0.rain), storm: !!(fx0 && fx0.storm), fog: !!(fx0 && fx0.fog), props: pr, cues, carA: cars[0] && cars[0].color, carB: cars[1] && cars[1].color }; }
  // who else is really standing there (incident.js), as stage extras: [speaker id, pose]
  const EXPOSE = { argue: 'argue', shout: 'argue', phone: 'phone', phonepace: 'phone', point: 'point', wave: 'wave', handsup: 'hands', watch: 'arms', arms: 'arms', show: 'point' };
  function extras(c, who) { const ic = I; if (!ic || !c || ic.c !== c) return []; return ic.people.filter((a) => !a.gone && a.id !== who && !a.hide).slice(0, 5).map((a, i) => [H.sayAs('stx' + i, { name: a.name, icon: '', look: a.look }), EXPOSE[a.anim] || null]); }

  // ---------------------------------------------------------------- the maps
  const live = () => { if (!I) return null; return { x: I.ax + .5, y: I.ay + .5, icon: ICON[I.type] || 'warn', lvl: I.lvl, type: I.type, dots: I.people.filter((a) => !a.gone).map((a) => [a.x, a.y, a.o.kit ? a.o.kit.shirt : a.look.shirt || '#e5e7eb', a.o.moving ? 1 : 0]).concat(I.cars.filter((v) => !v.gone).map((v) => [v.x, v.y, v.police ? '#1d4ed8' : v.v ? v.v.body : v.color, 2])), prio: I.c.prio }; };
  // the minimap (game.js drawMini): a pulse that quickens as it heats up, the people as live dots, the icon above
  function mini(g, mm, s, Z, U) { const L = live(); if (!L) return; const t = performance.now(), at = (x, y) => [mm.a * x * s + mm.c * y * s + mm.e, mm.b * x * s + mm.d * y * s + mm.f], [X, Y] = at(L.x, L.y), per = 1400 - L.lvl * 300, ph = (t % per) / per, col = L.prio === 1 ? '255,59,78' : '245,184,0';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgba(' + col + ',' + (1 - ph) + ')'; g.lineWidth = 1.6 * U; g.beginPath(); g.arc(X, Y, (5 + ph * 14) * U, 0, 6.283); g.stroke();
    for (const d of L.dots) { const [x, y] = at(d[0], d[1]); g.fillStyle = '#060a12'; g.fillRect(x - 1.6 * U, y - 1.6 * U, 3.2 * U, 3.2 * U); g.fillStyle = d[2]; g.fillRect(x - 1 * U, y - 1 * U, 2 * U, 2 * U); }
    try { paint(g, L.icon, X - 6 * U, Y - 20 * U, 12 * U); } catch (e) {} g.restore(); }
  return { tick, draw, arrive, live, mini, typeOf, place, extras, busy: () => H.busy(), get cur() { return I; }, _stage: stage, STAGE, clear: () => { I = null; OLD = null; }, restage: (c) => { I = null; OLD = null; if (c) { c._inc = 0; c.cpPre = undefined; } } };
}
