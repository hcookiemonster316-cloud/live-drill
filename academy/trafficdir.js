// Directing traffic at a dead signal (interaction rec 47, Flashing Lights). You stand in the middle of the box. Cars
// stack up on four approaches; you give the hand signals: stop everyone (palm out), then wave one direction through.
// The rule that matters: never wave the cross street on while cars are still in the box. Stop, wait for it to clear,
// then switch. Forty seconds; graded on cars through, near misses and how long the worst line got. Keys: up or down
// waves north-south, left or right waves east-west, space stops everyone; Escape walks away.
// Loop: take a call -> choose how to handle it. Reads the traffic call (a signal out); feeds block trust and the
// call's hazard handling. Cheap: one small canvas animated only while it's open.
let TDBG = null; // the empty intersection (pass 28)
const W = 520, H = 380, CX = W / 2, CY = H / 2, BOX = 64, DUR = 40, CROSS = 1.15, GAP = .75;
const AX = { N: 'ns', S: 'ns', E: 'ew', W: 'ew' };
export function installTrafficDir(Hs) {
  function open(o, done) { o = o || {};
    const el = document.createElement('div'); el.className = 'tdirG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Direct traffic');
    el.innerHTML = '<div class="tdBox"><small>SIGNAL OUT · ' + Hs.esc((o.where || 'THE INTERSECTION').toUpperCase()) + '</small><b>Direct traffic</b><p>Stop everyone, wait for the box to clear, then wave one direction through. Never wave the cross street while a car is still in the box.</p>' +
      '<canvas class="tdCv" width="' + W + '" height="' + H + '"></canvas><div class="tdAct"><button type="button" data-g="ns">North–south, go</button><button type="button" data-g="stop" class="tdStop">✋ Stop all</button><button type="button" data-g="ew">East–west, go</button></div><p class="tdOut"></p></div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    const cv = el.querySelector('.tdCv'), g = cv.getContext('2d'), out = el.querySelector('.tdOut');
    // traffic: the main street (east-west here) is busier than the side street
    const rate = { N: .32, S: .28, E: .55, W: .5 }, q = { N: 2, S: 1, E: 3, W: 3 }, next = { N: 0, S: 0, E: 0, W: 0 }, box = [];
    let mode = 'stop', t = 0, through = 0, near = 0, worst = 0, live = true, raf = 0, last = performance.now(), flash = 0, honk = 0, ended = false;
    const signal = (m) => { if (ended || m === mode) return; const busy = box.some((c) => AX[c.d] !== m); if (m !== 'stop' && busy) { near++; flash = .6; Hs.beep(415, .18, 'sawtooth', .05); Hs.beep(392, .22, 'sawtooth', .05, .12); Hs.buzz('bad'); out.textContent = 'Near miss. A car was still in the box when you waved the cross street. Stop first, let it clear.'; out.className = 'tdOut no'; }
      mode = m; Hs.beep(m === 'stop' ? 2600 : 2400, m === 'stop' ? .3 : .08, 'sine', .03); if (m !== 'stop') Hs.beep(2400, .2, 'sine', .03, .14); Hs.buzz('tap'); /* the whistle: one long for stop, short-long for go */
      el.querySelectorAll('[data-g]').forEach((b) => b.classList.toggle('on', b.dataset.g === m)); };
    el.querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => { if (!demo) signal(b.dataset.g); }; });
    // the first time, the whistle works itself for a few seconds: go, stop, wait for the box to clear, switch (rec 96)
    let demo = !!o.demo; if (demo) { el.classList.add('demo'); const at = (ms, m) => setTimeout(() => { if (live && demo) { signal(m); const b = el.querySelector('[data-g="' + m + '"]'); if (b) { b.classList.add('ghostTap'); setTimeout(() => b.classList.remove('ghostTap'), 400); } } }, ms); at(400, 'ew'); at(2600, 'stop'); at(4300, 'ns'); at(6300, 'stop'); setTimeout(() => { if (!live) return; demo = false; t = 0; through = 0; near = 0; worst = 0; el.classList.remove('demo'); el.classList.add('yours'); Hs.beep(880, .08, 'triangle', .03); Hs.beep(1320, .1, 'triangle', .03, .1); }, 8000); }
    const key = (e) => { if (demo && e.key !== 'Escape') return; const m = { ArrowUp: 'ns', ArrowDown: 'ns', ArrowLeft: 'ew', ArrowRight: 'ew', ' ': 'stop' }[e.key]; if (m) { e.preventDefault(); e.stopPropagation(); signal(m); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(null); } };
    addEventListener('keydown', key, true);
    const qPos = (d, i) => { const k = BOX + 18 + i * 24; return d === 'N' ? [CX - 14, CY - k] : d === 'S' ? [CX + 14, CY + k] : d === 'E' ? [CX + k, CY - 14] : [CX - k, CY + 14]; };
    const boxPos = (c) => { const f = c.p / CROSS, s = BOX + 18; return c.d === 'N' ? [CX - 14, CY - s + f * 2 * s] : c.d === 'S' ? [CX + 14, CY + s - f * 2 * s] : c.d === 'E' ? [CX + s - f * 2 * s, CY - 14] : [CX - s + f * 2 * s, CY + 14]; };
    const car = (x, y, d, col) => { const v = d === 'N' || d === 'S'; g.fillStyle = col; g.fillRect(x - (v ? 7 : 11), y - (v ? 11 : 7), v ? 14 : 22, v ? 22 : 14); g.fillStyle = 'rgba(255,255,255,.45)'; if (v) g.fillRect(x - 5, y + (d === 'N' ? 4 : -8), 10, 4); else g.fillRect(x + (d === 'W' ? 4 : -8), y - 5, 4, 10); };
    const COL = ['#60a5fa', '#f87171', '#e5e7eb', '#a3a3a3', '#fbbf24', '#34d399'];
    function frame(now) { if (!live) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!ended) { t += dt; ['N', 'S', 'E', 'W'].forEach((d) => { if (Math.random() < rate[d] * dt) q[d] = Math.min(12, q[d] + 1); next[d] -= dt; if (mode === AX[d] && q[d] > 0 && next[d] <= 0) { q[d]--; next[d] = GAP; box.push({ d, p: 0, col: COL[(Math.random() * COL.length) | 0] }); } });
        for (let i = box.length - 1; i >= 0; i--) { box[i].p += dt; if (box[i].p >= CROSS) { box.splice(i, 1); through++; Hs.beep(880, .02, 'triangle', .008); } }
        const w = Math.max(q.N, q.S, q.E, q.W); worst = Math.max(worst, w); if (w >= 8 && (honk -= dt) <= 0) { honk = 2.2; Hs.beep(330, .25, 'square', .02); Hs.beep(415, .25, 'square', .02, .02); }
        if (t >= DUR) finish(); }
      flash = Math.max(0, flash - dt);
      if (!TDBG) { TDBG = document.createElement('canvas'); TDBG.width = W; TDBG.height = H; const b = TDBG.getContext('2d'); b.fillStyle = '#16202d'; b.fillRect(0, 0, W, H); b.fillStyle = '#2f3541'; b.fillRect(CX - 40, 0, 80, H); b.fillRect(0, CY - 40, W, 80); b.fillStyle = '#e9c46a'; for (let y = 0; y < H; y += 26) if (Math.abs(y - CY) > 44) b.fillRect(CX - 1, y, 2, 14); for (let x = 0; x < W; x += 26) if (Math.abs(x - CX) > 44) b.fillRect(x, CY - 1, 14, 2); } g.drawImage(TDBG, 0, 0); /* pass 28: the empty intersection is painted once */
      g.fillStyle = '#e5e7eb'; g.fillRect(CX - 40, CY - BOX + 4, 40, 3); g.fillRect(CX, CY + BOX - 7, 40, 3); g.fillRect(CX + BOX - 7, CY - 40, 3, 40); g.fillRect(CX - BOX + 4, CY, 3, 40); /* stop lines */
      if (flash > 0) { g.fillStyle = 'rgb(239,68,68)'; g.globalAlpha = Math.min(1, flash * .6); } else g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(CX - 40, CY - 40, 80, 80); g.globalAlpha = 1; /* pass 29 */
      ['N', 'S', 'E', 'W'].forEach((d) => { for (let i = 0; i < q[d]; i++) { const [x, y] = qPos(d, i); if (x > -20 && x < W + 20 && y > -20 && y < H + 20) car(x, y, d, i === 0 && mode === AX[d] ? '#93c5fd' : '#64748b'); } if (q[d] >= 8) { const [x, y] = qPos(d, 0); g.fillStyle = '#fca5a5'; g.font = '700 11px "Meridian Text",sans-serif'; g.textAlign = 'center'; g.fillText(q[d] + ' waiting', x + (d === 'E' ? 40 : d === 'W' ? -40 : 0), y + (d === 'N' ? 30 : d === 'S' ? -26 : -14)); } });
      box.forEach((c) => { const [x, y] = boxPos(c); car(x, y, c.d, c.col); });
      // you, in the middle: arms say what you're signaling
      g.fillStyle = '#facc15'; g.beginPath(); g.arc(CX, CY, 7, 0, 6.283); g.fill(); g.strokeStyle = '#facc15'; g.lineWidth = 3; g.beginPath(); if (mode === 'ns') { g.moveTo(CX, CY - 7); g.lineTo(CX, CY - 20); g.moveTo(CX, CY + 7); g.lineTo(CX, CY + 20); } else if (mode === 'ew') { g.moveTo(CX - 7, CY); g.lineTo(CX - 20, CY); g.moveTo(CX + 7, CY); g.lineTo(CX + 20, CY); } else { g.moveTo(CX - 13, CY - 13); g.lineTo(CX - 7, CY - 7); g.moveTo(CX + 13, CY + 13); g.lineTo(CX + 7, CY + 7); } g.stroke();
      g.fillStyle = '#334155'; g.fillRect(CX + 46, CY - 66, 12, 30); g.fillStyle = Math.floor(now / 500) % 2 ? '#7f1d1d' : '#1f2937'; g.fillRect(CX + 48, CY - 64, 8, 8); /* the dead signal, blinking out */
      g.fillStyle = '#cbd5e1'; g.font = '700 12px "Meridian Text",sans-serif'; g.textAlign = 'left'; g.fillText('Through: ' + through + '   Near misses: ' + near + '   ' + Math.max(0, Math.ceil(DUR - t)) + 's', 10, 18); }
    raf = requestAnimationFrame(frame);
    function finish() { ended = true; const res = near === 0 && worst <= 7 && through >= 26 ? 2 : near <= 1 && through >= 18 ? 1 : 0; out.className = 'tdOut ' + (res === 2 ? 'ok' : res ? 'meh' : 'no');
      out.textContent = res === 2 ? through + ' cars through, no near misses, and no line longer than ' + worst + '. That corner flowed.' : res === 1 ? through + ' through, ' + near + ' near miss' + (near === 1 ? '' : 'es') + ', worst line ' + worst + '. Switch more often, and always stop first.' : near > 1 ? near + ' near misses. Stop everyone, let the box clear, then switch.' : 'Only ' + through + ' through. Keep it moving: switch before a line backs up.';
      Hs.buzz(res === 2 ? 'ok' : res ? 'tap' : 'bad'); const b = document.createElement('button'); b.type = 'button'; b.className = 'tdDone'; b.textContent = 'Signal tech is here'; el.querySelector('.tdBox').appendChild(b); b.onclick = () => close({ res, through, near, worst }); b.focus(); }
    function close(r) { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 250); done(r); }
    return { el, signal, get state() { return { mode, t, through, near, worst, q: Object.assign({}, q), box: box.length }; }, skip: (s) => { t = Math.max(t, DUR - s); } };
  }
  return { open };
}
