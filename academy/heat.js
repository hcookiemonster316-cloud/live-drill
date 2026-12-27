// Mobile 355: a long shift plans for heat. A phone runs 8 to 12 minutes of GPU work before it warms and throttles, and a
// full shift is 16; instead of letting auto-adjust lurch mid-shift, this watches the frame from the first minute of play
// and, once ten minutes are played, steps resolution (never the tier) down one notch quietly if the frame has grown by a
// quarter, and holds it there: auto-adjust may still step lower to keep 30 fps, but it climbs back only to the held
// notch. One step a session at most. The event goes into the speed report (DRS.heat) and the playtest log.
// Loop: drive the city (the whole street). Reads the frame timings (FJ, the same ones auto-adjust reads) and DRS;
// feeds auto-adjust (DRS.kx caps its climb) and the speed report. Cheap: one look a second at two numbers already kept,
// loaded after boot, phones only (?heat for a desktop test; ?heatmin=ms shortens a played minute for tests).
export function installHeat(pc0) {
  const q = location.search, phone = /[?&]heat\b/.test(q) || (matchMedia && matchMedia('(pointer: coarse)').matches), MIN = +(/[?&]heatmin=(\d+)/.exec(q) || [0, 60000])[1];
  if (!phone) return null;
  let pc = pc0, DRS = pc && pc.DRS; const H = { played: 0, base: null, b: [], w: [], step: null };
  const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  let last = performance.now();
  const tick = () => { const now = performance.now(), dt = now - last; last = now; if (!DRS) { pc = window.__pc; DRS = pc && pc.DRS; if (!DRS) return; }
    const FJ = pc.FJ, b = pc.busy && pc.busy(); if (document.hidden || !FJ || !pc.W || pc.paused || document.body.classList.contains('cine') || (b && b.fm) || dt > 3000) return; /* only frames of the street being played */
    H.played += dt; const m = H.played / MIN, smp = [FJ.iv, FJ.js];
    if (m >= 1 && m < 2) { H.b.push(smp); return; } /* the first full minute after the opening one, once boot and the first sprite builds have settled */
    if (m >= 2 && !H.base && H.b.length >= 5) H.base = [med(H.b.map((x) => x[0])), med(H.b.map((x) => x[1]))];
    if (!H.base || H.step) return; H.w.push(smp); if (H.w.length > 60) H.w.shift(); if (m < 10 || H.w.length < 20) return;
    const iv = med(H.w.map((x) => x[0])), js = med(H.w.map((x) => x[1])), up = iv >= H.base[0] * 1.25 || (H.base[1] >= 4 && js >= H.base[1] * 1.25);
    if (!up) return; const from = DRS.k, to = from > .6 ? Math.max(.6, Math.round((from - .1) * 100) / 100) : from; /* already at the floor auto-adjust keeps: hold it there */
    H.step = DRS.heat = { at: Math.round(m * 10) / 10, from, to, base: H.base.map((x) => +x.toFixed(1)), now: [+iv.toFixed(1), +js.toFixed(1)] };
    DRS.kx = to; if (to < from) pc.drsSet(to); DRS.lever = 'resolution held a step down for heat (minute ' + Math.floor(m) + ')';
    try { pc.PT && pc.PT.log && pc.PT.log('heat', DRS.heat); } catch (e) {} };
  setInterval(tick, Math.max(25, MIN / 60)); /* a look a second (more often under ?heatmin) */ window.__pcHeat = H; // tests read it
  return H;
}
