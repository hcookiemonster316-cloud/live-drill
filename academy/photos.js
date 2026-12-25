// Evidence photos (interaction rec 15, Marvel's Spider-Man's photo spots, Pokémon Snap's grading). At the point of entry
// you shoot the scene the way crime scene photos are taken: a wide shot that shows where it is (the address in frame),
// a mid shot that shows the door and how the mark relates to it, then a close-up of the mark with a scale beside it so
// the size can be measured later. Pan the camera by dragging (or the arrow keys), pick a lens, press the shutter. Each
// shot is graded on its framing, with a reason, and lands as a print in the strip. Two retakes; Escape walks away.
// Loop: choose how to handle it -> the city remembers. Reads the investigation (where they got in, what they used);
// feeds the case file (the prints ride with the evidence bag) and the debrief. Cheap: the scene is painted once into an
// offscreen canvas; the view is redrawn only when the camera moves, not every frame.
const VW = 720, VH = 300, WW = 2160, WH = 900;
const LENS = [['wide', 'Wide', .42], ['mid', 'Mid', .62], ['close', 'Close', 3]];
const SLOT = [['wide', 'Wide: where it is. Get the address and the door in one frame.'], ['mid', 'Mid: the door, whole, and where the mark sits on it.'], ['close', 'Close: the mark, filling the frame, with a scale beside it.']];
export function installPhotos(H) {
  function open(o, done) { o = o || {};
    const el = document.createElement('div'); el.className = 'photoG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Evidence photos');
    el.innerHTML = '<div class="phBox"><small>EVIDENCE PHOTOS · ' + H.esc((o.where || 'POINT OF ENTRY').toUpperCase()) + '</small><b>Photograph the point of entry</b><p class="phSlot"></p>' +
      '<div class="phCam"><canvas class="phCv" width="' + VW + '" height="' + VH + '"></canvas><i class="phFlash"></i></div>' +
      '<div class="phCtl"><div class="phLens">' + LENS.map(([k, t], i) => '<button type="button" data-l="' + i + '">' + t + '</button>').join('') + '</div><button type="button" class="phScale">Place scale</button><button type="button" class="phShut" aria-label="Shutter">Shutter</button></div>' +
      '<div class="phStrip"></div><p class="phOut"></p></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    const cv = el.querySelector('.phCv'), g = cv.getContext('2d'), out = el.querySelector('.phOut'), strip = el.querySelector('.phStrip'), slotEl = el.querySelector('.phSlot'), fl = el.querySelector('.phFlash');
    // the scene, painted once: a storefront wall, the door, the address plaque, the mark by the lock
    const sc = document.createElement('canvas'); sc.width = WW; sc.height = WH; const s = sc.getContext('2d');
    const door = { x: 1240, y: 300, w: 220, h: 440 }, mark = { x: door.x + door.w - 18, y: door.y + 240 }, plate = { x: 560, y: 330, w: 170, h: 70 };
    s.fillStyle = '#1b2230'; s.fillRect(0, 0, WW, WH); s.fillStyle = '#5a5248'; s.fillRect(0, 140, WW, 640); for (let y = 150; y < 780; y += 28) for (let x = (y / 28 & 1) * 30; x < WW; x += 60) { s.fillStyle = (x * 7 + y) % 5 ? '#625a4f' : '#574f45'; s.fillRect(x, y, 56, 24); } /* brick */
    s.fillStyle = '#2b2f36'; s.fillRect(0, 780, WW, 120); s.fillStyle = '#3a3f47'; s.fillRect(0, 780, WW, 10); /* sidewalk */
    s.fillStyle = '#1f2a37'; s.fillRect(160, 260, 300, 240); s.fillRect(1640, 260, 340, 240); s.strokeStyle = '#8b8f98'; s.lineWidth = 8; s.strokeRect(160, 260, 300, 240); s.strokeRect(1640, 260, 340, 240); /* windows */
    s.fillStyle = '#4a3a2c'; s.fillRect(door.x, door.y, door.w, door.h); s.strokeStyle = '#9ca3af'; s.lineWidth = 10; s.strokeRect(door.x, door.y, door.w, door.h); s.fillStyle = '#c0c4cc'; s.beginPath(); s.arc(mark.x - 22, mark.y + 6, 9, 0, 6.283); s.fill(); /* door and knob */
    s.strokeStyle = '#d6d3cc'; s.lineWidth = 2.2; for (let i = 0; i < 5; i++) { s.beginPath(); s.moveTo(mark.x - 4 + i * 2, mark.y - 26 + i * 9); s.lineTo(mark.x + 10 + i * 2, mark.y - 20 + i * 9); s.stroke(); } s.fillStyle = '#2a1f16'; s.fillRect(mark.x - 2, mark.y - 30, 6, 52); /* the pry marks, a gap at the frame */
    s.fillStyle = '#e5e7eb'; s.fillRect(plate.x, plate.y, plate.w, plate.h); s.fillStyle = '#111827'; s.font = '800 52px "Meridian",sans-serif'; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(o.num || '1418', plate.x + plate.w / 2, plate.y + plate.h / 2 + 3); /* the address */
    s.fillStyle = '#c9a227'; s.font = '800 44px "Meridian",sans-serif'; s.fillText((o.sign || 'CORNER MARKET').toUpperCase(), WW / 2, 210);
    let L = 0, cx = WW / 2, cy = WH / 2, scale = null, placing = false, shot = 0, retakes = 2, live = true, dirty = true, raf = 0; const prints = [];
    const z = () => LENS[L][2], view = () => { const w = VW / z(), h = VH / z(); return { x: cx - w / 2, y: cy - h / 2, w, h }; };
    const clamp = () => { const v = view(); cx = Math.max(v.w / 2, Math.min(WW - v.w / 2, cx)); cy = Math.max(v.h / 2, Math.min(WH - v.h / 2, cy)); if (v.w >= WW) cx = WW / 2; if (v.h >= WH) cy = WH / 2; };
    function draw() { if (!live) return; raf = requestAnimationFrame(draw); if (!dirty) return; dirty = false; clamp(); const v = view(); g.imageSmoothingEnabled = z() < 2; g.drawImage(sc, v.x, v.y, v.w, v.h, 0, 0, VW, VH);
      if (scale) { const k = z(), x = (scale.x - v.x) * k, y = (scale.y - v.y) * k, u = 9 * k; for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#111827' : '#facc15'; g.fillRect(x + i * u, y, u, 2.2 * k); g.fillRect(x, y - (i + 1) * u, 2.2 * k, u); } } /* an L-shaped ABFO-style scale */
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.strokeRect(VW / 3, 0, VW / 3, VH); g.strokeRect(0, VH / 3, VW, VH / 3); /* the viewfinder grid */
      g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '700 12px "Meridian Text",sans-serif'; g.textAlign = 'left'; g.fillText(LENS[L][1].toUpperCase() + (placing ? ' · TAP TO SET THE SCALE' : ''), 10, 18); }
    raf = requestAnimationFrame(draw);
    const setL = (i) => { L = i; el.querySelectorAll('[data-l]').forEach((b, k) => b.classList.toggle('on', k === i)); dirty = true; H.beep(520 + i * 160, .03, 'square', .015); };
    const setSlot = () => { slotEl.textContent = shot < 3 ? 'Shot ' + (shot + 1) + ' of 3 · ' + SLOT[shot][1] : 'Three shots. Done.'; };
    setL(0); setSlot();
    el.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => setL(+b.dataset.l); });
    el.querySelector('.phScale').onclick = () => { placing = !placing; el.querySelector('.phScale').classList.toggle('on', placing); dirty = true; };
    // drag to pan; a tap while placing sets the scale where you tapped
    let drag = null; const wpt = (e) => { const r = cv.getBoundingClientRect(), v = view(); return [v.x + (e.clientX - r.left) * VW / r.width / z(), v.y + (e.clientY - r.top) * VH / r.height / z()]; };
    cv.onpointerdown = (e) => { if (placing) { const [x, y] = wpt(e); scale = { x, y }; placing = false; el.querySelector('.phScale').classList.remove('on'); H.beep(660, .04, 'triangle', .02); H.buzz('tap'); dirty = true; return; } drag = { x: e.clientX, y: e.clientY, cx, cy }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} };
    cv.onpointermove = (e) => { if (!drag) return; const r = cv.getBoundingClientRect(), k = VW / r.width / z(); cx = drag.cx - (e.clientX - drag.x) * k; cy = drag.cy - (e.clientY - drag.y) * k; dirty = true; };
    cv.onpointerup = cv.onpointercancel = () => { drag = null; };
    // what each shot needs
    const inside = (b, v) => b.x >= v.x && b.y >= v.y && b.x + b.w <= v.x + v.w && b.y + b.h <= v.y + v.h;
    function grade(k) { const v = view(), lens = LENS[L][0];
      if (k === 0) { if (lens !== 'wide') return [false, 'That\'s too tight for the first shot. Start wide, so anyone can tell where this is.']; if (!inside(plate, v)) return [false, 'The address isn\'t in the frame. The wide shot has to say where this is.']; if (!inside(door, v)) return [false, 'Get the whole door in, with the address. That\'s the shot that places it.']; return [true, 'Good wide. Address and door, one frame.']; }
      if (k === 1) { if (lens !== 'mid') return [false, lens === 'wide' ? 'Still too wide. The mid shot is the door and the mark, closer.' : 'Too tight for the mid shot. Show the whole door, so the mark has a place.']; if (!inside(door, v)) return [false, 'Part of the door is cut off. The mid shot shows the whole door.']; return [true, 'Good mid. The door, whole, the mark by the lock.']; }
      if (lens !== 'close') return [false, 'The close-up needs the close lens. The mark should fill the frame.']; const mx = (mark.x - v.x) / v.w, my = (mark.y - v.y) / v.h; if (mx < .2 || mx > .8 || my < .15 || my > .85) return [false, 'The mark is at the edge of the frame. Center it.'];
      if (!scale) return [false, 'No scale in the shot. Without one, nobody can measure the marks later.']; const sx = (scale.x - v.x) / v.w, sy = (scale.y - v.y) / v.h, near = Math.hypot(scale.x - mark.x, scale.y - mark.y) < 110; if (sx < 0 || sx > 1 || sy < 0 || sy > 1) return [false, 'The scale is out of the frame. Put it right beside the mark.']; if (!near) return [false, 'The scale is too far from the mark to measure against. Set it right beside it.']; return [true, 'Good close-up. Mark centered, scale beside it.']; }
    function shoot() { if (shot >= 3 || placing) return; const [ok, why] = grade(shot); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); H.beep(1800, .02, 'square', .03); H.beep(260, .05, 'sine', .04, .03); H.buzz(ok ? 'ok' : 'tap');
      const p = document.createElement('canvas'); p.width = 144; p.height = 60; p.getContext('2d').drawImage(cv, 0, 0, 144, 60); const fig = document.createElement('figure'); fig.className = ok ? 'ok' : 'no'; fig.appendChild(p); const cap = document.createElement('figcaption'); cap.textContent = SLOT[shot][0].toUpperCase() + (ok ? '' : ' · retake?'); fig.appendChild(cap);
      out.textContent = why; out.className = 'phOut ' + (ok ? 'ok' : 'no');
      if (ok || retakes <= 0) { prints.push(ok); strip.appendChild(fig); shot++; setSlot(); if (shot === 3) finishUp(); } else { retakes--; strip.appendChild(fig); setTimeout(() => fig.remove(), 1600); out.textContent = why + ' ' + (retakes ? 'One more retake.' : 'Last retake.'); } }
    el.querySelector('.phShut').onclick = shoot;
    const key = (e) => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); const st = 60 / z(); cx += k[0] * st; cy += k[1] * st; dirty = true; } else if (/^[123]$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); setL(+e.key - 1); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); shoot(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(null); } };
    addEventListener('keydown', key, true);
    function finishUp() { const n = prints.filter(Boolean).length; el.querySelector('.phCtl').hidden = true; out.textContent = n === 3 ? 'Three clean prints: where, what, how big. They go in the bag with the evidence.' : n + ' of 3 usable. ' + (prints[2] ? '' : 'Without a measurable close-up the marks can\'t be compared to a tool later.'); out.className = 'phOut ' + (n === 3 ? 'ok' : n ? 'meh' : 'no');
      const back = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'phDone'; b.textContent = 'Back to the scene'; el.querySelector('.phBox').appendChild(b); b.onclick = () => close(n); b.focus(); };
      R.seal = ''; if (!n) return back(); /* polish9: the prints go in the bag and the bag gets its seal, like the found gun's: one tap, a zip, the time and your call sign */
      const sb = document.createElement('button'); sb.type = 'button'; sb.className = 'phSeal'; sb.textContent = 'Tap the strip to seal the prints in the bag ▸'; sb.style.cssText = 'display:block;width:100%;margin:8px 0;padding:12px;min-height:44px;border:2px dashed #f5b800;border-radius:8px;background:repeating-linear-gradient(90deg,#3b2f12 0 6px,#2a2210 6px 12px);color:#fde68a;font:700 14px Meridian,sans-serif;letter-spacing:.06em;cursor:pointer';
      el.querySelector('.phBox').appendChild(sb); sb.focus(); sb.onclick = () => { if (sb.disabled) return; sb.disabled = true; const pc = typeof window !== 'undefined' && window.__pc, h = pc && pc.hourNow ? pc.hourNow() : 12, hh = String(Math.floor(h)).padStart(2, '0') + String(Math.floor((h % 1) * 60)).padStart(2, '0');
        R.seal = hh + ' · ' + ((pc && pc.S && pc.S.cs) || 'your unit'); if (H.beep) { for (let i = 0; i < 7; i++) H.beep(1800 + i * 90, .018, 'square', .012, i * .028); H.beep(140, .08, 'square', .04, .22); } if (H.buzz) H.buzz('tap');
        sb.textContent = 'SEALED ' + R.seal; sb.style.background = '#f5b800'; sb.style.color = '#1d2333'; sb.style.borderStyle = 'solid'; sb.style.letterSpacing = '.16em'; setTimeout(back, 500); }; }
    function close(r) { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 250); done(r); }
    return { el, view, set: (o2) => { if (o2.L != null) setL(o2.L); if (o2.cx != null) cx = o2.cx; if (o2.cy != null) cy = o2.cy; if (o2.scale) scale = o2.scale; dirty = true; }, shoot, door, mark, plate };
  }
  const R = { open, seal: '' }; return R;
}
