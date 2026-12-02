let BEAM = null; // the flashlight beam's falloff (pass 65)
// The flashlight (interaction recs 16 and 61, Contraband Police, Alan Wake 2). A dark scene and a beam that follows your
// finger or mouse (or the arrow keys). Two uses:
//  - Night business checks: sweep the storefront's doors and windows; one of them isn't secure. Tap it.
//  - A vehicle search after a DUI arrest: sweep the cabin and note what's there; then decide what you can lawfully take.
//    The passenger compartment is fair game for evidence of the offense you arrested for; the locked case in the trunk
//    needs a warrant.
// Loop: take a call -> choose how to handle it. Reads the call; feeds the step's score (and so the debrief and court).
// Cheap: one small canvas, a scene painted once, the beam masked each frame only while it's open.
const W = 720, H = 300;
export function installFlashlight(H0) {
  function open(o, done) { const el = document.createElement('div'); el.className = 'flashG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', o.title || 'Flashlight');
    el.innerHTML = '<div class="flBox"><small>' + H0.esc(o.kicker || 'FLASHLIGHT') + '</small><b>' + H0.esc(o.title) + '</b><p>' + H0.esc(o.prompt) + '</p><canvas class="flCv" width="' + W + '" height="' + H + '"></canvas><div class="flAct"><span class="flOut"></span></div></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    const cv = el.querySelector('.flCv'), g = cv.getContext('2d'), out = el.querySelector('.flOut'), act = el.querySelector('.flAct');
    // the scene, painted once
    const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const s = sc.getContext('2d'); o.paint(s, W, H);
    let bx = W / 2, by = H / 2, live = true, raf = 0; const found = new Set();
    const lit = (it) => Math.hypot(it.x - bx, it.y - by) < 70;
    function frame() { if (!live) return; g.fillStyle = '#02040a'; g.fillRect(0, 0, W, H); g.save(); g.globalAlpha = .07; g.drawImage(sc, 0, 0); g.restore();
      g.save(); g.beginPath(); g.arc(bx, by, 92, 0, 6.283); g.clip(); g.drawImage(sc, 0, 0); if (!BEAM) { BEAM = document.createElement('canvas'); BEAM.width = BEAM.height = 184; const bg = BEAM.getContext('2d'), gr = bg.createRadialGradient(92, 92, 10, 92, 92, 92); gr.addColorStop(0, 'rgba(255,244,214,.12)'); gr.addColorStop(.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); bg.fillStyle = gr; bg.fillRect(0, 0, 184, 184); } g.drawImage(BEAM, bx - 92, by - 92); /* pass 65: the beam's falloff is painted once */ g.restore();
      o.items.forEach((it) => { if (found.has(it) || lit(it)) { g.strokeStyle = found.has(it) ? '#4ade80' : 'rgba(253,230,138,.85)'; g.lineWidth = 2; g.strokeRect(it.x - it.r, it.y - it.r * .7, it.r * 2, it.r * 1.4); if (found.has(it)) { g.fillStyle = '#bbf7d0'; g.font = '600 12px "Meridian Text",sans-serif'; g.textAlign = 'center'; g.fillText(it.label, it.x, it.y - it.r * .7 - 6); } } });
      raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    const pos = (e) => { const r = cv.getBoundingClientRect(); bx = (e.clientX - r.left) * W / r.width; by = (e.clientY - r.top) * H / r.height; };
    cv.onpointermove = pos;
    cv.onpointerdown = (e) => { pos(e); const it = o.items.find((q) => Math.hypot(q.x - bx, q.y - by) < q.r + 8); if (!it) { H0.beep(300, .04, 'sine', .015); return; } if (found.has(it)) return; found.add(it); H0.beep(it.target ? 990 : 740, .07, 'triangle', .04); H0.buzz(it.target ? 'ok' : 'tap'); if (o.onFind) o.onFind(it, found, finish, out); };
    const key = (e) => { const k = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); bx = Math.max(0, Math.min(W, bx + k[0])); by = Math.max(0, Math.min(H, by + k[1])); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); const r = cv.getBoundingClientRect(); cv.onpointerdown({ clientX: r.left + bx * r.width / W, clientY: r.top + by * r.height / H }); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(null); } };
    addEventListener('keydown', key, true);
    function finish(r, label) { if (!live) return; if (label) { const b = document.createElement('button'); b.type = 'button'; b.className = 'flDone'; b.textContent = label; act.appendChild(b); b.onclick = () => finish(r); return; } live = false; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 250); done(r); }
    return { el, found, finish, out, act };
  }
  // a storefront at night: six windows and two doors; one of them isn't secure
  function business(done) { const spots = [[110, 120], [230, 120], [350, 120], [470, 120], [590, 120], [170, 220], [410, 220], [530, 220]], bad = (Math.random() * spots.length) | 0;
    const items = spots.map(([x, y], k) => ({ x, y, r: 34, label: k === bad ? 'Not secure' : 'Secure', target: k === bad }));
    open({ kicker: 'BUSINESS CHECK · NIGHT', title: 'Check the doors and windows', prompt: 'Sweep the front with your light. One of them isn\'t secure: tap it. Tap the others to check them off.', items,
      paint: (s) => { s.fillStyle = '#3b3f48'; s.fillRect(0, 0, W, H); s.fillStyle = '#2b2f37'; s.fillRect(0, 262, W, 38); items.forEach((it, k) => { const door = it.y > 200; s.fillStyle = door ? '#5b4636' : '#1f2a37'; s.fillRect(it.x - 30, it.y - (door ? 40 : 26), 60, door ? 80 : 52); s.strokeStyle = '#8b8f98'; s.lineWidth = 3; s.strokeRect(it.x - 30, it.y - (door ? 40 : 26), 60, door ? 80 : 52); if (it.target) { s.fillStyle = '#0b0d12'; if (door) s.fillRect(it.x + 22, it.y - 38, 6, 76); else s.fillRect(it.x - 28, it.y - 24, 56, 10); s.fillStyle = '#a3a3a3'; s.fillRect(it.x + 18, it.y + 6, 6, 3); } }); s.fillStyle = '#c9a227'; s.font = '800 22px "Meridian",sans-serif'; s.textAlign = 'center'; s.fillText('KIM\'S HARDWARE', W / 2, 50); },
      onFind: (it, found, finish, out) => { if (it.target) { out.textContent = 'That one\'s open a crack. Pry marks on the frame. Call it in before you go in.'; out.className = 'flOut ok'; finish({ ok: true, checked: found.size }, 'Call it in'); } else out.textContent = found.size + ' checked. Secure.'; } }, done); }
  // a car's cabin after a DUI arrest: find what's there, then take only what you lawfully can
  function car(done) { const items = [{ x: 210, y: 210, r: 26, label: 'Open beer can', ok: true }, { x: 470, y: 140, r: 24, label: 'Bar receipt, 11:40 pm', ok: true }, { x: 600, y: 200, r: 30, label: 'Locked case (trunk)', ok: false }, { x: 330, y: 120, r: 22, label: 'Phone', ok: false }];
    const box = open({ kicker: 'VEHICLE SEARCH · INCIDENT TO ARREST', title: 'Search the passenger compartment', prompt: 'Sweep the cabin with your light and tap what you find. Then decide what you can lawfully take.', items,
      paint: (s) => { s.fillStyle = '#1a1c21'; s.fillRect(0, 0, W, H); s.fillStyle = '#30343c'; s.fillRect(60, 160, 260, 110); s.fillRect(380, 90, 200, 120); s.fillStyle = '#26292f'; s.fillRect(330, 150, 40, 130); s.fillStyle = '#4a4e57'; s.fillRect(560, 160, 90, 90); s.fillStyle = '#9ca3af'; s.font = '600 13px "Meridian Text",sans-serif'; s.fillText('trunk pass-through', 560, 152); s.fillStyle = '#c0c4cc'; s.fillRect(200, 196, 18, 28); s.fillStyle = '#e5e7eb'; s.fillRect(456, 128, 30, 22); s.fillStyle = '#111827'; s.fillRect(318, 108, 24, 26); s.fillStyle = '#6b4f2a'; s.fillRect(578, 180, 46, 36); },
      onFind: (it, found, finish, out) => { out.textContent = 'Found: ' + [...found].map((q) => q.label).join(', ') + '.'; if (found.size >= 3) decide(); } }, (r) => done(r));
    function decide() { if (box.el.querySelector('.flPick')) return; const p = document.createElement('div'); p.className = 'flPick'; p.innerHTML = '<b>Take as evidence:</b>' + items.map((it, k) => '<label><input type="checkbox" data-k="' + k + '"> ' + H0.esc(it.label) + '</label>').join('') + '<button type="button" class="flDone">Done</button>'; box.act.appendChild(p);
      p.querySelector('.flDone').onclick = () => { const pick = [...p.querySelectorAll('input')].map((x) => x.checked), right = items.every((it, k) => pick[k] === it.ok); box.out.textContent = right ? 'Right. The can and the receipt are evidence of the DUI, in the passenger compartment. The phone needs a warrant to search, and so does the locked case.' : 'The can and the receipt are evidence of the DUI and in reach. The phone and the locked case in the trunk need a warrant.'; box.out.className = 'flOut ' + (right ? 'ok' : 'no'); p.remove(); H0.buzz(right ? 'ok' : 'bad'); box.finish({ ok: right }, 'Back to the scene'); }; } }
  return { open, business, car };
}
