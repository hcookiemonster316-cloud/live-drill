// pass 60 (2026-12-02): a flare's glow is one stamp, made once and sized by its flicker (a new gradient per flare per frame before)
import { answer } from './answer.js';
let FSPR = null; function flareSpr() { if (FSPR) return FSPR; const c = document.createElement('canvas'); c.width = c.height = 104; const g = c.getContext('2d'), gr = g.createRadialGradient(52, 52, 0, 52, 52, 52); gr.addColorStop(0, 'rgba(255,70,60,.8)'); gr.addColorStop(1, 'rgba(255,70,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 104, 104); return (FSPR = c); }
// Crash scene setup (interaction rec 48, Police Simulator's cones): before you work a crash, light the approach. A
// strip of road with the wreck at the far end; tap to set up to four flares upstream, then run traffic: the next car
// sees your farthest flare, the driver reacts (a second and a half) and brakes. Set them far enough back and the car
// stops short; too close and it slides into the scene. The numbers are honest: 45 mph is 66 feet a second, a second and
// a half to react, then a firm stop. One retry, and Escape walks away.
// Loop: take a call -> choose how to handle it. Reads the crash call; feeds the call's hazard handling (c.flares) and
// the lesson facts about setting a perimeter. Cheap: one small canvas, animated only while the car runs.
const FT = 400, V0 = 66, REACT = 1.5, DEC = 15; // feet of road shown, feet per second (45 mph), seconds, feet per second squared
export function installFlares(H) {
  function open(o, done) { const el = document.createElement('div'); el.className = 'flareG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Set flares');
    el.innerHTML = '<div class="fgBox"><small>CRASH SCENE · LIGHT THE APPROACH</small><b>Set your flares</b><p>Traffic comes from the left at 45 mph. Tap the road to set up to four flares, farthest first, then run traffic.</p><canvas class="fgCv" width="720" height="190"></canvas><div class="fgAct"><button type="button" class="fgRun" disabled>Run traffic</button><button type="button" class="fgClear">Pick them up</button><span class="fgOut"></span></div></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    const cv = el.querySelector('.fgCv'), g = cv.getContext('2d'), out = el.querySelector('.fgOut'), runB = el.querySelector('.fgRun'), W = 720, X0 = 40, X1 = 680, px = (ft) => X1 - ft / FT * (X1 - X0), ft = (x) => Math.round((X1 - x) / (X1 - X0) * FT);
    const BORN = {}, SPARK = []; let flares = [], car = null, tries = 0, live = true, raf = 0, res = null, demo = !!o.demo;
    function draw(now) { g.clearRect(0, 0, W, 190); g.fillStyle = '#0b0f16'; g.fillRect(0, 0, W, 190);
      g.fillStyle = '#2a2f37'; g.fillRect(0, 60, W, 80); g.fillStyle = '#e9c46a'; for (let x = 0; x < W; x += 34) g.fillRect(x, 99, 18, 3); g.fillStyle = '#cbd5e1'; g.fillRect(0, 60, W, 2); g.fillRect(0, 138, W, 2); // the road, its center line and edge lines
      g.fillStyle = '#64748b'; g.font = '600 11px "Meridian Text",sans-serif'; g.textAlign = 'center'; for (let f = 0; f <= FT; f += 100) { const x = px(f); g.fillRect(x, 142, 1, 8); g.fillText(f + ' ft', x, 162); } // the distance ruler
      // the wreck: two cars, hazards blinking
      const bl = Math.floor((now || 0) / 400) % 2; g.fillStyle = '#7c2d12'; g.fillRect(X1 - 6, 70, 36, 22); g.fillStyle = '#4b5563'; g.fillRect(X1 + 2, 94, 32, 20); g.fillStyle = bl ? '#fbbf24' : '#78350f'; g.fillRect(X1 - 6, 70, 4, 4); g.fillRect(X1 + 26, 70, 4, 4); g.fillRect(X1 + 2, 110, 4, 4); g.fillRect(X1 + 30, 110, 4, 4); /* both wrecks inside the frame, hazards blinking */
      // flares: a red glow each, flickering
      flares.forEach((f, k) => { const x = px(f), gr = BORN[f] ? Math.min(1, ((now || 0) - BORN[f]) / 450) : 1, fl = (.75 + .25 * Math.sin((now || 0) / 70 + k * 2.1)) * (.25 + .75 * gr); /* item 29: the light grows in after it lands */ const fs = flareSpr(); g.drawImage(fs, x - 26 * fl, 120 - 26 * fl, 52 * fl, 52 * fl); /* pass 60: one glow stamp, sized by the flicker */ g.fillStyle = '#fecaca'; g.fillRect(x - 1.5, 117, 3, 6); g.fillStyle = '#fca5a5'; g.font = '700 10px "Meridian Text",sans-serif'; g.fillText(f + ' ft', x, 52); });
      // item 29: the spark when a flare lands, a dozen embers that fall and fade in under half a second (only while they live)
      for (let i = SPARK.length - 1; i >= 0; i--) { const p = SPARK[i], t = ((now || 0) - p.t) / 1000; if (t > .45) { SPARK.splice(i, 1); continue; } g.fillStyle = 'rgba(255,' + (200 - t * 300 | 0) + ',120,' + (1 - t / .45).toFixed(2) + ')'; g.fillRect(p.x + p.vx * t, 120 + p.vy * t + 160 * t * t, 2, 2); }
      // the car: headlights, and brake lights once the driver reacts
      if (car) { const x = px(car.d); g.fillStyle = '#93c5fd'; g.fillRect(x - 30, 108, 30, 16); g.fillStyle = 'rgba(255,255,220,.25)'; g.beginPath(); g.moveTo(x, 110); g.lineTo(x + 60, 100); g.lineTo(x + 60, 134); g.lineTo(x, 122); g.fill(); if (car.br) { g.fillStyle = '#ef4444'; g.fillRect(x - 31, 110, 3, 4); g.fillRect(x - 31, 118, 3, 4); } } }
    const loop = (now) => { if (!live) return; draw(now); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    cv.onpointerdown = (e) => { if (car || res || demo) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * 190 / r.height; if (y < 55 || y > 145 || x > X1 - 10 || x < X0) return; if (flares.length >= 4) { out.textContent = 'Four is all you carry. Pick them up to start over.'; return; }
      const f = Math.round(ft(x) / 5) * 5; flares.push(f); flares.sort((a, b) => b - a); runB.disabled = false; land(f); out.textContent = flares.length + ' set. Farthest at ' + flares[0] + ' ft.'; };
    // a flare lands (item 29): a thump on the asphalt, the strike's hiss, a spark, and its light growing in
    function land(f) { const t = performance.now(), x = px(f); BORN[f] = t; for (let i = 0; i < 12; i++) { const a = -Math.PI * (.15 + .7 * Math.random()); SPARK.push({ t, x, vx: Math.cos(a) * (40 + Math.random() * 60), vy: Math.sin(a) * (60 + Math.random() * 70) }); } H.beep(72, .16, 'sine', .1); H.beep(260, .2, 'sawtooth', .015, .03); H.buzz('tap'); }
    el.querySelector('.fgClear').onclick = () => { if (car) return; flares = []; runB.disabled = true; res = null; out.textContent = ''; };
    runB.onclick = () => { if (car || !flares.length) return; runB.disabled = true; const sees = flares[0]; let t0 = performance.now(), v = V0, d = FT + 40, reactAt = null, last = t0;
      car = { d, br: false }; const step = (now) => { if (!live) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (d <= sees && reactAt == null) reactAt = now; if (reactAt != null && (now - reactAt) / 1000 >= REACT) { if (!car.br) { car.br = true; H.beep(900, .5, 'sawtooth', .012); } v = Math.max(0, v - DEC * dt); }
        d -= v * dt; car.d = d; if (d <= 12) { car.d = 12; return finish(false, 0); } if (v <= 0) return finish(true, Math.round(d)); requestAnimationFrame(step); }; requestAnimationFrame(step); };
    // the first time, a staged run shows the rule with no words (interaction rec 96, Portal 2): a line set far back,
    // a car that stops short of it with room to spare; then the road clears and it's your turn
    if (demo) { el.classList.add('demo'); setTimeout(() => { if (!live) return; [260, 205, 150].forEach((f, k) => setTimeout(() => { if (!live) return; flares.push(f); flares.sort((a, b) => b - a); land(f); }, k * 450)); setTimeout(() => { if (live) { runB.disabled = false; runB.onclick(); } }, 1600); }, 500); }
    function finish(stopped, short) { if (demo) { demo = false; H.beep(880, .08, 'triangle', .03); H.beep(1320, .1, 'triangle', .03, .1); setTimeout(() => { if (!live) return; car = null; res = null; flares = []; runB.disabled = true; out.textContent = ''; out.className = 'fgOut'; el.classList.remove('demo'); el.classList.add('yours'); }, 1300); return; } const n = flares.length, taper = n >= 3 && flares.every((f, k) => k === 0 || flares[k - 1] - f >= 20);
      if (!stopped) { H.beep(70, .3, 'sine', .14); H.beep(120, .12, 'square', .06, .03); H.buzz('bad'); H.hitPause(110); }
      res = stopped ? (short >= 30 && n >= 3 ? 2 : 1) : 0; if (res === 2) answer('small', cv); /* stopped short with room to work: the small answer (item 29) */
      out.textContent = !stopped ? 'It slid into the scene. The first flare has to be farther back: at 45 mph a car needs about 250 feet to see it, react and stop.' : res === 2 ? 'Stopped ' + short + ' ft short. Room to work, and a line of flares drivers can read.' + (taper ? '' : ' Spread them out a little more toward traffic next time.') : 'Stopped, but only ' + short + ' ft short' + (n < 3 ? ', with ' + n + ' flare' + (n === 1 ? '' : 's') : '') + '. Set them farther back and use more of them.';
      out.className = 'fgOut ' + (res === 2 ? 'ok' : res === 1 ? 'meh' : 'no'); tries++;
      const again = res < 2 && tries < 2; const act = el.querySelector('.fgAct'); const b = document.createElement('button'); b.type = 'button'; b.className = 'fgDone'; b.textContent = again ? 'Try again' : 'Back to the scene'; act.appendChild(b);
      b.onclick = () => { b.remove(); if (again) { car = null; res = null; flares = []; out.textContent = ''; out.className = 'fgOut'; return; } close(res); }; }
    const key = (e) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); close(null); };
    addEventListener('keydown', key, true);
    function close(r) { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 250); done(r); } }
  return { open };
}
