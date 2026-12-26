// Driving, kept light (polish15, mechanics 197, 202 + 219, 212, 220; 201's gap is already kept by keydrive's distance cap, so it adds nothing). The owner's call (2026-12-24): driving yourself
// is a fun minigame most players won't use, so these are small touches on the Driving score that already exists. No new
// panel, no new prompt: each one answers with smoothdrive's own chip (it rises from the car and flies to the Driving row),
// its tick and its buzz, and the shift report's Driving line reads them back.
//  197  Move over: the road crew's cones (the street's 'work' event) take a lane. Pass them slowly and the crew thanks you
//       (+2, "The crew waves thanks"); blow past at speed and it costs 2. Florida's Move Over law covers road crews.
//  202  Drive for the conditions: in rain, fog or a storm, and at night (219: don't outdrive your headlights), a smooth
//  219  stretch driven at an easy pace pays one more (+4 instead of +3: "Easy in the rain", "Inside your headlights").
//  212  Clean miles: miles you drive yourself without a hard stop or a curb add up across shifts (ten tiles a mile); every
//       25 clean in a row pays 5 RP and the 100 / 500 / 1,000 marks go in your career file. The report line shows them.
//  220  Driving notes: stopped after a slip (a hard stop, a curb, pumping the pedals), your partner gives one tip in the car
//       strip, in their voice, once a shift. Drive the next stretch clean and the tip lands: +3 and a word back.
// Loop: drive the city (the cruiser you drive yourself). Reads the street's events and weather (FX), traffic, the hour,
// the partner riding with you (car talk's strip) and the Driving record; feeds the Driving score, RP (award, which flies
// to the rank line) and the career file. Optimization pass: everything rides smoothdrive's ten-a-second tick (no clock of
// its own); the crew is looked for only while a work event exists and you're within 6 tiles, and nothing is drawn on the
// canvas.
const pc = () => (typeof window !== 'undefined' ? window.__pc : null);
const rnd = (a) => a[(Math.random() * a.length) | 0];
// what each partner says after a slip, and when the next stretch shows you took it (car talk voices, STYLE.md)
const TIPS = {
  walsh: { hard: 'Feet off the gas a block early. Let the car do the slowing. Brakes are for surprises.', curb: 'Swing wide, then turn. The back wheels cut the corner every time.', flip: 'Pick a pedal and stay on it. You\'re spilling my coffee.', ok: ['There it is. Told you.', 'Better. My coffee thanks you.'] },
  park: { hard: 'Okay, tip from the course: ease off early and just roll down. Works way better than the brake.', curb: 'Wide, then turn! The back wheels cut in. I learned that the hard way. Twice.', flip: 'Gas or brake, pick one and hold it. I get carsick. Not judging.', ok: ['Oh, that was smooth. Nice.', 'See? Rolling it down. So much better.'] },
  castillo: { hard: 'Ease off sooner. A hard stop at speed tells me you saw it late.', curb: 'Wider entry. The rear wheels track inside the front.', flip: 'Commit to the pedal. Rocking the car is noise.', ok: ['That\'s the drive I want to see.', 'Good. That\'s how a cruiser is driven.'] },
  _: { hard: 'Ease off early and let it roll. Save the hard brake for a real hazard.', curb: 'Swing wide before the turn. The rear wheels cut inside.', flip: 'Pick gas or brake and hold it.', ok: ['That\'s it. Smooth.', 'Better. Much better.'] } };
const MILE = 10, STEP = 25, MARKS = [100, 500, 1000];
export function installDrv15(H, api) {
  const S = H.S;
  const Z = { stretchV: 0, stretchT: 0, tip: null, tipSh: -1, faults: 0, el: null };
  const shNo = () => (S.stat && S.stat.shifts) || 0;
  const fx = () => (H.FX ? H.FX() : null) || {};
  // ---------- 197: the road crew ----------
  function crew(v, top) { const ev = fx().events; if (!ev || !ev.length) return; const P = H.P; for (const e of ev) { if (e.k !== 'work') continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d > 6 && !(e._d15 && e._d15.near)) continue; const w = e._d15 || (e._d15 = { sh: shNo(), near: 0, fast: 0, done: 0 }); /* kept on the event itself: one judgement per crew per shift */
      if (w.sh !== shNo()) { w.sh = shNo(); w.done = 0; w.near = 0; w.fast = 0; } if (w.done) continue;
      if (d < 2.6) { w.near = 1; if (v > top * .75) w.fast = 1; }
      else if (w.near && d > 3.4) { w.done = 1; if (w.fast) api.bump(-2, 'Too fast past the crew'); else api.bump(2, 'The crew waves thanks'); stat('moveOver'); } } }
  // ---------- 202 + 219: the conditions ----------
  function night() { try { const h = pc().hourNow(); return h < 6 || h >= 20; } catch (e) { return false; } }
  function cond() { const F = fx(); return F.storm ? 'Easy in the storm' : F.rain ? 'Easy in the rain' : F.fog ? 'Easy in the fog' : night() ? 'Inside your headlights' : ''; }
  // smoothdrive asks at each smooth stretch: the extra point and the chip's words, or nothing
  function stretch(top) { const avg = Z.stretchT > 0 ? Z.stretchV / Z.stretchT : 0; Z.stretchV = 0; Z.stretchT = 0; const c = cond(); if (!c || !top || avg > top * .65) return null; stat('condStretch'); return [1, c]; }
  // ---------- 212: clean miles ----------
  function cm() { return (S.cmi = S.cmi || { run: 0, best: 0, paid: 0, marks: 0 }); }
  function miles(dist) { const m = cm(); m.run += dist / MILE; if (m.run > m.best) m.best = m.run; const n = Math.floor(m.run / STEP); if (n > m.paid) { m.paid = n; const mi = n * STEP; if (H.award) H.award(5, mi + ' clean miles'); api.ping(5, 'RP · ' + mi + ' clean miles', typeof document !== 'undefined' && document.getElementById('hRank')); stat('cleanMiles');
      const mk = MARKS.filter((x) => mi >= x).length; if (mk > m.marks) { m.marks = mk; const C = H.cond && H.cond(); if (C && C.state) C.state.file.push({ id: 'miles' + mi, kind: 'record', sev: 0, what: mi + ' clean miles behind the wheel: no hard stops, no curbs.', owned: true, ans: 'owned', out: 'Commendation', sh: shNo(), when: Date.now() }); } } }
  function slip(kind) { const m = cm(); m.run = 0; m.paid = 0; Z.faults++; if (Z.tip && Z.tip.said) Z.tip.miss = 1; if (Z.tipSh !== shNo() && !Z.tip) Z.tip = { kind, said: 0 }; }
  // ---------- 220: the partner's note ----------
  function note(v, dist) { const T = Z.tip; if (!T) return; const CT = globalThis.__ct; if (!CT || !CT.note) return;
    if (!T.said) { if (v > .05 || CT.cur || CT.chip) return; T.stopT = (T.stopT || 0) + .1; if (T.stopT < 1.2) return; const k = CT.partnerK && CT.partnerK(); if (!k) return; const L = TIPS[k] || TIPS._; if (CT.note(L[T.kind] || L.hard, 6000)) { T.said = 1; T.k = k; T.run = 0; Z.tipSh = shNo(); stat('drvTip'); } return; }
    if (T.miss) { T.miss = 0; T.run = 0; return; } T.run += dist; if (T.run >= 30) { Z.tip = null; api.bump(3, 'Took the tip'); const L = TIPS[T.k] || TIPS._; if (!CT.cur) CT.note(rnd(L.ok), 3500); stat('drvTipKept'); } }
  function stat(k) { S.stat = S.stat || {}; S.stat[k] = (S.stat[k] || 0) + 1; }
  // ---------- railroad crossings (polish18): a lit crossing holds everyone short of the rails ----------
  // game.js asks __pcXing(e) before moving a traffic car, or the cruiser (or you on foot) on a route: true while the
  // next step is onto the rails at a lit crossing, or onto the spot of someone already waiting there (the queue). It lets
  // go the moment the gate goes dark, and never holds anyone longer than 15 s. Driving yourself you can roll through,
  // and it costs 3; stopping short and waiting it out pays 2 when the train clears.
  const XQ = []; let xqT = null;
  const xings = (W) => W._xg || (W._xg = (W.props || []).filter((p) => p.t === 'xing'));
  const litAt = (W, x) => xings(W).some((p) => p.on && Math.abs(p.x - x) < 3.5);
  function hold(e) { const W = pc() && pc().W, F = fx(); if (!W || W.railY == null || !F.train || !e.path || !e.path.length) { e._xgT = 0; return false; }
    if (xqT !== F.train) { xqT = F.train; XQ.length = 0; } const ry = W.railY, n = e.path[0], ny = Math.floor(n[1] + .01), ey = Math.floor(e.y + .01);
    let h = ny === ry && ey !== ry && litAt(W, n[0]); if (!h && ey !== ry && Math.abs(ny - ry) <= 3 && litAt(W, n[0])) h = XQ.some((q) => q !== e && Math.abs(q.x - n[0]) < .7 && Math.abs(q.y - n[1]) < .7);
    if (!h || (e._xgT = (e._xgT || 0) + 1 / 60) > 15) { const i = XQ.indexOf(e); if (i >= 0) XQ.splice(i, 1); if (!h) e._xgT = 0; return false; }
    if (XQ.indexOf(e) < 0) XQ.push(e); return true; }
  if (typeof self !== 'undefined') self.__pcXing = hold;
  // driving yourself: rolling onto the rails while the gate is lit costs 3; stopped short while it's lit, then on once it clears, pays 2
  const XW = { y: null, wait: null, rolled: null };
  function xing(v) { const W = pc() && pc().W, P = H.P, F = fx(); if (!W || W.railY == null || !P) return; const ry = W.railY, y = Math.floor(P.y + .01);
    if (F.train && y === ry && XW.y !== ry && XW.rolled !== F.train && litAt(W, P.x)) { XW.rolled = F.train; XW.wait = null; api.bump(-3, 'Rolled a lit crossing'); stat('xingRoll'); }
    if (F.train && v < .05 && y !== ry && Math.abs(P.y - ry - .5) < 3 && litAt(W, P.x) && XW.rolled !== F.train) XW.wait = { t: F.train, x: P.x };
    if (XW.wait && !litAt(W, XW.wait.x)) { const w = XW.wait; XW.wait = null; if (XW.rolled !== w.t) { api.bump(2, 'Waited for the train'); stat('xingWait'); } }
    XW.y = y; }
  // ten times a second from smoothdrive, while you drive yourself (dist: tiles you drove this tick)
  function tick(dt, top, KD, dist) { if (!top) return; const v = Math.max(0, KD.v); if (KD.on) { Z.stretchV += v * dt; Z.stretchT += dt; }
    crew(v, top); xing(v); if (dist > 0) miles(dist); note(v, dist); }
  // the report line's extra: clean miles in a row and the best run
  function reportBit() { const m = S.cmi; if (!m || !(m.best >= 1)) return ''; return ' · ' + Math.floor(m.run) + ' clean mi (best ' + Math.floor(m.best) + ')'; }
  const R = { tick, stretch, slip, reportBit, cond, Z, TIPS, hold, XQ, XW }; if (typeof globalThis !== 'undefined') globalThis.__drv15 = R; /* tests (tdrv15.js) */ return R;
}
