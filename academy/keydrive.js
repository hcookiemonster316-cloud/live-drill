// walking and driving on the keys (desktop recs 31, 32), moved out of game.js (its 1.1 MB split line): installKeyDrive(H) wires the
// game's host in; game.js calls keyDrive from the keys (polish.js) and keyDriveTick from update().
import { T } from './world.js';
import { installSmoothDrive } from './smoothdrive.js';
let SDM = null;
let H = null;
export function installKeyDrive(h) { H = h; SDM = installSmoothDrive(h); if (matchMedia("(pointer:coarse)").matches) setTimeout(thumbPad, 1500); return { KD, keyDrive, keyDriveTick, KW, keyWalk, keyWalkTick }; }
// driving on the keys (desktop rec 32): the cruiser answers the keys the way it answers the road. W or Up is the gas,
// S or Down the brake (held at a standstill, it backs up slowly), Shift brakes too; A/D or Left/Right steer: the car
// takes the next opening on that side (a tap holds the turn for 0.9 s), swinging through the intersection on the arc
// its speed allows, into the lane that keeps right; at a dead end, steering from a stop turns it around. Speed builds
// and bleeds off with the car's own weight (ACCK, the same as the click route), the nose dips under braking, a turn
// waits for a safe speed, and the car keeps its distance from the car ahead and stops for anyone on the road in front
// of it, so the keys can't teach tailgating or taking a corner hot. Any key takes over from a click route; a click
// hands back. Optimization pass: no path search while a key is held (the car hopped by a fresh A* every 140 ms), the
// road ahead is read from at most four tiles, and the traffic and walkers in front are checked ten times a second.
export const KD = { used: 0, lane: null, ul: 0, drive: false, on: false, gas: 0, brk: 0, st: 0, hold: 0, stT: -1e9, h: 0, v: 0, rt: 0, ut: 0, capT: 0, cap: 99, turns: 0 };
const kdLane = (x, y, h) => { const f = H.FW[h], ax = f[0] ? y : x, b = Math.floor(ax); if (!H.DRIVES() || H.W().at(Math.floor(x), Math.floor(y)) !== T.ROAD || ((b % 11) + 11) % 11 > 1) return b + .5; const k = b - (((b % 11) + 11) % 11); return k + (f[0] ? (f[0] > 0 ? 1 : 0) : (f[1] > 0 ? 0 : 1)) + .5; }; /* the perpendicular centre: the lane that keeps right on a main road, the middle of the tile elsewhere */
export function keyDrive(gas, brk, st) { if (!H.P || !H.W() || !H.P.inCar || H.P.boat || H.STAKE() || H.inside() || H.RIDING()) { KD.drive = false; KD.on = false; return false; }
  KD.gas = Math.max(0, Math.min(1, +gas || 0)); KD.brk = brk ? 1 : 0; /* a pad's trigger gives part throttle (desktop rec 143); a key is all or nothing */ if (!st) KD.used = 0; else if (st !== KD.hold) KD.used = 0; KD.hold = st || 0; if (st && !KD.used) { KD.st = st; KD.stT = performance.now(); } /* one turn per press: holding the key through a corner turns once */ KD.on = !!(gas || brk || st); if (!KD.on && !KD.drive) return true;
  if (!KD.drive) { KD.drive = true; KD.h = H.P.dir & 3; KD.v = H.P.path.length ? Math.max(0, H.P.vel || 0) : 0; KD.rt = KD.ut = 0; KD.capT = 0; } if (H.P.path.length) { H.P.path.length = 0; H.P.onArrive = null; H.dirClear(); } H.camFree(); return true; }
export function keyDriveTick(dt, top) {
  if (!H.P.inCar || H.P.boat || H.inside()) { KD.drive = false; KD.v = 0; return; }
  if (H.RING() || H.scene()) { KD.gas = 0; KD.brk = 1; KD.hold = 0; } /* on scene: you pull up, whatever the keys say */
  const now = performance.now(), pass = H.ridePass(), f = H.FW[KD.h], al = H.P.x * f[0] + H.P.y * f[1], wet = !!(H.FX().rain || H.FX().storm), v0 = KD.v, A = H.ACCK();
  const okT = (x, y) => pass(x, y), tx = Math.floor(H.P.x), ty = Math.floor(H.P.y);
  // the road ahead: distance to the first tile the car can't enter (four tiles at most)
  let wall = 99; for (let k = 1; k <= 4; k++) { const x = tx + f[0] * k, y = ty + f[1] * k; if (!okT(x, y)) { wall = (x + .5) * f[0] + (y + .5) * f[1] - .95 - al; break; } } /* stop with the car in its own tile, not its nose on the curb */
  // the turn: the first tile from here on whose side opens the way you're steering and keeps right
  const st = KD.used ? 0 : KD.hold || (now - KD.stT < 900 ? KD.st : 0); let turn = null;
  if (st && KD.v >= -.05) { const nh = (KD.h + (st > 0 ? 1 : 3)) & 3, nf = H.FW[nh]; for (let k = 0; k <= 2 && !turn; k++) { const x = tx + f[0] * k, y = ty + f[1] * k; if (!okT(x, y)) break; const da = (x + .5) * f[0] + (y + .5) * f[1] - al; if (da < -.2) continue; if (okT(x + nf[0], y + nf[1]) && (!H.DRIVES() || H.W().at(x, y) !== T.ROAD || H.laneMove(x, y, nf[0], nf[1]))) turn = { nh, da, c: (x + .5) * Math.abs(f[0]) + (y + .5) * Math.abs(f[1]) }; } }
  // what's in front, ten times a second: the car ahead in your lane (keep your distance) and anyone on the road
  if ((KD.capT -= dt) <= 0) { KD.capT = .1; let c = 99; for (const o of H.traffic()) { const rx = o.x - H.P.x, ry = o.y - H.P.y, a = rx * f[0] + ry * f[1]; if (a > 0 && a < 3 && Math.abs(rx * f[1] - ry * f[0]) < .6) c = Math.min(c, o.yieldT > 0 ? 1.2 : Math.max(o.moving ? 0 : KD.wait > 1 ? 1.2 : 0, (a - 1.15) * 2.6)); } /* a car that pulled over for you is passed slowly, as the click route does; a stopped one, after a second's wait, eased around */ KD.wait = c < .05 ? (KD.wait || 0) + .1 : 0; for (const p of H.peds()) { const rx = p.x - H.P.x, ry = p.y - H.P.y, a = rx * f[0] + ry * f[1]; if (a > 0 && a < 1.9 && Math.abs(rx * f[1] - ry * f[0]) < .55 && H.W().at(Math.floor(p.x), Math.floor(p.y)) === T.ROAD) c = Math.min(c, Math.max(0, a - .9) * 2.4); } KD.cap = c; }
  let want = KD.gas && !KD.brk ? top * KD.gas : 0; want = Math.min(want, KD.cap, Math.max(0, wall - .02) * 3);
  if (turn && turn.da < 2.2) want = Math.min(want, Math.max(top * (wet ? .42 : .56), 1.4)); /* slow in, then turn: the turn waits for a safe speed */
  if (KD.on && KD.brk && !KD.gas && KD.v <= .05 && !H.RING() && !H.scene()) KD.rt += dt; else KD.rt = 0; if (KD.rt > .3 && wall > -1) want = -Math.min(1.5, top * .3); /* backing up: slowly */
  if (st && !turn && Math.abs(KD.v) < .05 && wall < .6) { KD.ut += dt; if (KD.ut > .45) { KD.h = (KD.h + 2) & 3; KD.ut = 0; KD.st = 0; KD.used = 1; KD.turns++; KD.lane = null; KD.ul = now + 900; H.beep(330, .05, 'triangle', .02); } } else KD.ut = 0; /* a dead end: steering from a stop turns it around */
  const k = want > KD.v ? (KD.v < 0 ? A.b : A.a) : KD.brk ? A.b * 1.25 : want < 0 ? A.a : A.b * (KD.gas ? 1 : .38); /* off the gas the car rolls on; the brake bites */ KD.v += (want - KD.v) * (1 - Math.exp(-dt * k)); if (Math.abs(KD.v) < .02 && !KD.gas && want === 0) KD.v = 0;
  if (turn && turn.da <= .32 + Math.max(0, KD.v) * .05 && (KD.v > .3 || KD.gas)) { KD.h = turn.nh; KD.lane = turn.c; KD.st = 0; KD.stT = -1e9; KD.used = 1; KD.turns++; } /* the swing: the new heading takes over and the old line eases into the new lane, an arc */
  let m = KD.v * dt; if (m > 0) m = Math.min(m, Math.max(0, wall)); const F = H.FW[KD.h]; let nx = H.P.x + F[0] * m, ny = H.P.y + F[1] * m;
  if (F[0]) { if (!okT(Math.floor(nx), ty)) { nx = H.P.x; KD.v = 0; } } else if (!okT(tx, Math.floor(ny))) { ny = H.P.y; KD.v = 0; }
  { const c = KD.lane != null ? KD.lane : kdLane(nx, ny, KD.h), lim = Math.max(Math.abs(KD.v), now < (KD.ul || 0) ? .6 : 0) * dt * 1.15; if (KD.lane != null && Math.abs(c - (F[0] ? ny : nx)) < .01) KD.lane = null; if (F[0]) { const d = c - ny; ny += Math.max(-lim, Math.min(lim, d * Math.min(1, dt * (3 + Math.abs(KD.v) * 1.2)))); } else { const d = c - nx; nx += Math.max(-lim, Math.min(lim, d * Math.min(1, dt * (3 + Math.abs(KD.v) * 1.2)))); } } /* the lane: an ease toward its centre that can't outrun the car (no sliding sideways) */
  if (okT(Math.floor(nx), Math.floor(ny))) { H.P.x = nx; H.P.y = ny; } else KD.v = 0;
  H.P.dir = KD.h; H.P.vel = Math.abs(KD.v); H.P.moving = Math.abs(KD.v) > .03; H.curbHop(Math.abs(v0)); if (H.S.cfg.motion !== false) H.P.pitch = (H.P.pitch || 0) * Math.exp(-dt * 5) + Math.max(-1, Math.min(1, (Math.abs(v0) - Math.abs(KD.v)) / Math.max(dt, .001) / 9)) * (1 - Math.exp(-dt * 5));
  KD.top = top; if (SDM && !H.RING() && !H.scene()) SDM.tick(dt, top, KD); /* the Driving score (smoothdrive.js) reads what this tick just did */
  if (!KD.on && KD.v === 0) { KD.drive = false; H.P.moving = false; } }

// walking on the keys (desktop rec 31): the held keys are one heading, snapped to the street axis it is within 20 degrees
// of (W+D walks the street that runs up and right, straight down the middle of the sidewalk); speed builds over 120 ms
// and bleeds off over 90 ms after the last key comes up; at a corner the old axis holds until the new one is open, and
// a wall slides you along it. The cadet walks the city's own tiles, no path search (it ran an A* every 140 ms while a key
// was held). On foot on the street only: the car, the boat and inside keep the click-to-go walk.
export const KW = { mag: 1, on: false, hx: 0, hy: 0, v: 0, lx: 0, ly: 0 }, KW_SNAP = 20 * Math.PI / 180;
const kwOk = (x, y) => { const a = Math.floor(x), b = Math.floor(y); return H.W().walkable(a, b) && !H.gateBlock(a, b) && H.W().at(a, b) !== T.WATER; };
export function keyWalk(dx, dy, mag) { KW.mag = mag > 0 && mag < 1 ? Math.max(.25, mag) : 1; /* a half-tilted stick walks at half speed (desktop rec 143) */ if (!H.P || !H.W() || H.P.inCar || H.P.boat || H.STAKE() || H.inside()) { KW.on = false; KW.v = 0; return false; }
  if (!dx && !dy) { KW.on = false; return true; } let a = Math.atan2(dy, dx); const ax = Math.round(a / (Math.PI / 2)) * (Math.PI / 2); if (Math.abs(a - ax) <= KW_SNAP) a = ax;
  KW.hx = Math.abs(Math.cos(a)) < 1e-6 ? 0 : Math.cos(a); KW.hy = Math.abs(Math.sin(a)) < 1e-6 ? 0 : Math.sin(a); if (!KW.on) { KW.lx = KW.hx; KW.ly = KW.hy; } KW.on = true; if (H.P.path.length) { H.P.path.length = 0; H.P.onArrive = null; } return true; }
export function keyWalkTick(dt, sp) {
  if (H.P.inCar || H.P.boat || H.inside()) { KW.on = false; KW.v = 0; return; }
  sp *= KW.mag; KW.v = KW.on ? Math.min(sp, KW.v + sp * dt / .12) : Math.max(0, KW.v - sp * dt / .09); if (KW.v <= 0) { H.P.moving = false; return; }
  const m = KW.v * dt, LA = .32, go = (hx, hy) => kwOk(H.P.x + hx * Math.max(m + LA, .44), H.P.y + hy * Math.max(m + LA, .44)) && kwOk(H.P.x + hx * m, H.P.y + hy * m); /* the look-ahead never shrinks with speed, so a wall stays a wall (no creeping into it a frame at a time) */ let hx = KW.hx, hy = KW.hy;
  if (!go(hx, hy)) { if ((KW.lx !== hx || KW.ly !== hy) && go(KW.lx, KW.ly)) { hx = KW.lx; hy = KW.ly; } /* the corner: keep the old street until the new one opens */
    else if (hx && hy && go(Math.sign(hx), 0)) { hx = Math.sign(hx); hy = 0; } else if (hx && hy && go(0, Math.sign(hy))) { hx = 0; hy = Math.sign(hy); } /* a wall: slide along it */
    else { KW.v = 0; H.P.moving = false; return; } } else { KW.lx = hx; KW.ly = hy; }
  let nx = H.P.x + hx * m, ny = H.P.y + hy * m; const ease = Math.min(1, dt * 7); if (!hy) ny += (Math.floor(ny) + .5 - ny) * ease; if (!hx) nx += (Math.floor(nx) + .5 - nx) * ease; /* along a street: the middle of the lane */
  if (Math.abs(hx - hy) > .01) H.P.face = hx - hy > 0 ? 1 : -1; H.P.back = hx + hy < -.01; H.P.stride = (H.P.stride || 0) + m; H.P.dir8 = H.dir8From(hx, hy);
  if (Math.abs(hx) > Math.abs(hy)) H.P.dir = hx > 0 ? 0 : 2; else if (Math.abs(hy) > .01) H.P.dir = hy > 0 ? 1 : 3; H.P.moving = true; H.P.x = nx; H.P.y = ny; H.camFree(); }

// the thumb pad (mobile rec 47): Settings > Drive with > Thumb pad puts the car's own controls under the thumbs: left and
// right arrows at the bottom left (turn at the next corner, one turn per press), brake and gas at the bottom right, the
// same keyDrive the keys use, so the car's weight, keep-right, safe distance and pulling up on scene all hold. Tapping
// the road still drives too (a tap hands back, a press takes over). Shown only in the car on the street with nothing
// open; checked four times a second, never per frame; the buttons answer on pointerdown with a touch buzz.
const ARW = (d) => '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="' + (d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// drive me to the call (polish 4): with a call on the card, a pill over the turn arrows hands the wheel to the route
// (the card's own Respond or Navigate, so accepting, the read-back and the sting all happen the same way); lit while the
// route drives, and any gas, brake or turn takes the wheel back. Read with the pad's own four-a-second check.
const RTE = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2l7 19-7-4-7 4z" fill="currentColor"/></svg>';
const tpCall = () => { const cb = TP && TP.querySelector('.tpCall'); if (!cb) return; const cc = document.getElementById('callCard'), go = !TP.hidden && cc && !cc.hidden && document.getElementById('ccGo'), on = !!(go && H.P && H.P.path.length && !KD.drive);
  if (cb.hidden === !go && cb.classList.contains('lit') === on) return; cb.hidden = !go; cb.classList.toggle('lit', on); cb.querySelector('span').textContent = on ? 'En route' : 'To call'; };
let TP = null; const TPS = { g: 0, b: 0, l: 0, r: 0 };
const tpSend = () => keyDrive(TPS.g, TPS.b, TPS.l ? -1 : TPS.r ? 1 : 0);
export function thumbPad() {
  if (!TP) { TP = document.createElement('div'); TP.id = 'thumbPad'; TP.hidden = true; TP.innerHTML = '<button type="button" class="tpCall" hidden aria-label="Drive me to the call">' + RTE + '<span>To call</span></button><div class="tpL"><button type="button" data-p="l" aria-label="Turn left at the next corner">' + ARW(-1) + '</button><button type="button" data-p="r" aria-label="Turn right at the next corner">' + ARW(1) + '</button></div><div class="tpR"><button type="button" data-p="b" class="tpB">Brake</button><button type="button" data-p="g" class="tpG">Gas</button></div>'; document.body.appendChild(TP);
    TP.querySelectorAll('button').forEach((b) => { const k = b.dataset.p, on = (v) => (e) => { e.preventDefault(); e.stopPropagation(); if (TPS[k] === v) return; TPS[k] = v; b.classList.toggle('on', !!v); if (v && H.buzz) H.buzz(); tpSend(); };
      b.addEventListener('pointerdown', (e) => { try { b.setPointerCapture(e.pointerId); } catch (x) {} on(1)(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => b.addEventListener(t, on(0))); b.addEventListener('contextmenu', (e) => e.preventDefault()); });
    const cb = TP.querySelector('.tpCall'); cb.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const go = document.getElementById('ccGo'); if (!go) return; TPS.g = TPS.b = TPS.l = TPS.r = 0; TP.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); if (H.buzz) H.buzz(); go.click(); cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); tpCall(); }); cb.addEventListener('animationend', (e) => { if (e.animationName === 'tpPop') cb.classList.remove('pop'); }); cb.addEventListener('contextmenu', (e) => e.preventDefault());
    setInterval(thumbPad, 250); }
  const show = !!(H && H.S.cfg && H.S.cfg.drivePad && H.P && H.P.inCar && !H.P.boat && H.free && H.free());
  if (show === !TP.hidden) return tpCall(); TP.hidden = !show; document.body.classList.toggle('tpOn', show); if (!show) { TPS.g = TPS.b = TPS.l = TPS.r = 0; TP.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); if (KD.drive) tpSend(); } tpCall(); }
