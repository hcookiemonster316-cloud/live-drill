// A foot pursuit through the alleys, with shortcuts (interaction rec 80, Mirror's Edge's runner vision). The suspect
// runs the streets; you run after them, choosing a way at every corner (arrow keys, or tap the corner you want). Hold
// LOOK (or Shift) and you read the block: fences you can hop and cut-throughs glow red, so you can cut a corner and
// come out in front of them. Looking costs a step, and in the rain the corners are slick. Call out the direction when
// the radio light comes on: you're never alone back there. Close the gap and they give up; lose them and you broadcast
// what you saw. Escape walks away.
// Loop: take a call -> choose how to handle it. Reads the call and the weather; feeds the call's outcome and radio
// discipline. Cheap: one small canvas, animated only while it's open.
const CW = 720, CH = 330, COLS = 7, ROWS = 4, NX = (c) => 60 + c * 100, NY = (r) => 45 + r * 80;
const id = (c, r) => r * COLS + c, cr = (i) => [i % COLS, Math.floor(i / COLS)];
export function installFootChase(H) {
  function open(o, done) { o = o || {};
    const el = document.createElement('div'); el.className = 'footG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Foot pursuit');
    el.innerHTML = '<div class="fcBox"><small>FOOT PURSUIT' + (o.where ? ' · ' + H.esc(o.where.toUpperCase()) : '') + '</small><b>Stay on them</b><p>Pick your way at each corner. Hold LOOK to read the block for a shortcut. Call it out when the radio light comes on.</p>' +
      '<canvas class="fcCv" width="' + CW + '" height="' + CH + '"></canvas><div class="fcAct"><button type="button" class="fcLook">LOOK</button><button type="button" class="fcCall">Call it out</button><span class="fcOut"></span></div></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    const cv = el.querySelector('.fcCv'), g = cv.getContext('2d'), out = el.querySelector('.fcOut'), callB = el.querySelector('.fcCall'), lookB = el.querySelector('.fcLook');
    // the streets, and a few fences you can hop (diagonal cuts through a block); a fence costs a moment to climb
    const adj = new Map(), add = (a, b, k) => { (adj.get(a) || adj.set(a, []).get(a)).push({ to: b, k }); (adj.get(b) || adj.set(b, []).get(b)).push({ to: a, k }); };
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { if (c < COLS - 1) add(id(c, r), id(c + 1, r), 'st'); if (r < ROWS - 1) add(id(c, r), id(c, r + 1), 'st'); }
    const cuts = []; for (let k = 0; k < 7; k++) { const c = 1 + Math.floor(Math.random() * (COLS - 2)), r = Math.floor(Math.random() * (ROWS - 1)), a = id(c, r), b = id(c + (Math.random() < .5 ? 1 : -1), r + 1); if (!cuts.some((x) => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a))) { cuts.push([a, b]); add(a, b, 'cut'); } }
    // the suspect's run: no doubling back, about twenty-five corners
    const sPath = [id(2, 1)]; let prev = -1; for (let k = 0; k < 26; k++) { const cur = sPath[sPath.length - 1], nb = adj.get(cur).filter((e) => e.k === 'st' && e.to !== prev); if (!nb.length) break; prev = cur; sPath.push(nb[Math.floor(Math.random() * nb.length)].to); }
    const SP = 92, MY = 114, wet = !!o.wet;
    let si = 0, sf = 0, me = { at: id(0, 1), to: null, f: 0, dir: [1, 0], hop: 0 }, want = null, look = false, t = 0, cueT = 5, need = 0, calls = 0, cues = 0, live = true, raf = 0, last = performance.now(), over = false, lookUsed = 0, cutsTaken = 0;
    const pos = (i) => { const [c, r] = cr(i); return [NX(c), NY(r)]; };
    const sPos = () => { const a = pos(sPath[si]), b = pos(sPath[Math.min(sPath.length - 1, si + 1)]); return [a[0] + (b[0] - a[0]) * sf, a[1] + (b[1] - a[1]) * sf]; };
    const mPos = () => { const a = pos(me.at); if (me.to == null) return a; const b = pos(me.to); return [a[0] + (b[0] - a[0]) * me.f, a[1] + (b[1] - a[1]) * me.f]; };
    const pick = (from) => { const nb = adj.get(from).filter((e) => e.k === 'st' || look); if (want) { const [fx, fy] = pos(from); let best = null, bs = .3; nb.forEach((e) => { const [tx, ty] = pos(e.to), dx = tx - fx, dy = ty - fy, L = Math.hypot(dx, dy), s = (dx * want[0] + dy * want[1]) / L; if (s > bs) { bs = s; best = e; } }); if (best) return best; }
      const st = nb.find((e) => { const [fx, fy] = pos(from), [tx, ty] = pos(e.to); return e.k === 'st' && Math.sign(tx - fx) === me.dir[0] && Math.sign(ty - fy) === me.dir[1]; }); return st || null; };
    function finish(ok, why) { if (over) return; over = true; out.textContent = why; out.className = 'fcOut ' + (ok ? 'ok' : 'no'); H.buzz(ok ? 'ok' : 'bad'); if (ok) { H.beep(70, .2, 'sine', .12); H.beep(660, .1, 'triangle', .04, .1); } else H.beep(200, .25, 'sine', .05);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fcDone'; b.textContent = 'Back to the scene'; el.querySelector('.fcAct').appendChild(b); b.onclick = () => close({ ok, calls, cues: Math.max(1, cues), cuts: cutsTaken, looks: lookUsed, t: Math.round(t) }); b.focus(); }
    function frame(now) { if (!live) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!over) { t += dt;
        // the suspect runs; at the end of the path they're gone
        sf += SP * dt / 100; while (sf >= 1 && si < sPath.length - 1) { sf -= 1; si++; } if (si >= sPath.length - 1) { sf = 0; finish(false, 'Gone over a wall at the end of the block. You broadcast the description and the direction.'); }
        // you: along an edge, or choosing at a corner
        if (me.hop > 0) me.hop -= dt; else { const sp = MY * (look ? .55 : 1); if (me.to == null) { const e = pick(me.at); if (e) { const [fx, fy] = pos(me.at), [tx, ty] = pos(e.to), turn = Math.sign(tx - fx) !== me.dir[0] || Math.sign(ty - fy) !== me.dir[1]; me.to = e.to; me.k = e.k; me.f = 0; me.dir = [Math.sign(tx - fx), Math.sign(ty - fy)]; if (e.k === 'cut') { me.hop = .45; cutsTaken++; H.beep(180, .08, 'square', .03); H.buzz('tap'); } else if (turn && wet) me.hop = .28; want = null; } }
          if (me.to != null) { const L = Math.hypot(pos(me.to)[0] - pos(me.at)[0], pos(me.to)[1] - pos(me.at)[1]); me.f += sp * dt / L; if (me.f >= 1) { me.at = me.to; me.to = null; me.f = 0; H.beep(1200 + Math.random() * 200, .012, 'triangle', .006); } } }
        const [sx, sy] = sPos(), [mx, my] = mPos(), d = Math.hypot(sx - mx, sy - my); if (d < 22) finish(true, 'Out of breath, hands up against the fence. "Okay, okay." ' + (calls ? 'Backup was right behind you because you kept calling it out.' : 'Next time, call it out: nobody knew where you were.'));
        if (t > 40) finish(false, 'They put too much distance between you. You broadcast the description and the last direction.');
        cueT -= dt; if (cueT <= 0) { cueT = 6; need = 3; cues++; callB.classList.add('cue'); } if (need > 0) { need -= dt; if (need <= 0) callB.classList.remove('cue'); } }
      // drawing: blocks, streets, the fences (only while looking), the two runners
      g.fillStyle = '#111827'; g.fillRect(0, 0, CW, CH); g.fillStyle = '#1f2937'; for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS - 1; c++) g.fillRect(NX(c) + 9, NY(r) + 9, 82, 62);
      g.strokeStyle = wet ? '#3b4a5f' : '#374151'; g.lineWidth = 14; g.lineCap = 'round'; adj.forEach((es, a) => es.forEach((e) => { if (e.k !== 'st' || e.to < a) return; const [ax, ay] = pos(a), [bx, by] = pos(e.to); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }));
      if (look) { g.strokeStyle = 'rgba(239,68,68,.9)'; g.lineWidth = 4; g.setLineDash([8, 6]); cuts.forEach(([a, b]) => { const [ax, ay] = pos(a), [bx, by] = pos(b); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }); g.setLineDash([]); const nx = sPath[Math.min(sPath.length - 1, si + 1)], [qx, qy] = pos(nx); g.strokeStyle = 'rgba(239,68,68,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(qx, qy, 14, 0, 6.283); g.stroke(); }
      if (me.to == null && !over) adj.get(me.at).forEach((e) => { if (e.k === 'cut' && !look) return; const [tx, ty] = pos(e.to); g.fillStyle = 'rgba(147,197,253,.35)'; g.beginPath(); g.arc(tx, ty, 9, 0, 6.283); g.fill(); });
      const [sx, sy] = sPos(), [mx, my] = mPos(), bob = Math.sin(now / 70) * 1.5; g.fillStyle = '#ef4444'; g.beginPath(); g.arc(sx, sy + bob, 8, 0, 6.283); g.fill(); g.fillStyle = '#60a5fa'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(mx, my - bob, 8, 0, 6.283); g.fill(); g.stroke();
      g.fillStyle = '#cbd5e1'; g.font = '700 12px "Meridian Text",sans-serif'; g.textAlign = 'left'; g.fillText(Math.round(Math.hypot(sx - mx, sy - my) / 3) + ' ft' + (wet ? ' · wet' : ''), 10, CH - 10); }
    raf = requestAnimationFrame(frame);
    const setLook = (on) => { if (over) return; if (on && !look) { lookUsed++; H.beep(520, .05, 'sine', .02); } look = on; lookB.classList.toggle('on', on); };
    lookB.onpointerdown = () => setLook(true); lookB.onpointerup = lookB.onpointerleave = () => setLook(false);
    callB.onclick = () => { if (over || need <= 0) return; need = 0; calls++; callB.classList.remove('cue'); H.beep(1400, .04, 'square', .02); H.radio && H.radio(o.cs || 'You', 'Foot pursuit, still ' + ['eastbound', 'southbound', 'westbound', 'northbound'][Math.floor(Math.random() * 4)] + ', gray hoodie.'); };
    cv.onpointerdown = (e) => { if (over || me.to != null) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * CW / r.width, y = (e.clientY - r.top) * CH / r.height, [fx, fy] = pos(me.at); want = [Math.sign(Math.round((x - fx) / 50)), Math.sign(Math.round((y - fy) / 40))]; };
    const key = (e) => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); want = k; } else if (e.key === 'Shift') { e.preventDefault(); setLook(e.type === 'keydown'); } else if (e.key === ' ' && e.type === 'keydown') { e.preventDefault(); e.stopPropagation(); callB.onclick(); } else if (e.key === 'Escape' && e.type === 'keydown') { e.preventDefault(); e.stopPropagation(); close(null); } };
    addEventListener('keydown', key, true); addEventListener('keyup', key, true);
    function close(r) { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); removeEventListener('keyup', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 250); done(r); }
    return { el, get state() { return { si, sf, me: Object.assign({}, me), look, calls, over, d: Math.hypot(sPos()[0] - mPos()[0], sPos()[1] - mPos()[1]), sPath: sPath.slice(), cuts: cuts.slice() }; }, steer: (k) => { want = k; }, setLook, jump: (i) => { me.at = i; me.to = null; me.f = 0; } };
  }
  return { open };
}
