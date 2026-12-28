// Satisfaction 85 (Mech-AD): the block's opinion of you walks up to the car. Sit still in the cruiser for a moment on a
// block (a stop sign, a red light, parked to watch) and the people there show what they think of you:
//   a block that trusts you (+4 or better)   someone steps off the curb to your window, smiles or waves, one line,
//                                            3 RP (it flies) and a buzz: being known here pays
//   a block that doesn't (-3 or worse)       someone crosses slowly in front of your bumper, arms folded, looking at
//                                            you the whole way, and says so
//   in between                               nobody comes over: you are just a car
// At most once every four minutes and three times a shift, through the pacing director (a payoff beat, never on a
// call, never over a card), so it is a moment, not a pattern. Loop: drive the city -> the city remembers. Reads block
// trust (S.btrust, record.js and city26.js write it) and the car (P.inCar, P.vel); feeds the street (peds' own paths,
// poses and facing), shown.js's stage for the line, RP and the stats How to Play counts (carWave, carCold).
// Cheap: one look every half second at numbers already kept; people looked up only when it fires.
const pc = () => globalThis.__pc || {};
const WARM = ['(at your window, smiling) Hey, it\'s you. The block\'s been better since you started coming around.', '(waves through the glass) You\'re the one from the other night. Thank you. Really.', '(taps the roof, friendly) Stay safe out there, Officer. We see you.'],
  COLD = ['(crosses in front of your car, slowly, eyes on you) Mm-hm.', '(stops at your bumper, stares, then keeps walking) Nobody called you.', '(arms folded, to nobody in particular) There they go again.'];
const GAP = 240000, PER = 3;
export function installCarStop(H) {
  const S = H.S, sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), Z = () => { const z = (S.cstop = S.cstop || {}); if (z.sh !== sh()) { z.sh = sh(); z.n = 0; } return z; };
  let still = 0, last = -GAP, busy = false;
  const blk = (x, y) => Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11);
  const trust = () => { const p = pc(), P = p.P, W = p.W; if (!P || !W) return 0; return ((S.btrust || {})[W.did] || {})[blk(P.x, P.y)] || 0; };
  const mood = () => { const t = trust(); return t >= 4 ? 'warm' : t <= -3 ? 'cold' : null; };
  const stopped = () => { const p = pc(), P = p.P; return !!(P && P.inCar && Math.abs(P.vel || 0) < .15 && !(P.path && P.path.length) && !p.curCall && !p.inside && !self.__pcStg); };
  function say(e, t) { const sw = globalThis.__pcShown; if (sw && sw.bark && !(sw.stage && sw.stage())) { try { sw.bark(e, t, 4200); return true; } catch (x) {} } return false; }
  function play(k) { const p = pc(), P = p.P; if (!stopped() || busy) return false; const peds = (p.peds || []).filter((q) => q && !q.dog && !q.flag && !q.keep && !q.kid && Math.hypot(q.x - P.x, q.y - P.y) < 7 && Math.hypot(q.x - P.x, q.y - P.y) > 1.5).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
    const q = peds[0]; if (!q) return false; busy = true; last = performance.now(); const z = Z(); z.n++; H.saveS && H.saveS();
    const to = k === 'warm' ? [P.x + .95, P.y + .55] : [P.x - 1.1, P.y + 1.1], t0 = performance.now(); q.path = [to]; q.wait = 0; q.sp0 = q.sp; if (k === 'cold') q.sp = Math.min(q.sp || 1, .6); /* a slow walk, on purpose */
    const face = () => { q.face = (P.x - P.y) - (q.x - q.y) >= 0 ? 1 : -1; };
    const iv = setInterval(() => { const d = Math.hypot(q.x - to[0], q.y - to[1]); if (d > .5 && performance.now() - t0 < 5000 && p.peds.indexOf(q) >= 0) return; clearInterval(iv);
      face(); q.wait = 3.6; q.gest = k === 'warm' ? 'raise' : 'cross'; q.gestT = performance.now() + 3200; const L = k === 'warm' ? WARM : COLD, line = L[((z.i = (z.i || 0) + 1)) % L.length];
      const ok = say(q, line); if (ok) { try { H.stat(k === 'warm' ? 'carWave' : 'carCold'); } catch (e) {} try { (p.PREM || H.PREM).buzz(k === 'warm' ? 'tap' : 'bad'); } catch (e) {} if (k === 'warm' && H.award) setTimeout(() => H.award(3, 'a wave at the window'), 1400); }
      setTimeout(() => { q.sp = q.sp0 || q.sp; if (k === 'cold') { q.path = [[to[0] - 4, to[1] + 1.5]]; q.wait = 0; } busy = false; }, 3800); }, 200);
    return true; }
  setInterval(() => { try { if (!stopped()) { still = 0; return; } still += .5; const k = still >= 1.5 && performance.now() - last > GAP && Z().n < PER && !busy ? mood() : null; if (!k) return; const PA = pc().PACE; last = performance.now() - GAP + 20000; /* if the beat can't land, look again in 20 s */
      if (PA && PA.beat) PA.beat(() => { try { play(k); } catch (e) {} }, { key: 'carstop', after: 0, pay: true }); } catch (e) {} }, 500);
  const api = { mood, trust, stopped, play, get busy() { return busy; } };
  globalThis.__pcCarStop = api; return api;
}
