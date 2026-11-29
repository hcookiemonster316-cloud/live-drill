// The full map (owner's call, 2026-11-29: "a way to look at a full map to see where things are marked"). Styled as the
// cruiser's AVL screen (automatic vehicle location) on the MDT: the whole district at once, the same diamond the
// minimap shows, every mark on it with a name (the call, your next step, people with questions, side cases, leads,
// regulars you know, squadmates), the places you haven't walked yet under fog, and a tap on any mark or building to
// route there. Drag to pan, pinch or scroll to zoom, M or Esc to close.
// Loop: drive the city -> take a call. Reads the minimap's marks and the explored fog; feeds the route you drive (goTo)
// and the tracker. Cheap: the district is painted once per visit; the screen redraws only when you pan, zoom, tap,
// or twice a second for the moving dots, and nothing at all while it's closed.
export function installFullMap(H) {
  const esc = H.esc; let el = null, cv = null, g = null, base = null, baseW = null, fog = null, cx = 0, cy = 0, zoom = 1, sel = null, tm = 0, filt = { call: 1, step: 1, people: 1, cases: 1, places: 1, squad: 1 }, LAST = [];
  const KIND = { call: ['Call', '#ff3b4e', 'call'], step: ['Next step', '#e3e8ee', 'step'], ask: ['Has a question', '#c9d2dc', 'people'], info: ['Something to read', '#8b5cf6', 'people'], side: ['Side case', '#9db0c3', 'cases'], lead: ['A lead', '#c9d2dc', 'cases'], reg: ['A regular', '#fde68a', 'people'], squad: ['Squadmate', '#34d399', 'squad'], cadet: ['Cadet', '#60a5fa', 'squad'], secret: ['Secret spot', '#a78bfa', 'places'], poi: ['Point of interest', '#f59e0b', 'places'], place: ['Building', '#94a3b8', 'places'] };
  const PX = 4; // the district painted at four pixels a tile
  function paint() { const W = H.world(), N = H.N(), T = H.T; if (base && baseW === W) return; base = document.createElement('canvas'); base.width = base.height = N * PX; const b = base.getContext('2d');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = W.at(x, y); if (!v) continue; b.fillStyle = v === T.ROAD ? '#3b4250' : v === T.BLDG ? '#7d8796' : v === T.WATER ? '#1f4f73' : v === T.GRASS ? '#2f5226' : v === T.LOT ? '#2c3139' : '#5e5a52'; b.fillRect(x * PX, y * PX, PX, PX); }
    b.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (W.at(x, y) === T.BLDG && W.at(x, y - 1) !== T.BLDG) b.fillRect(x * PX, y * PX, PX, 1); // the lit edge of each roof
    baseW = W; fog = null; }
  function paintFog() { const ex = H.explored(), N = H.N(); if (fog || ex == null) return; fog = document.createElement('canvas'); fog.width = fog.height = N * PX; const f = fog.getContext('2d'); f.fillStyle = 'rgba(5,9,18,.55)'; f.fillRect(0, 0, fog.width, fog.height); for (let i = 0; i < N * N; i++) if (ex[i] === '1') f.clearRect((i % N) * PX, Math.floor(i / N) * PX, PX, PX); }
  // world tile -> screen: the minimap's diamond (45 degrees), centred on (cx, cy)
  const K = () => zoom * Math.min(cv.width, cv.height) / (H.N() * 1.15);
  const proj = (x, y) => { const k = K(), dx = (x - cx) * k, dy = (y - cy) * k; return [cv.width / 2 + (dx - dy) * .7071, cv.height / 2 + (dx + dy) * .7071]; };
  const unproj = (sx, sy) => { const k = K(), a = (sx - cv.width / 2) / .7071, c = (sy - cv.height / 2) / .7071; return [cx + (a + c) / 2 / k, cy + (c - a) / 2 / k]; };
  function marks() { const out = H.marks().filter((m) => filt[(KIND[m.k] || KIND.poi)[2]]); if (filt.places && zoom >= 1.6) (H.world().lots || []).forEach((l) => { if (l.name && l.door && (!H.seen || H.seen(l.door[0] + .5, l.door[1] + .5) || H.seen(l.door[0] + .5, l.door[1] + 1.5))) out.push({ k: 'place', x: l.door[0] + .5, y: l.door[1] + .5, label: l.name }); }); /* a building's name only once you've been past its door */ return out; }
  function draw() { if (!el) return; const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(r.width * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); } paint(); paintFog();
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#060a12'; g.fillRect(0, 0, cv.width, cv.height); const k = K();
    g.save(); g.translate(cv.width / 2, cv.height / 2); g.rotate(Math.PI / 4); g.scale(k / PX, k / PX); g.translate(-cx * PX, -cy * PX); g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0); if (fog) g.drawImage(fog, 0, 0); g.restore();
    g.strokeStyle = 'rgba(74,222,128,.06)'; g.lineWidth = 1; const st = 48 * dpr; for (let x = (cv.width / 2) % st; x < cv.width; x += st) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, cv.height); g.stroke(); } for (let y = (cv.height / 2) % st; y < cv.height; y += st) { g.beginPath(); g.moveTo(0, y); g.lineTo(cv.width, y); g.stroke(); } // the AVL grid
    const ms = marks(), s = dpr; LAST = ms; if (sel) { const m2 = ms.find((m) => m.k === sel.k && m.label === sel.label); if (m2) sel = m2; } g.textAlign = 'center'; g.textBaseline = 'middle';
    ms.forEach((m) => { const [x, y] = proj(m.x, m.y), c = m.c || (KIND[m.k] || KIND.poi)[1]; if (x < -20 || y < -20 || x > cv.width + 20 || y > cv.height + 20) return; m._s = [x, y];
      if (m.k === 'place') { g.fillStyle = 'rgba(148,163,184,.75)'; g.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s); if (zoom >= 2.4) { g.font = '600 ' + 10 * s + 'px "Meridian Text",sans-serif'; g.fillStyle = 'rgba(203,213,225,.8)'; g.fillText(m.label, x, y - 9 * s); } return; }
      g.fillStyle = c; g.strokeStyle = '#060a12'; g.lineWidth = 2 * s;
      if (m.k === 'step') { g.beginPath(); g.moveTo(x, y - 8 * s); g.lineTo(x + 6 * s, y); g.lineTo(x, y + 8 * s); g.lineTo(x - 6 * s, y); g.closePath(); g.stroke(); g.fill(); }
      else if (m.k === 'side') { g.strokeRect(x - 5 * s, y - 5 * s, 10 * s, 10 * s); g.fillRect(x - 5 * s, y - 5 * s, 10 * s, 10 * s); }
      else if (m.k === 'lead') { g.font = '800 ' + 15 * s + 'px Meridian,sans-serif'; g.lineWidth = 3 * s; g.strokeText('?', x, y); g.fillText('?', x, y); }
      else { const r0 = (m.k === 'call' ? 7 : 5) * s; if (m.k === 'call') { const p = (performance.now() / 900) % 1; g.strokeStyle = 'rgba(255,59,78,' + (1 - p) + ')'; g.lineWidth = 2 * s; g.beginPath(); g.arc(x, y, r0 + p * 16 * s, 0, 7); g.stroke(); g.strokeStyle = '#060a12'; } g.beginPath(); g.arc(x, y, r0, 0, 7); g.stroke(); g.fill(); } });
    { const P = H.P, [x, y] = proj(P.x, P.y), d = [[1, 0], [0, 1], [-1, 0], [0, -1]][(P.dir || 0) & 3], [x2, y2] = proj(P.x + d[0], P.y + d[1]), a = Math.atan2(y2 - y, x2 - x); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(245,184,0,.2)'; g.beginPath(); g.arc(0, 0, 16 * s, 0, 7); g.fill(); g.fillStyle = '#f5b800'; g.strokeStyle = '#fff'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(11 * s, 0); g.lineTo(-7 * s, 7 * s); g.lineTo(-3 * s, 0); g.lineTo(-7 * s, -7 * s); g.closePath(); g.fill(); g.stroke(); g.restore(); } // you
    if (sel && sel._s) { const [x, y] = sel._s; g.strokeStyle = '#4ade80'; g.lineWidth = 2 * s; g.setLineDash([4 * s, 3 * s]); g.strokeRect(x - 13 * s, y - 13 * s, 26 * s, 26 * s); g.setLineDash([]); } }
  function card() { const c = el.querySelector('.fmCard'); if (!sel) { c.hidden = true; return; } const kd = KIND[sel.k] || KIND.poi, P = H.P, ft = Math.round(Math.hypot(sel.x - P.x, sel.y - P.y) * 20 / 10) * 10;
    c.innerHTML = '<small style="color:' + (sel.c || kd[1]) + '">' + esc(kd[0]) + '</small><b>' + esc(sel.label || kd[0]) + '</b><span>' + (ft < 12 ? 'Right here' : ft + ' ft from you') + '</span><div><button type="button" class="fmGo">Route ▸</button><button type="button" class="fmX">Close</button></div>'; c.hidden = false;
    c.querySelector('.fmGo').onclick = () => { const m = sel; close(); H.route(m.x, m.y); H.buzz && H.buzz('tap'); }; c.querySelector('.fmX').onclick = () => { sel = null; card(); draw(); }; }
  function pick(sx, sy) { const r = cv.getBoundingClientRect(), dpr = cv.width / r.width, x = (sx - r.left) * dpr, y = (sy - r.top) * dpr; let best = null, bd = 22 * dpr; LAST.forEach((m) => { if (!m._s) return; const d = Math.hypot(m._s[0] - x, m._s[1] - y); if (d < bd) { bd = d; best = m; } }); sel = best; card(); draw(); }
  function open() { if (el) return; const W = H.world(), N = H.N(); cx = H.P.x; cy = H.P.y; zoom = H.inside() ? 1 : 1.3; sel = null;
    el = document.createElement('div'); el.className = 'fmap';
    el.innerHTML = '<div class="fmBox"><header class="fmTop"><span class="fmTag">AVL</span><div><b>' + esc(H.inside() ? 'FLOOR PLAN · ' + (H.placeName() || '').toUpperCase() : (H.districtName() || 'DISTRICT').toUpperCase()) + '</b><small>UNIT ' + esc(H.S.cs || '') + ' · ' + esc(H.hour()) + ' · GPS LOCK</small></div><button type="button" class="fmB" data-a="board">District board</button><button type="button" class="fmB fmClose" aria-label="Close map">✕</button></header>' +
      '<div class="fmView"><canvas class="fmCv"></canvas><div class="fmCard" hidden></div><div class="fmZoom"><button type="button" data-z="1.4" aria-label="Zoom in">+</button><button type="button" data-z=".72" aria-label="Zoom out">−</button><button type="button" data-a="me" aria-label="Center on me">◎</button></div></div>' +
      '<footer class="fmKey">' + [['call', 'Calls', '#ff3b4e'], ['step', 'Next step', '#e3e8ee'], ['people', 'People', '#c9d2dc'], ['cases', 'Cases & leads', '#9db0c3'], ['squad', 'Squad', '#34d399'], ['places', 'Places', '#94a3b8']].map(([k, n, c]) => '<button type="button" data-f="' + k + '" class="' + (filt[k] ? 'on' : '') + '"><i style="background:' + c + '"></i>' + n + '</button>').join('') + '</footer></div>';
    document.body.appendChild(el); cv = el.querySelector('.fmCv'); g = cv.getContext('2d'); requestAnimationFrame(() => { el.classList.add('in'); draw(); });
    el.querySelector('.fmClose').onclick = close; el.querySelector('[data-a="board"]').onclick = () => { close(); H.board(); }; el.onclick = (e) => { if (e.target === el) close(); };
    el.querySelectorAll('[data-z]').forEach((b) => (b.onclick = () => { zoom = Math.max(.7, Math.min(6, zoom * +b.dataset.z)); draw(); })); el.querySelector('[data-a="me"]').onclick = () => { cx = H.P.x; cy = H.P.y; draw(); };
    el.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { filt[b.dataset.f] = filt[b.dataset.f] ? 0 : 1; b.classList.toggle('on', !!filt[b.dataset.f]); if (sel && !filt[(KIND[sel.k] || KIND.poi)[2]]) { sel = null; card(); } draw(); }));
    // drag to pan, pinch or wheel to zoom, a tap picks the nearest mark
    const pts = new Map(); let moved = 0, pinch0 = 0, z0 = 1;
    cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = zoom; } };
    cv.onpointermove = (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; zoom = Math.max(.7, Math.min(6, z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(1, pinch0))); moved = 9; draw(); return; }
      moved += Math.abs(dx) + Math.abs(dy); const dpr = cv.width / cv.getBoundingClientRect().width, [x0, y0] = unproj(0, 0), [x1, y1] = unproj(dx * dpr, dy * dpr); cx -= x1 - x0; cy -= y1 - y0; cx = Math.max(0, Math.min(N, cx)); cy = Math.max(0, Math.min(N, cy)); draw(); };
    cv.onpointerup = (e) => { pts.delete(e.pointerId); if (moved < 6 && !pts.size) pick(e.clientX, e.clientY); };
    cv.onpointercancel = (e) => pts.delete(e.pointerId);
    cv.onwheel = (e) => { e.preventDefault(); zoom = Math.max(.7, Math.min(6, zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); draw(); };
    addEventListener('keydown', onKey, true); addEventListener('resize', draw); clearInterval(tm); tm = setInterval(draw, 500); H.opened && H.opened(true); }
  function onKey(e) { if (e.key === 'Escape' || (e.key || '').toLowerCase() === 'm') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }
  function close() { if (!el) return; clearInterval(tm); removeEventListener('keydown', onKey, true); removeEventListener('resize', draw); const e0 = el; el = null; sel = null; e0.classList.remove('in'); setTimeout(() => e0.remove(), 220); H.opened && H.opened(false); }
  return { open, close, get on() { return !!el; }, reset: () => { base = null; fog = null; } };
}
