// Smooth driving (desktop rec 438): driving the cruiser yourself (keys, the thumb pad or a game pad) earns a Driving
// score for the shift, the way a field training officer grades the ride. Loop: drive the city -> the score shows on the
// cruiser panel as you drive -> the shift report reads it back (weave's 'end'), a smooth shift pays RP (award, which
// also feeds the season and the payslip; the RP flies to the rank line) and a smooth, safe one is a commendation in the
// career file (no standing: the Driving score counts toward no unit bar, owner's call 2026-12-24) -> your career grows. It rewards how you drive, never how fast: credit comes per
// stretch of road driven without a hard stop or a curb strike and per stop made by easing off, so the slow cadet earns
// exactly what the fast one does; a hard stop from speed (brake mashed instead of easing off early), a curb strike and
// pumping gas and brake cost points. The click route and the "To call" route drive themselves: they neither earn nor cost.
// Optimization pass: read ten times a second from keyDriveTick's own numbers (no per-frame work of its own), the panel row
// is built once and only its bar and number move, and a value is written only when it changes.
import { installLanes } from './lanes.js';
let H = null, LN = null, D15 = null;
const SD = { v: 0, t: 0, brk: 0, brkT: 0, brkV: 0, hard: 0, top: 0, peak: 0, lastGas: -1e9, lastBrk: -1e9, flip: 0, curbs: -1, d: 0, el: null, num: null, bar: null, pad: null, shown: '' };
const L = (s) => s >= 90 ? 'Smooth' : s >= 75 ? 'Steady' : s >= 55 ? 'Jerky' : 'Rough';
// the shift's record: S.drv = { k: shift key, s: score, d: tiles driven yourself, stops: smooth stops, hard, curbs, flips, paid }
function rec() { const S = H.S, k = (S.stat && S.stat.shifts) || 0; if (!S.drv || S.drv.k !== k) S.drv = { k, s: 80, d: 0, run: 0, stops: 0, hard: 0, curbs: 0, flips: 0, paid: 0 }; return S.drv; }
export function installSmoothDrive(h) { H = h; LN = installLanes(h, { bump: (n, w) => bump(n, w), row: () => { if (!SD.el) show(true); return SD.el; }, pad: () => SD.pad }); import('./drv15.js').then((m) => { D15 = m.installDrv15(h, { bump: (n, w) => bump(n, w), ping: (n, w, at) => ping(n, w, at) }); }).catch(() => {}); /* the light driving touches load after boot (drv15.js) */ return { tick, rec, reportRow, get LN() { return LN; }, get D15() { return D15; } }; }
function bump(n, why) { const r = rec(), s0 = r.s; r.s = Math.max(0, Math.min(100, r.s + n)); if (r.s === s0 && n > 0) return; ping(n, why); show(true);
  if (H.S.sound !== false && H.beep && n < 0) { H.beep(150, .09, 'sine', .05); H.beep(110, .07, 'triangle', .03, .05); } /* a reward's two notes ring with its chip (chip) */
  if (n < 0 && H.buzz) H.buzz();
  if (n > 0 && !r.paid && r.s >= 90 && r.d >= 60) { r.paid = 1; if (H.award) setTimeout(() => { H.award(15, 'smooth, safe driving'); ping(15, 'RP · smooth ride', document.getElementById('hRank')); }, 500); } /* once a shift: a smooth ride over a real distance pays, and the RP flies to the rank line it fills */ }
// end of watch: a shift driven smoothly and safely (90 or more over 60 tiles, no hard stop, no curb) is a commendation in
// your career file. No standing (owner's call, 2026-12-24: the Driving score counts toward no unit bar; driving yourself
// is a fun extra, so nothing important depends on it)
function commend(r) { if (r.cm || r.s < 90 || r.d < 60 || r.hard || r.curbs) return ''; const C = H.cond && H.cond(); if (!C || !C.state) return ''; r.cm = 1;
  C.state.file.push({ id: 'drive', kind: 'record', sev: 0, what: 'Commended for smooth, safe driving: a ' + r.s + ' ride, no hard stops, no curbs.', owned: true, ans: 'owned', out: 'Commendation', sh: r.k, when: Date.now() });
  return ' · commendation in your file'; }
// the event answers back where you look: a chip rises from the car (the middle of the screen, the camera follows it) and
// flies to the Driving row it changes; green for smooth, amber for a hard stop or a curb
// a reward chip waits its turn (pacing.js's pay beats, one at a time) and never lands on a toast, a card or a dialogue; a cost answers at once
function ping(n, why, at) { const PC = typeof window !== 'undefined' && window.__pc, PA = PC && PC.PACE; if (n <= 0 || !PA || !PA.beat) return chip(n, why, at);
  const up = (id) => { const e = document.getElementById(id); return e && !e.hidden; }, go = () => { if (up('toast') || up('banner') || up('trToast') || up('modal') || up('dlg') || document.querySelector('.carTalk:not([hidden])')) return PA.beat(go, { pay: 1, any: 1, after: 1 }); chip(n, why, at); }; PA.beat(go, { pay: 1, any: 1 }); }
function chip(n, why, at) { if (n > 0 && H.S.sound !== false && H.beep) { H.beep(660, .05, 'triangle', .02); H.beep(990, .07, 'triangle', .02, .06); } const to = (at && at.offsetParent ? at : null) || (SD.pad && !SD.pad.hidden && SD.pad.offsetParent ? SD.pad : SD.el && SD.el.offsetParent ? SD.el : null); const c = document.createElement('div'); c.className = 'drvPing ' + (n > 0 ? 'up' : 'dn'); c.textContent = (n > 0 ? '+' : '−') + Math.abs(n) + ' ' + why; document.body.appendChild(c);
  const x0 = innerWidth / 2, y0 = innerHeight * .42; c.style.left = x0 + 'px'; c.style.top = y0 + 'px';
  if (to && c.animate && H.S.cfg.motion !== false) { const r = to.getBoundingClientRect(), dx = r.left + r.width / 2 - x0, dy = r.top + r.height / 2 - y0; c.animate([{ transform: 'translate(-50%,-50%) scale(.8)', opacity: 0 }, { transform: 'translate(-50%,-110%) scale(1)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-110%) scale(1)', opacity: 1, offset: .6 }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.5)', opacity: .2 }], { duration: 1300, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => { c.remove(); if (to) { to.classList.remove('drvHit'); void to.offsetWidth; to.classList.add('drvHit'); } }; }
  else setTimeout(() => c.remove(), 1400); }
// the cruiser panel's fourth row (life.js builds the first three) and, with the thumb pad up, a readout over the pedals
function show(force) { const ch = document.getElementById('carHud'); if (ch && ch._b && !SD.el) { SD.el = document.createElement('span'); SD.el.className = 'chDrv'; SD.el.hidden = true; SD.el.title = 'Driving: smooth beats fast'; SD.el.innerHTML = '🛞<i class="drvBar"></i><em>Driving <b>80</b></em>'; const fid = ch.querySelector('.fid'); ch.insertBefore(SD.el, fid); SD.bar = SD.el.querySelector('.drvBar'); SD.num = SD.el.querySelector('b'); }
  const tp = document.getElementById('thumbPad'); if (tp && !SD.pad) { SD.pad = document.createElement('div'); SD.pad.className = 'tpDrv'; SD.pad.hidden = true; SD.pad.innerHTML = 'Driving <b>80</b>'; tp.appendChild(SD.pad); }
  const r = rec(), on = r.d > 0 || force, key = r.s + '|' + on; if (key === SD.shown) return; SD.shown = key;
  if (SD.el) { if (SD.el.hidden === on) { SD.el.hidden = !on; if (ch) ch._re = (ch._re || 0) + 1; } /* the panel grew a row: life.js measures it again */ SD.bar.style.setProperty('--v', String(r.s / 100)); SD.num.textContent = r.s; SD.el.dataset.l = L(r.s); }
  if (SD.pad) { SD.pad.hidden = !on; SD.pad.querySelector('b').textContent = r.s; SD.pad.dataset.l = L(r.s); } }
// ten times a second while you're driving yourself (keyDriveTick passes the speed it just set and the street's top speed)
function tick(dt, top, KD) { if (!SD.wv && H.WV && H.WV()) { SD.wv = 1; H.WV().on('end', reportRow); } /* weave is made after the keys; hooked on the first drive */ SD.t += dt; if (SD.t < .1) return; const dtt = SD.t; SD.t = 0; const r = rec(), v = Math.max(0, KD.v), now = performance.now(); if (!top) return;
  const st = H.S.stat || {}; if (SD.curbs < 0) SD.curbs = st.curbs || 0; if ((st.curbs || 0) > SD.curbs) { SD.curbs = st.curbs; r.curbs++; r.run = 0; bump(-6, 'Curb strike'); if (D15) D15.slip('curb'); }
  const dd = KD.on ? v * dtt : 0; if (KD.on) { r.d += dd; r.run += dd; } /* only the distance you drove: the car rolling on after you let go counts as yours too, under the next check */
  if (r.run >= 30) { r.run -= 30; const cx = D15 && D15.stretch(top); bump(3 + (cx ? cx[0] : 0), cx ? cx[1] : 'Smooth stretch'); } /* in rain, fog or the dark, an easy pace pays one more (drv15.js) */
  // the brake: a press held a fifth of a second from above half the street's top speed is a hard stop (ease off early instead); a tap is fine
  const kb = KD.brk && KD.on; /* your foot, not the car pulling up on scene or braking under a card */ if (kb && !SD.brk) { SD.brk = 1; SD.brkT = now; SD.brkV = v; if (now - SD.lastGas < 450 && v > top * .3) SD.flip++; } if (!kb && SD.brk) { SD.brk = 0; SD.lastBrk = now; }
  if (SD.brk && !SD.hard && SD.brkV > top * .5 && now - SD.brkT > 200) { SD.hard = 1; SD.brkV = 0; r.hard++; r.run = 0; bump(-5, 'Hard stop'); if (D15) D15.slip('hard'); } /* once a press */
  if (KD.gas) { if (now - SD.lastBrk < 450 && SD.lastBrk > SD.lastGas && v > top * .3) SD.flip++; SD.lastGas = now; }
  if (SD.flip >= 3) { SD.flip = 0; r.flips++; r.run = 0; bump(-2, 'Gas, brake, gas'); if (D15) D15.slip('flip'); }
  // a stop made by easing off: from a real speed down to a standstill with no hard stop on the way, gas released by you
  SD.peak = Math.max(SD.peak, v); if (v < .05) { if (SD.peak > top * .4 && !SD.hard && !KD.gas) { r.stops++; bump(1, 'Smooth stop'); } SD.peak = 0; SD.hard = 0; }
  if (D15) D15.tick(dtt, top, KD, dd); /* move over, the gap, clean miles, the partner's tip (drv15.js) */
  if (LN) LN.tick(dtt, top, KD); /* Code 3: clear the crossing lane by lane (lanes.js) */
  show(false); }
// the shift report's line (weave 'end'): the score, what made it, and the one thing to work on
function reportRow() { const r = H.S.drv, sh = (H.S.stat && H.S.stat.shifts) || 0; if (!r || (r.k !== sh && r.k !== sh - 1) || r.d < 8) return ''; /* the report counts the shift just before it reads this */ if (r.s >= 90 && !r.told && H.S.stat) H.S.stat.smoothShifts = (H.S.stat.smoothShifts || 0) + 1; r.told = 1;
  const tip = r.hard >= r.curbs && r.hard ? 'Ease off the gas earlier and let the car roll down; save the hard brake for a real hazard.' : r.curbs ? 'Slow before the corner and swing wide; the rear wheels cut inside.' : r.flips ? 'Pick gas or brake and hold it: pumping both rocks your partner and the car.' : 'Steady hands. That is how you drive a cruiser.';
  return '<div class="drvRow"><b>🛞 Driving · ' + r.s + ' · ' + L(r.s) + '</b><small>' + r.stops + ' smooth stop' + (r.stops === 1 ? '' : 's') + ' · ' + r.hard + ' hard · ' + r.curbs + ' curb' + (r.curbs === 1 ? '' : 's') + (r.paid ? ' · +RP for a smooth ride' : '') + (D15 ? D15.reportBit() : '') + commend(r) + '</small><p>' + tip + '</p></div>'; }
