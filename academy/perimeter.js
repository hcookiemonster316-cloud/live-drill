// Perimeter planning (interaction rec 19, Emergency Call 112, Into the Breach). You lost sight of them; now box them
// in. The map shows where they were last seen and which way they went. You have three units to post at corners; then
// the likely routes run (a few hundred of them, each a guess at how someone on foot moves away from police: mostly
// forward, mostly on the sidewalks, never back toward the cruiser lights) and you see which ones your posts would catch.
// Catch most of them and the next unit radios "got him". Escape walks away.
// Loop: take a call -> choose how to handle it. Reads the district map (the minimap's base and the street grid) and
// the call's last-seen point; feeds the call's outcome and the backup units on the board. Cheap: the routes are
// computed once when you press Run, a few thousand grid steps; the map is the minimap's cached base.
import { keysNow } from './inputword.js';
const VW = 560, VH = 420, R = 15, ROUTES = 240, STEPS = 26;
export function installPerimeter(H) {
  function open(o, done) { const W = H.W(), N = H.N(), base = H.base(), sx0 = Math.round(o.x), sy0 = Math.round(o.y), dir = o.dir || [1, 0];
    const walk = (x, y) => x > 0 && y > 0 && x < N - 1 && y < N - 1 && W.walkable(x, y);
    // corners: walkable tiles near the last-seen point with three or more ways out
    const corners = []; for (let y = sy0 - R; y <= sy0 + R; y++) for (let x = sx0 - R; x <= sx0 + R; x++) { if (!walk(x, y) || Math.hypot(x - sx0, y - sy0) < 5) continue; /* nobody gets a unit to the very next corner in time */ const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => walk(x + dx, y + dy)).length; if (n >= 3 && !corners.some((c) => Math.abs(c[0] - x) + Math.abs(c[1] - y) < 6)) corners.push([x, y]); }
    corners.sort((A, B) => Math.hypot(A[0] - sx0, A[1] - sy0) - Math.hypot(B[0] - sx0, B[1] - sy0)); corners.length = Math.min(corners.length, 16); /* sixteen corners to choose from, nearest first */
    if (corners.length < 4) { done(null); return null; }
    const el = document.createElement('div'); el.className = 'perG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Set a perimeter');
    el.innerHTML = '<div class="peBox"><small>PERIMETER · ' + H.esc((o.where || 'LAST SEEN').toUpperCase()) + '</small><b>Box them in</b><p>Last seen here, heading the way of the arrow. Post three units at corners, then run it.' + (keysNow() ? ' Arrow keys pick a corner; Enter posts a unit there.' : '') + '</p><canvas class="peCv" tabindex="0" aria-label="Corners. Arrow keys move, Enter posts a unit." width="' + VW + '" height="' + VH + '"></canvas><div class="peAct"><span class="peN">3 units to post</span><button type="button" class="peRun" disabled>Run it</button><span class="peOut"></span></div></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    const cv = el.querySelector('.peCv'), g = cv.getContext('2d'), out = el.querySelector('.peOut'), runB = el.querySelector('.peRun'), nEl = el.querySelector('.peN');
    const k = Math.min(VW, VH) / (R * 2 + 2) / 1.0, scr = (x, y) => [VW / 2 + ((x - sx0) - (y - sy0)) * .7071 * k, VH / 2 + ((x - sx0) + (y - sy0)) * .7071 * k], s = base ? base.width / N : 1;
    let cur = -1, posts = [], routes = null, caught = 0, live = true, over = false, anim = 0, raf = 0;
    function draw() { g.fillStyle = '#0b1220'; g.fillRect(0, 0, VW, VH); if (base) { g.save(); g.translate(VW / 2, VH / 2); g.scale(k, k); g.rotate(Math.PI / 4); g.translate(-sx0, -sy0); g.scale(1 / s, 1 / s); g.globalAlpha = .6; g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0); g.restore(); }
      if (routes) { const upto = Math.min(routes.length, Math.floor(anim)); for (let i = 0; i < upto; i++) { const r = routes[i]; g.strokeStyle = r.hit ? 'rgba(74,222,128,.18)' : 'rgba(239,68,68,.16)'; g.lineWidth = 1.5; g.beginPath(); r.p.forEach(([x, y], j) => { const [px, py] = scr(x + .5, y + .5); if (j) g.lineTo(px, py); else g.moveTo(px, py); }); g.stroke(); } }
      corners.forEach(([x, y]) => { const [px, py] = scr(x + .5, y + .5), on = posts.some((p) => p[0] === x && p[1] === y); g.fillStyle = on ? '#60a5fa' : 'rgba(148,163,184,.55)'; g.beginPath(); g.arc(px, py, on ? 9 : 5, 0, 6.283); g.fill(); if (on) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.font = '800 10px "Meridian",sans-serif'; g.textAlign = 'center'; g.fillText(String(posts.findIndex((p) => p[0] === x && p[1] === y) + 1), px, py + 3.5); } });
      if (cur >= 0 && !routes) { const [px, py] = scr(corners[cur][0] + .5, corners[cur][1] + .5); g.strokeStyle = '#f5b800'; g.lineWidth = 2.5; g.beginPath(); g.arc(px, py, 14, 0, 6.283); g.stroke(); } /* the keyboard's corner */
      const [lx, ly] = scr(sx0 + .5, sy0 + .5), [ax, ay] = scr(sx0 + .5 + dir[0] * 2.5, sy0 + .5 + dir[1] * 2.5); g.strokeStyle = '#ef4444'; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, ly); g.lineTo(ax, ay); g.stroke(); g.fillStyle = '#ef4444'; g.beginPath(); g.arc(lx, ly, 7, 0, 6.283); g.fill(); g.fillStyle = '#fecaca'; g.font = '700 11px "Meridian Text",sans-serif'; g.textAlign = 'center'; g.fillText('last seen', lx, ly - 12); }
    let drawnK = ''; function frame() { if (!live) return; raf = requestAnimationFrame(frame); if (routes && anim < routes.length) { anim += 6; if (anim >= routes.length && !over) finish(); } const k = anim + '|' + cur + '|' + posts.length + '|' + posts.map((p) => p[0] + ',' + p[1]).join(';') + '|' + !!routes + '|' + over; if (k !== drawnK) { drawnK = k; draw(); } } /* pass 31: the map is redrawn when what it shows changes, not every frame */
    raf = requestAnimationFrame(frame);
    cv.onpointerdown = (e) => { if (routes) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * VW / r.width, y = (e.clientY - r.top) * VH / r.height; let best = null, bd = 18; corners.forEach((c) => { const [px, py] = scr(c[0] + .5, c[1] + .5), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = c; } }); if (!best) return; place(best); };
    function place(c) { const i = posts.findIndex((p) => p[0] === c[0] && p[1] === c[1]); if (i >= 0) posts.splice(i, 1); else if (posts.length < 3) { posts.push(c); H.beep(520 + posts.length * 120, .05, 'triangle', .03); H.buzz('tap'); } nEl.textContent = posts.length < 3 ? (3 - posts.length) + ' unit' + (3 - posts.length === 1 ? '' : 's') + ' to post' : 'All three posted'; runB.disabled = posts.length < 3; }
    // how someone on foot moves away from police: mostly forward, sometimes a turn, never straight back
    function simulate() { const out0 = []; for (let n = 0; n < ROUTES; n++) { let x = sx0, y = sy0, d = dir.slice(); const p = [[x, y]]; let hit = false;
        for (let st = 0; st < STEPS; st++) { const opts = [[d[0], d[1], 6], [d[1], -d[0], 1.6], [-d[1], d[0], 1.6]].filter(([dx, dy]) => walk(x + dx, y + dy)); if (!opts.length) break; let tot = opts.reduce((a, b) => a + b[2], 0), r = Math.random() * tot, ch = opts[0]; for (const op of opts) { r -= op[2]; if (r <= 0) { ch = op; break; } }
          d = [ch[0], ch[1]]; x += d[0]; y += d[1]; p.push([x, y]); if (posts.some((q) => Math.abs(q[0] - x) + Math.abs(q[1] - y) <= 2)) { hit = true; break; } /* a unit at a corner sees down the block a little (balancing pass 4: well-placed posts were topping out near the line) */ }
        out0.push({ p, hit }); } return out0; }
    runB.onclick = () => { if (routes || posts.length < 3) return; routes = simulate(); caught = routes.filter((r) => r.hit).length / routes.length; anim = 0; runB.disabled = true; H.beep(330, .1, 'sine', .03); };
    function finish() { over = true; const pct = Math.round(caught * 100), ok = caught >= .6; out.textContent = pct + '% of the likely routes run into one of your units. ' + (ok ? 'Unit two radios: "Got him. Hiding behind the dumpsters, right where you said."' : 'Too many ways out. The description goes out on the radio.'); out.className = 'peOut ' + (ok ? 'ok' : 'no'); H.buzz(ok ? 'ok' : 'bad'); if (ok) { H.beep(784, .08, 'triangle', .04); H.beep(1175, .12, 'triangle', .04, .1); }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'peDone'; b.textContent = 'Back to the scene'; el.querySelector('.peAct').appendChild(b); b.onclick = () => close({ ok, pct }); b.focus(); }
    // the keyboard's way (desktop rec 461): arrows (or WASD) hop to the nearest corner that way on screen, Enter or Space
    // posts a unit there or takes it back; with three posted, Run takes the focus and Enter runs it
    const hop = (dx, dy) => { if (cur < 0) { cur = 0; return; } const [cx, cy] = scr(corners[cur][0] + .5, corners[cur][1] + .5); let best = -1, bs = 1e9; corners.forEach((c, i) => { if (i === cur) return; const [px, py] = scr(c[0] + .5, c[1] + .5), vx = px - cx, vy = py - cy, d = Math.hypot(vx, vy), along = (vx * dx + vy * dy) / (d || 1); if (along < .5) return; const sc = d * (2 - along); if (sc < bs) { bs = sc; best = i; } }); if (best >= 0) { cur = best; H.beep(440, .03, 'sine', .015); } };
    const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(null); return; } if (routes || e.ctrlKey || e.metaKey || e.altKey) return; const dv = DIRS[e.key.length === 1 ? e.key.toLowerCase() : e.key], onBtn = document.activeElement === runB;
      if (dv) { e.preventDefault(); e.stopPropagation(); if (onBtn) cv.focus(); hop(dv[0], dv[1]); return; }
      if ((e.key === 'Enter' || e.key === ' ') && !onBtn) { e.preventDefault(); e.stopPropagation(); if (cur < 0) { cur = 0; return; } place(corners[cur]); if (posts.length === 3) runB.focus(); } };
    addEventListener('keydown', key, true); setTimeout(() => { if (live && keysNow()) { cv.focus(); cur = 0; } }, 60);
    function close(r) { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 250); done(r); }
    return { el, corners, place, run: () => runB.onclick(), get caught() { return caught; }, get over() { return over; } };
  }
  return { open };
}
