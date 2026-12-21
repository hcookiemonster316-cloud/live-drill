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
const BACKV = document.body;
// a phone held upright gets the block turned to portrait (mobile rec 51): the same 7x4 streets drawn transposed, 4 across
// and 7 down at the full width, so corners sit 80 px or more apart; a swipe picks a way as well as a tap; LOOK and Call it
// out are 64 px thumb buttons at the two bottom corners. The world never changes: only the drawing and the input turn.
export function installFootChase(H) {
  function open(o, done) { o = o || {}; const PORT = matchMedia('(orientation:portrait) and (max-width:620px)').matches, OFF = PORT ? 35 : 0, VW = PORT ? CH : CW, VH = PORT ? CW - 2 * OFF : CH, T = (x, y) => (PORT ? [y, x - OFF] : [x, y]), Ti = (x, y) => (PORT ? [y + OFF, x] : [x, y]); /* turned, the empty street ends above and below the block are trimmed */
    const el = document.createElement('div'); el.className = 'footG' + (PORT ? ' port' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Foot pursuit');
    el.innerHTML = '<div class="fcBox"><small>FOOT PURSUIT' + (o.where ? ' · ' + H.esc(o.where.toUpperCase()) : '') + '</small><b>Stay on them</b><p>Pick your way at each corner. Hold LOOK to read the block for a shortcut. Call it out when the radio light comes on.</p>' +
      '<canvas class="fcCv" width="' + VW + '" height="' + VH + '"></canvas><div class="fcAct"><button type="button" class="fcLook">LOOK</button><button type="button" class="fcCall">Call it out</button><span class="fcOut"></span></div></div>';
    document.body.appendChild(el); document.body.classList.add('footOn'); /* the chase owns the screen on a phone (mobile rec 23) */ requestAnimationFrame(() => el.classList.add('in'));
    const cv = el.querySelector('.fcCv'), g = cv.getContext('2d'), out = el.querySelector('.fcOut'), callB = el.querySelector('.fcCall'), lookB = el.querySelector('.fcLook');
    // the streets, and a few fences you can hop (diagonal cuts through a block); a fence costs a moment to climb
    const adj = new Map(), add = (a, b, k) => { (adj.get(a) || adj.set(a, []).get(a)).push({ to: b, k }); (adj.get(b) || adj.set(b, []).get(b)).push({ to: a, k }); };
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { if (c < COLS - 1) add(id(c, r), id(c + 1, r), 'st'); if (r < ROWS - 1) add(id(c, r), id(c, r + 1), 'st'); }
    const cuts = []; for (let k = 0; k < 7; k++) { const c = 1 + Math.floor(Math.random() * (COLS - 2)), r = Math.floor(Math.random() * (ROWS - 1)), a = id(c, r), b = id(c + (Math.random() < .5 ? 1 : -1), r + 1); if (!cuts.some((x) => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a))) { cuts.push([a, b]); add(a, b, 'cut'); } }
    // the suspect: at every corner they take the street that gets them farthest from you (mostly), never straight back
    const sus = { at: id(3, 1), to: id(4, 1), f: 0, prev: id(2, 1) };
    const SP = 96, MY = 112 + (H.fit ? H.fit() : 0), wet = !!o.wet; if (H.scuff) H.scuff(); /* PT counts on the street (PLANSYS 22): your best run time adds pace */
    let me = { at: id(0, 1), to: null, f: 0, dir: [1, 0], hop: 0 }, want = null, look = false, t = 0, cueT = 5, need = 0, calls = 0, cues = 0, live = true, raf = 0, last = performance.now(), over = false, lookUsed = 0, cutsTaken = 0;
    const pos = (i) => { const [c, r] = cr(i); return [NX(c), NY(r)]; };
    // the block, painted once: rooftops with vents and AC units, wet or dry alleys, bins, and one streetlight
    const bg = document.createElement('canvas'); bg.width = CW; bg.height = CH; { const b = bg.getContext('2d'); b.fillStyle = '#0d131d'; b.fillRect(0, 0, CW, CH);
      b.strokeStyle = wet ? '#34445a' : '#2d3542'; b.lineWidth = 16; b.lineCap = 'round'; adj.forEach((es, a) => es.forEach((e) => { if (e.k !== 'st' || e.to < a) return; const [ax, ay] = pos(a), [bx, by] = pos(e.to); b.beginPath(); b.moveTo(ax, ay); b.lineTo(bx, by); b.stroke(); }));
      const ROOF = ['#273041', '#2b2f3a', '#30302c', '#283a35', '#352b2b']; for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS - 1; c++) { const x = NX(c) + 10, y = NY(r) + 10, h = (c * 7 + r * 3) % 5; b.fillStyle = '#05080d'; b.fillRect(x + 3, y + 4, 80, 60); b.fillStyle = ROOF[h]; b.fillRect(x, y, 80, 60); b.fillStyle = 'rgba(255,255,255,.05)'; b.fillRect(x, y, 80, 3); b.fillStyle = '#4b5563'; b.fillRect(x + 10 + h * 8, y + 12, 14, 10); b.fillStyle = '#6b7280'; b.fillRect(x + 12 + h * 8, y + 14, 10, 2); b.fillStyle = '#374151'; b.beginPath(); b.arc(x + 60 - h * 4, y + 42, 5, 0, 6.283); b.fill(); }
      for (let k = 0; k < 9; k++) { const c = (k * 3) % (COLS - 1), r = k % ROWS, [x, y] = pos(id(c, r)); b.fillStyle = '#14532d'; b.fillRect(x + 22, y - 6, 9, 7); b.fillStyle = '#166534'; b.fillRect(x + 22, y - 6, 9, 2); }
      if (wet) for (let k = 0; k < 40; k++) { b.fillStyle = 'rgba(147,197,253,.07)'; b.beginPath(); b.ellipse((k * 137) % CW, (k * 71) % CH, 10, 3, 0, 0, 6.283); b.fill(); }
      const [lx, ly] = pos(id(4, 2)), gr = b.createRadialGradient(lx, ly, 2, lx, ly, 110); gr.addColorStop(0, 'rgba(253,224,160,.30)'); gr.addColorStop(1, 'rgba(253,224,160,0)'); b.fillStyle = gr; b.fillRect(lx - 110, ly - 110, 220, 220); b.fillStyle = '#fde68a'; b.fillRect(lx - 2, ly - 2, 4, 4); /* one light */
      const vg = b.createRadialGradient(CW / 2, CH / 2, CH * .4, CW / 2, CH / 2, CW * .7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); b.fillStyle = vg; b.fillRect(0, 0, CW, CH); }
    const runner = (x, y, col, head, bob, lean) => { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + 2, y + 6, 7, 3, 0, 0, 6.283); g.fill(); g.fillStyle = col; g.fillRect(x - 4 + lean, y - 8 + bob, 8, 10); g.fillStyle = head; g.beginPath(); g.arc(x + lean, y - 11 + bob, 4, 0, 6.283); g.fill(); g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 2, y + 2 + bob); g.lineTo(x - 4 - bob, y + 7); g.moveTo(x + 2, y + 2 + bob); g.lineTo(x + 4 + bob, y + 7); g.stroke(); };
    const trailS = [], trailM = [];
    const sPos = () => { const a = pos(sus.at), b = pos(sus.to); return [a[0] + (b[0] - a[0]) * sus.f, a[1] + (b[1] - a[1]) * sus.f]; };
    const sNext = () => { const [mx, my] = mPos(), nb = adj.get(sus.at).filter((e) => e.k === 'st' && e.to !== sus.prev), far = (e) => { const [x, y] = pos(e.to); return Math.hypot(x - mx, y - my) + Math.random() * 60; }; nb.sort((x, y) => far(y) - far(x)); return nb[0] ? nb[0].to : sus.prev; };
    const mPos = () => { const a = pos(me.at); if (me.to == null) return a; const b = pos(me.to); return [a[0] + (b[0] - a[0]) * me.f, a[1] + (b[1] - a[1]) * me.f]; };
    const pick = (from) => { const nb = adj.get(from).filter((e) => e.k === 'st' || look); if (want) { const [fx, fy] = pos(from); let best = null, bs = .3; nb.forEach((e) => { const [tx, ty] = pos(e.to), dx = tx - fx, dy = ty - fy, L = Math.hypot(dx, dy), s = (dx * want[0] + dy * want[1]) / L; if (s > bs) { bs = s; best = e; } }); if (best) return best; }
      const st = nb.find((e) => { const [fx, fy] = pos(from), [tx, ty] = pos(e.to); return e.k === 'st' && Math.sign(tx - fx) === me.dir[0] && Math.sign(ty - fy) === me.dir[1]; }); return st || null; };
    function finish(ok, why) { if (over) return; over = true; out.textContent = why; out.className = 'fcOut ' + (ok ? 'ok' : 'no'); H.buzz(ok ? 'ok' : 'bad'); if (ok) { H.beep(70, .2, 'sine', .12); H.beep(660, .1, 'triangle', .04, .1); } else H.beep(200, .25, 'sine', .05);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fcDone'; b.textContent = 'Back to the scene'; el.querySelector('.fcAct').appendChild(b); b.onclick = () => close({ ok, calls, cues: Math.max(1, cues), cuts: cutsTaken, looks: lookUsed, t: Math.round(t) }); b.focus(); }
    function frame(now) { if (!live) return; raf = requestAnimationFrame(frame); if (document.hidden || BACKV.classList.contains('backVeil')) { last = now; return; } /* back from the lock screen: the chase holds until you tap (mobile rec 331) */ const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!over) { t += dt;
        // the suspect runs; at the end of the path they're gone
        { const L = Math.hypot(pos(sus.to)[0] - pos(sus.at)[0], pos(sus.to)[1] - pos(sus.at)[1]); sus.f += SP * dt / L; if (sus.f >= 1) { sus.prev = sus.at; sus.at = sus.to; sus.f = 0; sus.to = sNext(); } }
        // you: along an edge, or choosing at a corner
        if (me.hop > 0) me.hop -= dt; else { const sp = MY * (look ? .55 : 1); if (me.to == null) { const e = pick(me.at); if (e) { const [fx, fy] = pos(me.at), [tx, ty] = pos(e.to), turn = Math.sign(tx - fx) !== me.dir[0] || Math.sign(ty - fy) !== me.dir[1]; me.to = e.to; me.k = e.k; me.f = 0; me.dir = [Math.sign(tx - fx), Math.sign(ty - fy)]; if (e.k === 'cut') { me.hop = .45; cutsTaken++; H.beep(180, .08, 'square', .03); H.buzz('tap'); } else if (turn && wet) me.hop = .28; want = null; } }
          if (me.to != null) { const L = Math.hypot(pos(me.to)[0] - pos(me.at)[0], pos(me.to)[1] - pos(me.at)[1]); me.f += sp * dt / L; if (me.f >= 1) { me.at = me.to; me.to = null; me.f = 0; H.beep(1200 + Math.random() * 200, .012, 'triangle', .006); } } }
        const [sx, sy] = sPos(), [mx, my] = mPos(), d = Math.hypot(sx - mx, sy - my); if (d < 18) finish(true, 'Out of breath, hands up against the fence. "Okay, okay." ' + (calls ? 'Backup was right behind you because you kept calling it out.' : 'Next time, call it out: nobody knew where you were.'));
        if (t > 32) finish(false, 'Gone over a wall at the end of the block. You broadcast the description and the last direction.');
        cueT -= dt; if (cueT <= 0) { cueT = 6; need = 3; cues++; callB.classList.add('cue'); } if (need > 0) { need -= dt; if (need <= 0) callB.classList.remove('cue'); } }
      // drawing: blocks, streets, the fences (only while looking), the two runners
      if (PORT) g.setTransform(0, 1, 1, 0, 0, -OFF); g.drawImage(bg, 0, 0);
      if (look) { g.strokeStyle = 'rgba(239,68,68,.9)'; g.lineWidth = 4; g.setLineDash([8, 6]); cuts.forEach(([a, b]) => { const [ax, ay] = pos(a), [bx, by] = pos(b); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }); g.setLineDash([]); const [qx, qy] = pos(sus.to); g.strokeStyle = 'rgba(239,68,68,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(qx, qy, 14, 0, 6.283); g.stroke(); }
      if (me.to == null && !over) adj.get(me.at).forEach((e) => { if (e.k === 'cut' && !look) return; const [tx, ty] = pos(e.to); g.fillStyle = 'rgba(147,197,253,.35)'; g.beginPath(); g.arc(tx, ty, 9, 0, 6.283); g.fill(); });
      let [sx, sy] = sPos(), [mx, my] = mPos(); const bob = over ? 0 : Math.sin(now / 70) * 1.5; if (!over) { trailS.push([sx, sy]); trailM.push([mx, my]); if (trailS.length > 14) { trailS.shift(); trailM.shift(); } }
      g.fillStyle = 'rgb(239,68,68)'; trailS.forEach(([x, y], k) => { g.globalAlpha = k / 40; g.fillRect(x - 2, y - 2, 4, 4); }); g.fillStyle = 'rgb(96,165,250)'; trailM.forEach(([x, y], k) => { g.globalAlpha = k / 40; g.fillRect(x - 2, y - 2, 4, 4); }); g.globalAlpha = 1; /* pass 27: the trails' fade as alpha (28 color strings a frame before) */
      if (PORT) g.setTransform(1, 0, 0, 1, 0, 0); { const [a1, b1] = T(sx, sy), [a2, b2] = T(mx, my); sx = a1; sy = b1; mx = a2; my = b2; } /* the runners stand upright on a turned block */
      runner(sx, sy, '#6b7280', '#d6a77a', bob, 0); g.strokeStyle = 'rgba(239,68,68,.7)'; g.lineWidth = 1.5; g.beginPath(); g.arc(sx, sy - 3, 13, 0, 6.283); g.stroke(); g.fillStyle = 'rgba(96,165,250,.25)'; g.beginPath(); g.arc(mx, my - 3, 12, 0, 6.283); g.fill(); runner(mx, my, '#3b82f6', '#c58c62', -bob, 0); g.fillStyle = '#facc15'; g.fillRect(mx - 1, my - 6 - bob, 2, 2); /* your badge catches the light */
      g.fillStyle = '#cbd5e1'; g.font = '700 12px "Meridian Text",sans-serif'; g.textAlign = 'left'; g.fillText(Math.round(Math.hypot(sx - mx, sy - my) / 3) + ' ft' + (wet ? ' · wet' : ''), 10, VH - 10); }
    raf = requestAnimationFrame(frame);
    const setLook = (on) => { if (over) return; if (on && !look) { lookUsed++; H.beep(520, .05, 'sine', .02); } look = on; lookB.classList.toggle('on', on); };
    lookB.onpointerdown = (e) => { try { lookB.setPointerCapture(e.pointerId); } catch (x) {} setLook(true); }; lookB.onpointerup = lookB.onpointercancel = () => setLook(false); lookB.onlostpointercapture = () => setLook(false); /* a thumb that slides off LOOK keeps looking until it lifts (mobile rec 64) */
    callB.onclick = () => { if (over || need <= 0) return; need = 0; calls++; callB.classList.remove('cue'); H.beep(1400, .04, 'square', .02); H.radio && H.radio(o.cs || 'You', 'Foot pursuit, still ' + ['eastbound', 'southbound', 'westbound', 'northbound'][Math.floor(Math.random() * 4)] + ', gray hoodie.'); };
    const scr = (k) => (PORT ? [k[1], k[0]] : k); /* a screen direction, in the block's own terms */ let sw = null;
    cv.onpointerdown = (e) => { sw = [e.clientX, e.clientY]; if (over || me.to != null) return; const r = cv.getBoundingClientRect(), [x, y] = Ti((e.clientX - r.left) * VW / r.width, (e.clientY - r.top) * VH / r.height), [fx, fy] = pos(me.at); want = [Math.sign(Math.round((x - fx) / 50)), Math.sign(Math.round((y - fy) / 40))]; };
    cv.onpointerup = (e) => { if (!sw || over) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1]; sw = null; if (Math.hypot(dx, dy) < 28) return; want = scr(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); }; /* a swipe picks the way too */
    const key = (e) => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); want = scr(k); } else if (e.key === 'Shift') { e.preventDefault(); setLook(e.type === 'keydown'); } else if (e.key === ' ' && e.type === 'keydown') { e.preventDefault(); e.stopPropagation(); callB.onclick(); } else if (e.key === 'Escape' && e.type === 'keydown') { e.preventDefault(); e.stopPropagation(); close(null); } };
    addEventListener('keydown', key, true); addEventListener('keyup', key, true);
    function close(r) { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); removeEventListener('keyup', key, true); el.classList.remove('in'); document.body.classList.remove('footOn'); setTimeout(() => el.remove(), 250); done(r); }
    return { el, port: PORT, nodeGap: () => { const r = cv.getBoundingClientRect(), k = r.width / VW; return Math.round(Math.min(80, 100) * k); }, get state() { return { sus: Object.assign({}, sus), me: Object.assign({}, me), look, calls, over, d: Math.hypot(sPos()[0] - mPos()[0], sPos()[1] - mPos()[1]), cuts: cuts.slice() }; }, steer: (k) => { want = k; }, setLook, jump: (i) => { me.at = i; me.to = null; me.f = 0; } };
  }
  return { open };
}
