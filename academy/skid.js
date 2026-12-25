// Mechanics item 77 (mech-k, 2026-12-25): the crash diagram and the skid marks. At a crash scene where you found the
// skid marks, before you piece it together, you measure them: run the tape from where the marks start to where they stop,
// mark the point of impact and both cars' final rest, and say what the road surface was. The traffic kit's chart turns it
// into a minimum speed, √(30 × feet × drag), and that settles whether speed was part of it.
// Loop: choose how to handle it -> the debrief and the case file. Reads the scene's evidence (epicdata.js: the skid
// marks, standing water) and the Vehicle Operations fact on wet pavement; feeds the debrief (a Crash diagram row), the
// case file (the diagram as evidence) and RP. Loaded only when a crash scene with skid marks opens; drawn once per step.
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const W = 600, HT = 260; // canvas size; each sheet sets its own pixels per foot so the marks fill the road
export const speedOf = (ft, f) => Math.round(Math.sqrt(30 * ft * f));

// what this scene's marks are: length, where they run, the cars, the surface
export function plan(sc) { const sk = sc.items.find((x) => x[2] && /skid/i.test(x[1]) && !/^No skid/i.test(x[1])); if (!sk) return null;
  const long = /long/i.test(sk[1]), wet = sc.items.some((x) => x[2] && /water|wet|rain|slick/i.test(x[1])), r = Math.random();
  const ft = long ? 72 + Math.round(r * 30) : 24 + Math.round(r * 14), pxf = Math.max(2.6, Math.min(8, 270 / ft)), y = 122, x0 = 60, x1 = x0 + ft * pxf;
  return { ft, pxf, wet, f: wet ? .5 : .7, limit: 30, y, x0, x1, rest: [[x1 + 54, y - 8], [x1 + 104, y + 40]], title: sc.title, east: /east/i.test(sk[1]) }; }

let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.skG{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#020617cc;opacity:0;transition:opacity .2s}.skG.in{opacity:1}' +
  '.skP{width:min(640px,96vw);max-height:96vh;overflow:auto;background:#0f172a;border:1px solid #334155;border-radius:14px;padding:12px 14px;color:#e5e7eb;font:15px "Meridian Text",system-ui,sans-serif}' +
  '.skP small.k{color:#f5b800;letter-spacing:.06em;font-size:.72rem}.skP h3{margin:2px 0 4px;font:700 1.15rem Meridian,system-ui}.skP canvas{width:100%;border-radius:10px;touch-action:none;display:block;background:#1f2937}' +
  '.skSay{margin:6px 0;min-height:1.3em;font-size:.9rem}.skSay b{color:#fde68a}.skOpts{display:flex;gap:8px;flex-wrap:wrap}.skOpts button,.skGo{font:inherit;font-size:.88rem;padding:8px 14px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#f8fafc;min-height:40px}' +
  '.skGo{border-color:#f5b800}.skStamp{margin:8px 0;padding:8px 10px;border:2px solid #f5b800;border-radius:10px;font:700 1rem "Meridian Text",monospace;color:#fde68a;transform:rotate(-1.5deg);animation:skIn .35s ease-out}@keyframes skIn{from{transform:scale(1.4) rotate(-6deg);opacity:0}}' +
  '@media (prefers-reduced-motion:reduce){.skStamp{animation:none}}';
  document.head.appendChild(s); }

// the street from above: painted once per sheet, the marks you make go on top
function paint(g, P, st) { const PXF = P.pxf; g.fillStyle = '#334155'; g.fillRect(0, 0, W, 40); g.fillStyle = '#475569'; for (let x = 6; x < W; x += 74) g.fillRect(x, 6, 62, 30); g.fillStyle = '#9ca3af'; g.fillRect(0, 40, W, 18); g.fillStyle = '#3f6212'; g.fillRect(0, 212, W, HT - 212); g.fillStyle = '#9ca3af'; g.fillRect(0, 206, W, 6);
  g.fillStyle = '#374151'; g.fillRect(0, 58, W, 148); g.fillStyle = '#facc15'; for (let x = 0; x < W; x += 34) g.fillRect(x, 131, 18, 3);
  g.fillStyle = '#cbd5e1'; g.font = '700 10px "Meridian Text",monospace'; for (let f = 0, k = 0; f * PXF < W - 40; f += 10, k++) { g.fillRect(20 + f * PXF, 200, 1, k % 5 ? 4 : 7); } g.fillText('10 ft', 22 + 10 * PXF, 196);
  if (P.wet) { g.fillStyle = 'rgba(147,197,253,.22)'; g.beginPath(); g.ellipse(P.x0 + 60, P.y + 30, 70, 16, 0, 0, 7); g.fill(); }
  g.fillStyle = '#111827'; for (let k = 0; k < 2; k++) { const yy = P.y - 8 + k * 16; g.globalAlpha = .85; g.fillRect(P.x0, yy, P.x1 - P.x0, 4); g.globalAlpha = .4; g.fillRect(P.x0 - 10, yy + 1, 10, 2); } g.globalAlpha = 1; // the marks fade in where the tires lock
  g.fillStyle = '#e5e7eb'; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 4 + (i * 7) % 13; g.fillRect(P.x1 + Math.cos(a) * r, P.y + Math.sin(a) * r, 2, 2); } // glass where they met
  const car = (x, y, col, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#0008'; g.fillRect(-21, -9, 44, 22); g.fillStyle = col; g.fillRect(-22, -11, 44, 22); g.fillStyle = '#cbd5e1'; g.fillRect(6, -8, 9, 16); g.strokeStyle = '#020617'; g.lineWidth = 1.5; g.strokeRect(-22, -11, 44, 22); g.restore(); };
  car(P.rest[0][0], P.rest[0][1], '#2563eb', .18); car(P.rest[1][0], P.rest[1][1], '#dc2626', .9);
  g.fillStyle = '#e5e7eb'; g.font = '700 11px "Meridian Text",monospace'; g.fillText('N ↑', W - 40, 20); g.fillText('A', P.rest[0][0] - 4, P.rest[0][1] - 16); g.fillText('B', P.rest[1][0] - 4, P.rest[1][1] - 18);
  if (st.tape) { const [a, b] = st.tape; g.strokeStyle = '#f5b800'; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(a, P.y); g.lineTo(b, P.y); g.stroke(); g.setLineDash([]); g.fillStyle = '#f5b800'; g.fillRect(a - 1, P.y - 12, 2, 24); g.fillRect(b - 1, P.y - 12, 2, 24);
    g.fillStyle = '#0f172a'; g.fillRect((a + b) / 2 - 26, P.y - 34, 52, 18); g.fillStyle = '#fde68a'; g.fillText(Math.round(Math.abs(b - a) / P.pxf) + ' ft', (a + b) / 2 - 18, P.y - 21); }
  const ring = (x, y, t) => { g.strokeStyle = '#f5b800'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke(); g.fillStyle = '#f5b800'; g.fillText(t, x + 16, y - 10); };
  if (st.poi) ring(st.poi[0], st.poi[1], 'POI'); (st.rest || []).forEach((r, i) => ring(r[0], r[1], 'Rest ' + 'AB'[i])); }

// open the sheet; done(row) with the debrief row, or null if walked away
export function open(H, sc, c, done) { css(); const P = plan(sc); if (!P) return done(null); const st = { step: 0, miss: 0, rest: [] }, esc = H.esc || ((x) => String(x));
  const el = document.createElement('div'); el.className = 'skG'; el.innerHTML = '<div class="skP" role="dialog" aria-label="Crash diagram"><small class="k">CRASH DIAGRAM · ' + esc(String(c.where || 'the scene').toUpperCase()) + '</small><h3>Measure it before it\'s moved</h3><canvas width="' + W + '" height="' + HT + '"></canvas><p class="skSay"></p><div class="skOpts"></div></div>';
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); const cv = el.querySelector('canvas'), g = cv.getContext('2d'), say = el.querySelector('.skSay'), opts = el.querySelector('.skOpts');
  const redraw = () => paint(g, P, st), at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * HT / r.height]; };
  const ok = (big) => { if (H.beep) { H.beep(660, .07, 'triangle', .03); if (big) setTimeout(() => H.beep(990, .12, 'triangle', .04), 90); } try { pc().PREM && pc().PREM.buzz && pc().PREM.buzz('ok'); } catch (e) {} };
  const no = () => { if (H.beep) H.beep(220, .1, 'sine', .03); };
  const STEPS = ['<b>Run the tape</b> from where the marks start to where they stop. Press at the start and drag.', '<b>Mark the point of impact.</b> Tap where they met.', '<b>Mark the final rest</b> of car A, then car B.', '<b>The road surface.</b> What was the pavement like?'];
  const next = () => { st.step++; redraw(); say.innerHTML = STEPS[st.step] || ''; if (st.step === 3) surface(); };
  say.innerHTML = STEPS[0] + ' <span style="color:#a5b0c7">Leave it and the scene gets cleared without one.</span>'; opts.innerHTML = '<button type="button" class="skLeave">Skip the diagram</button>'; opts.querySelector('.skLeave').onclick = () => close(null);
  let drag = null;
  cv.onpointerdown = (e) => { const [x, y] = at(e); if (st.step === 0) { drag = x; st.tape = [x, x]; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); redraw(); }
    else if (st.step === 1) { st.poi = [x, y]; const d = Math.hypot(x - P.x1, y - P.y); redraw(); if (d < 30) { st.poiOk = 1; ok(); say.innerHTML = 'Right where the marks end and the glass starts.'; setTimeout(next, 700); } else { no(); st.poiTry = (st.poiTry | 0) + 1; say.innerHTML = st.poiTry >= 2 ? 'It\'s where the marks stop and the glass is. Marked there.' : 'Look for where the marks stop and the glass is.'; if (st.poiTry >= 2) { st.poi = [P.x1, P.y]; setTimeout(next, 900); } } }
    else if (st.step === 2) { const k = st.rest.length, d = Math.hypot(x - P.rest[k][0], y - P.rest[k][1]); if (d < 30) { st.rest.push(P.rest[k].slice()); ok(); redraw(); if (st.rest.length === 2) setTimeout(next, 500); } else { no(); say.innerHTML = 'Mark where car ' + 'AB'[k] + ' came to rest: on the car itself.'; } } };
  cv.onpointermove = (e) => { if (drag == null || st.step !== 0) return; st.tape[1] = at(e)[0]; redraw(); };
  cv.onpointerup = () => { if (drag == null || st.step !== 0) return; drag = null; const PXF = P.pxf, [a, b] = st.tape, lo = Math.min(a, b), hi = Math.max(a, b), ft = Math.round((hi - lo) / PXF);
    if (ft < 4) return; const good = Math.abs(lo - P.x0) <= 4 * PXF && Math.abs(hi - P.x1) <= 4 * PXF; st.ft = ft;
    if (good) { st.tapeOk = 1; ok(true); say.innerHTML = '<b>' + ft + ' feet</b> of skid. Written down.'; setTimeout(next, 800); }
    else if (++st.miss < 2) { no(); say.innerHTML = lo > P.x0 + 4 * PXF ? 'The marks start further back, where the tires first lock and the streak is faint.' : hi < P.x1 - 4 * PXF ? 'They run further, all the way to the glass.' : 'That runs past the marks. From the first faint streak to where they stop.'; }
    else { no(); say.innerHTML = 'You write down <b>' + ft + ' feet</b>. The real number was ' + P.ft + '. It\'ll show in the estimate.'; setTimeout(next, 1200); } };
  function surface() { const o = [['dry', 'Dry asphalt'], ['wet', 'Wet asphalt']].sort(() => Math.random() - .5);
    opts.innerHTML = o.map(([k, t]) => '<button type="button" data-s="' + k + '">' + t + '</button>').join('');
    opts.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { const wet = b.dataset.s === 'wet'; st.surfOk = wet === P.wet; if (st.surfOk) ok(); else no(); finish(wet ? .5 : .7); }; }); }
  function finish(f) { const v = speedOf(st.ft, f), truth = speedOf(P.ft, P.f), fast = v > P.limit + 4, n = (st.tapeOk ? 1 : 0) + (st.poiOk ? 1 : 0) + (st.surfOk ? 1 : 0);
    const verdict = fast ? 'At least ' + v + ' in a ' + P.limit + '. Speed was part of this.' : 'About ' + v + ' in a ' + P.limit + '. Speed wasn\'t it; something else was.';
    const right = (truth > P.limit + 4) === fast; redraw(); opts.innerHTML = '';
    say.innerHTML = (st.surfOk ? '' : 'The road was ' + (P.wet ? 'wet: standing water by the marks. A wet road stops a car in more feet, so the same marks mean less speed. ' : 'dry. ') ) + 'The traffic kit\'s chart: √(30 × ' + st.ft + ' ft × ' + f + ').';
    const stamp = document.createElement('div'); stamp.className = 'skStamp'; stamp.textContent = '≈ ' + v + ' MPH MINIMUM · ' + verdict; say.after(stamp);
    const pay = 6 + n * 4 + (right ? 6 : 0); if (H.award) H.award(pay, right ? 'a crash diagram that settles it' : 'a crash diagram'); if (H.stat) H.stat('skidDiagram');
    try { const C = pc().CASE || (H.CASE); if (C && C.evid) C.evid('Diagram', 'Crash diagram at ' + (c.where || 'the scene') + ': ' + st.ft + ' ft of skid, ' + (f === .5 ? 'wet' : 'dry') + ' road, about ' + v + ' mph minimum. ' + verdict, 'Your tape', c.where); } catch (e) {}
    st.row = ['📏', 'Crash diagram', Math.min(10, n * 3 + (right ? 1 : 0)), 10, right ? verdict : 'The estimate is off: ' + (st.tapeOk ? 'the surface' : 'the tape') + ' changed it'];
    if (H.beep) { H.beep(523, .08, 'triangle', .04); setTimeout(() => H.beep(784, .14, 'triangle', .04), 100); }
    const go = document.createElement('button'); go.type = 'button'; go.className = 'skGo'; go.textContent = 'Piece it together'; opts.appendChild(go); go.onclick = () => close(st.row); setTimeout(() => go.focus(), 50); }
  function close(row) { el.classList.remove('in'); setTimeout(() => el.remove(), 200); done(row); }
  redraw(); LAST.P = P; LAST.st = st; return { el, P, st };
}
export const LAST = {}; // the open sheet, for tests
