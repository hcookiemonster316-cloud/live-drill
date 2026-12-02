// The after-action replay (interaction rec 20, Rocket League's replays, Forza's rewind). After a pursuit you can watch
// it again from above, on the district map: your car's trail colored by distance (green inside the safe band, amber too
// close or too far), the suspect's in red, and the policy decision points marked where they happened, each with what
// you chose. It pauses on each mark so you can read it. Scrub, play, pause; Escape walks away.
// Loop: your career grows. Reads the pursuit log (purTick samples it four times a second) and the minimap's painted
// base; feeds the debrief (the safe-distance row, made visible). Cheap: drawn into one canvas only while open, from a
// trace of at most a few hundred points; the map is the minimap's own cached base, not repainted.
const VW = 640, VH = 380;
export function installAAR(H) {
  function open(o, done) { const tr = o.trace || [], marks = o.marks || []; if (tr.length < 4) { if (done) done(null); return null; }
    const el = document.createElement('div'); el.className = 'rplG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pursuit replay');
    el.innerHTML = '<div class="rpBox"><small>AFTER-ACTION REPLAY</small><b>' + H.esc(o.title || 'Your pursuit') + '</b><canvas class="rpCv" width="' + VW + '" height="' + VH + '"></canvas><div class="rpCtl"><button type="button" class="rpPlay">Pause</button><input type="range" class="rpScrub" min="0" max="1000" value="0" aria-label="Scrub the replay"><span class="rpT"></span><button type="button" class="rpX">Close</button></div><p class="rpCap"></p><p class="rpKey"><i class="g"></i>Safe distance <i class="a"></i>Too close or too far <i class="r"></i>Suspect</p></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    const cv = el.querySelector('.rpCv'), g = cv.getContext('2d'), cap = el.querySelector('.rpCap'), scrub = el.querySelector('.rpScrub'), tEl = el.querySelector('.rpT'), playB = el.querySelector('.rpPlay');
    const T = tr[tr.length - 1][0], base = o.base, N = o.N || 128, s = base ? base.width / N : 2;
    // fit the run: rotate like the minimap, then scale the run's extent into the view
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; tr.forEach((p) => { for (const [x, y] of [[p[1], p[2]], [p[3], p[4]]]) { const u = (x - y) * .7071, v = (x + y) * .7071; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); } });
    const k = Math.min(VW / (x1 - x0 + 16), VH / (y1 - y0 + 16)), cu = (x0 + x1) / 2, cvv = (y0 + y1) / 2;
    const scr = (x, y) => [VW / 2 + ((x - y) * .7071 - cu) * k, VH / 2 + ((x + y) * .7071 - cvv) * k];
    let t = 0, playing = true, last = performance.now(), live = true, raf = 0, hold = 0, mi = 0;
    const at = (tt) => { let i = 0; while (i < tr.length - 1 && tr[i + 1][0] <= tt) i++; return i; };
    function draw() { g.fillStyle = '#0b1220'; g.fillRect(0, 0, VW, VH);
      if (base) { g.save(); g.translate(VW / 2, VH / 2); g.scale(k, k); g.translate(-cu, -cvv); g.rotate(Math.PI / 4); g.scale(1 / s, 1 / s); g.globalAlpha = .55; g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0); g.restore(); }
      const n = at(t);
      for (let i = 1; i <= n; i++) { const a = tr[i - 1], b = tr[i], d = Math.hypot(b[3] - b[1], b[4] - b[2]), [ax, ay] = scr(a[3], a[4]), [bx, by] = scr(b[3], b[4]); g.strokeStyle = 'rgba(239,68,68,.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
        const [cx, cy] = scr(a[1], a[2]), [dx, dy] = scr(b[1], b[2]); g.strokeStyle = d >= 2.4 && d <= 7 ? '#4ade80' : '#fbbf24'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(dx, dy); g.stroke(); }
      marks.forEach((m) => { if (m.t > t) return; const p = tr[at(m.t)], [mx, my] = scr(p[1], p[2]); g.fillStyle = m.ok ? '#4ade80' : m.ok === false ? '#f87171' : '#93c5fd'; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx, my - 18); g.lineTo(mx + 11, my - 14); g.lineTo(mx, my - 10); g.fill(); g.fillRect(mx - 1, my - 18, 2, 18); });
      const p = tr[n], [px, py] = scr(p[1], p[2]), [sx, sy] = scr(p[3], p[4]); g.fillStyle = '#ef4444'; g.beginPath(); g.arc(sx, sy, 6, 0, 6.283); g.fill(); g.fillStyle = '#60a5fa'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 6, 0, 6.283); g.fill(); g.stroke();
      tEl.textContent = t.toFixed(1) + 's / ' + T.toFixed(0) + 's'; scrub.value = Math.round(t / T * 1000); }
    function frame(now) { if (!live) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (playing) { if (hold > 0) hold -= dt; else { t = Math.min(T, t + dt * 3); const m = marks[mi]; if (m && t >= m.t) { mi++; hold = 1.4; cap.textContent = m.label; cap.className = 'rpCap ' + (m.ok ? 'ok' : m.ok === false ? 'no' : ''); H.beep(m.ok === false ? 330 : 880, .06, 'triangle', .02); } if (t >= T) { playing = false; playB.textContent = 'Replay'; cap.textContent = o.verdict || cap.textContent; } } }
      if (t !== drawnT) { drawnT = t; draw(); } } /* pass 30: the replay is redrawn when its moment changes, not every frame while paused */
    let drawnT = -1; raf = requestAnimationFrame(frame);
    playB.onclick = () => { if (t >= T) { t = 0; mi = 0; } playing = !playing; playB.textContent = playing ? 'Pause' : 'Play'; };
    scrub.oninput = () => { t = scrub.value / 1000 * T; mi = marks.filter((m) => m.t <= t).length; hold = 0; };
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === ' ') { e.preventDefault(); e.stopPropagation(); playB.click(); } };
    addEventListener('keydown', key, true); el.querySelector('.rpX').onclick = () => close();
    function close() { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 250); if (done) done(true); }
    return { el, get t() { return t; }, seek: (x) => { t = Math.max(0, Math.min(T, x)); mi = marks.filter((m) => m.t <= t).length; }, close };
  }
  return { open };
}
