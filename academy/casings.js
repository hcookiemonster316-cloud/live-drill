// Mechanics item 87 (mech-k, 2026-12-25): casings and scene markers. After a shots-fired call is safe, the scene gets
// marked before anything is photographed or picked up. Sweep your flashlight over the ground: brass catches the light.
// Tap each casing and item to stand a numbered marker by it; a bottle cap glints too, and it isn't evidence. Then take
// the overall photo. Every casing marked makes a complete set: the photo counts as evidence, the debrief says so and the
// case file keeps how many and where.
// Loop: take a call -> choose how to handle it -> the city remembers (the case file). Reads the call (shots fired,
// shots heard) and the hour (the light); feeds the debrief (a Scene markers row), the case file and RP. Loaded only
// after a shots call; the ground is painted once, only the light and the markers are drawn per move.
const W = 560, HT = 300;
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
// what's on the ground: brass, one item, and things that glint and aren't evidence
export function ground(seed) { let s = seed || Math.random(); const r = () => (s = (s * 9301 + 49297) % 233280 / 233280);
  const out = [], n = 4 + Math.floor(r() * 3), cx = 150 + r() * 260, cy = 120 + r() * 70;
  for (let i = 0; i < n; i++) out.push({ k: 'brass', x: cx + (r() - .4) * 160, y: cy + (r() - .5) * 110, a: r() * 6 });
  out.push({ k: 'item', x: 60 + r() * 440, y: 60 + r() * 190, a: 0, what: ['a dropped phone', 'a ball cap', 'a car key'][Math.floor(r() * 3)] });
  out.push({ k: 'cap', x: 40 + r() * 480, y: 40 + r() * 220, a: 0 }); out.push({ k: 'foil', x: 40 + r() * 480, y: 40 + r() * 220, a: 0 });
  return out.map((o) => Object.assign(o, { x: Math.max(24, Math.min(W - 24, o.x)), y: Math.max(24, Math.min(HT - 24, o.y)) })); }

let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.csG{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#020617cc;opacity:0;transition:opacity .2s}.csG.in{opacity:1}' +
  '.csP{width:min(600px,96vw);max-height:96vh;overflow:auto;background:#0f172a;border:1px solid #334155;border-radius:14px;padding:12px 14px;color:#e5e7eb;font:15px "Meridian Text",system-ui,sans-serif}' +
  '.csP small.k{color:#f5b800;letter-spacing:.06em;font-size:.72rem}.csP h3{margin:2px 0 6px;font:700 1.12rem Meridian,system-ui}.csP canvas{width:100%;display:block;border-radius:10px;touch-action:none;cursor:crosshair}' +
  '.csSay{margin:6px 0;font-size:.88rem;min-height:1.2em}.csSay b{color:#fde68a}.csAct{display:flex;gap:8px;flex-wrap:wrap}.csAct button{font:inherit;font-size:.86rem;padding:8px 14px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#f8fafc;min-height:40px}.csAct .go{border-color:#f5b800}';
  document.head.appendChild(s); }

export function open(H, c, done) { css(); const night = (pc().S || H.S || {}).shift === 'night' || /fog|night|dark/i.test(c.title || ''), G = ground(), marks = [], esc = H.esc || ((x) => String(x));
  const el = document.createElement('div'); el.className = 'csG'; el.innerHTML = '<div class="csP" role="dialog" aria-label="Mark the scene"><small class="k">SHOTS FIRED · ' + esc(String(c.where || 'the scene').toUpperCase()) + '</small><h3>Mark it before you photograph it</h3><canvas width="' + W + '" height="' + HT + '"></canvas><p class="csSay"></p><div class="csAct"><button type="button" class="go" data-ph>Take the overall photo</button><button type="button" data-skip>Leave it to the evidence tech</button></div></div>';
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); LAST.G = G; LAST.marks = marks;
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), say = el.querySelector('.csSay');
  // the lot, painted once: asphalt, stall lines, a curb and an oil stain; the light goes over it
  const bg = document.createElement('canvas'); bg.width = W; bg.height = HT; { const b = bg.getContext('2d'); b.fillStyle = '#3a3f47'; b.fillRect(0, 0, W, HT); for (let i = 0; i < 900; i++) { b.fillStyle = i % 2 ? '#434852' : '#32363d'; b.fillRect((i * 97) % W, (i * 57) % HT, 2, 2); }
    b.fillStyle = '#d6d3d1'; for (let x = 30; x < W; x += 90) b.fillRect(x, 0, 3, 70); b.fillStyle = '#9ca3af'; b.fillRect(0, HT - 18, W, 18); b.fillStyle = '#2a2d33'; b.beginPath(); b.ellipse(W * .7, HT * .35, 34, 14, .2, 0, 7); b.fill(); }
  let lx = W / 2, ly = HT / 2; const R = night ? 70 : 120;
  const drawObj = (o, lit) => { g.save(); g.translate(o.x, o.y); g.rotate(o.a);
    if (o.k === 'brass') { g.fillStyle = lit ? '#fbbf24' : '#8a6a1e'; g.fillRect(-4, -1.6, 8, 3.2); g.fillStyle = lit ? '#fde68a' : '#a07c2a'; g.fillRect(3, -1.6, 1.5, 3.2); if (lit) { g.fillStyle = '#fff8'; g.fillRect(-2, -1.4, 3, 1); } }
    else if (o.k === 'cap') { g.fillStyle = lit ? '#e5e7eb' : '#6b7280'; g.beginPath(); g.arc(0, 0, 3.6, 0, 7); g.fill(); g.strokeStyle = '#9ca3af'; g.stroke(); }
    else if (o.k === 'foil') { g.fillStyle = lit ? '#cbd5e1' : '#555b66'; g.fillRect(-4, -3, 7, 5); }
    else { g.fillStyle = lit ? '#1f2937' : '#22262c'; g.fillRect(-7, -4, 14, 8); g.strokeStyle = lit ? '#94a3b8' : '#3a3f47'; g.strokeRect(-7, -4, 14, 8); }
    g.restore(); };
  const tent = (m, i) => { g.fillStyle = '#facc15'; g.beginPath(); g.moveTo(m.x + 10, m.y - 22); g.lineTo(m.x + 22, m.y - 2); g.lineTo(m.x - 2, m.y - 2); g.closePath(); g.fill(); g.strokeStyle = '#1f2937'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#111827'; g.font = '700 11px "Meridian Text",monospace'; g.textAlign = 'center'; g.fillText(String(i + 1), m.x + 10, m.y - 6); g.textAlign = 'left'; };
  function draw() { g.drawImage(bg, 0, 0); g.fillStyle = night ? 'rgba(2,6,23,.82)' : 'rgba(2,6,23,.25)'; g.fillRect(0, 0, W, HT);
    if (night) { g.save(); g.globalCompositeOperation = 'destination-out'; const gr = g.createRadialGradient(lx, ly, 8, lx, ly, R); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(lx, ly, R, 0, 7); g.fill(); g.restore(); }
    G.forEach((o) => { const lit = Math.hypot(o.x - lx, o.y - ly) < R * .8; if (night && !lit && !o.m) return; drawObj(o, lit || !night); });
    marks.forEach((m, i) => tent(m, i)); }
  const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * HT / r.height]; };
  let raf = 0; cv.onpointermove = (e) => { [lx, ly] = at(e); if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
  const nB = () => G.filter((o) => o.k === 'brass').length, mB = () => marks.filter((m) => m.o.k === 'brass').length;
  say.innerHTML = night ? 'Sweep your light low over the ground. <b>Brass catches it.</b> Tap each casing and item to stand a marker.' : 'Brass glints in daylight. <b>Tap each casing and item</b> to stand a numbered marker by it.';
  cv.onpointerdown = (e) => { const [x, y] = at(e); lx = x; ly = y; const o = G.filter((q) => !q.m && Math.hypot(q.x - x, q.y - y) < 18).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!o) { draw(); return; }
    if (o.k === 'cap' || o.k === 'foil') { o.m = 1; o.no = 1; if (H.beep) H.beep(240, .08, 'sine', .03); say.innerHTML = o.k === 'cap' ? 'A bottle cap, flattened and rusted at the edge. It\'s been here for weeks. No marker.' : 'A gum wrapper. Not tonight\'s. No marker.'; draw(); return; }
    o.m = 1; marks.push({ x: o.x, y: o.y, o }); if (H.beep) { H.beep(540 + marks.length * 60, .05, 'triangle', .03); } try { pc().PREM && pc().PREM.buzz && pc().PREM.buzz('tap'); } catch (er) {}
    say.innerHTML = 'Marker ' + marks.length + ': ' + (o.k === 'brass' ? 'a casing.' : esc(o.what) + '.') + ' <b>' + mB() + ' of ' + nB() + '</b> casings marked so far.'; draw(); };
  const fin = (photo) => { const all = mB() === nB(), item = marks.some((m) => m.o.k === 'item'), wrongTaps = G.filter((o) => o.no).length; el.classList.remove('in'); setTimeout(() => el.remove(), 200);
    if (!photo) return done(['📍', 'Scene markers', 2, 10, 'Left to the evidence tech, unmarked']);
    const sc = Math.min(10, Math.round(mB() / nB() * 7) + (item ? 2 : 0) + (all ? 1 : 0)); if (H.stat) H.stat(all ? 'markersFull' : 'markersPart');
    const pay = 4 + mB() * 2 + (all ? 8 : 0) + (item ? 2 : 0); if (H.award) H.award(pay, all ? 'a complete set of markers' : 'scene markers');
    try { const C = pc().CASE || H.CASE; if (C && C.evid) C.evid('Photo', 'Shots fired at ' + (c.where || 'the scene') + ': ' + mB() + ' casing' + (mB() === 1 ? '' : 's') + (item ? ' and ' + marks.find((m) => m.o.k === 'item').o.what : '') + ' marked 1 to ' + marks.length + ' and photographed in place', 'Your markers', c.where); } catch (er) {}
    if (H.beep) { H.beep(880, .05, 'square', .02); setTimeout(() => H.beep(1320, .08, 'triangle', .03), 60); } // the shutter
    done(['📍', 'Scene markers', sc, 10, all ? (item ? 'Every casing and the item, numbered before the photo' : 'Every casing numbered; the ' + G.find((o) => o.k === 'item').what + ' went unmarked') : mB() + ' of ' + nB() + ' casings marked before the photo' + (wrongTaps ? '' : '')]); };
  el.querySelector('[data-ph]').onclick = () => fin(true); el.querySelector('[data-skip]').onclick = () => fin(false);
  draw(); return { el, G };
}
export const LAST = {};
