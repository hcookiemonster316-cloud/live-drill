// Feel: interface sounds, footsteps that change with the ground, people who look at you and wave,
// a cruiser that leans into turns and throws its lights across wet roads, and numbers that count up.
import { RANKS } from './data.js';
import { rankFull } from './learn.js';
import { setAnswerHost, answer } from './answer.js';
import { ACTIONS as KEYACTS } from './keymap.js';
// where you stand between this rank and the next, 0 to 1
const rankProg = (xp) => { const r = rankFull(xp); return r.rank >= 100 && xp >= r.hi ? 1 : (xp - r.lo) / Math.max(1, r.hi - r.lo); }; // toward the next rank, not the next tier
const RM = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const rankNext = (xp) => RANKS.find(([t]) => t > xp) || null;
export function installFeel(H) {
  const S = H.S; setAnswerHost(H); /* the weighted answer (mechanics item 2) speaks through this host's sound and buzz */
  // ---------- sound ----------
  let noise = null;
  function noiseBuf(a) { if (noise) return noise; const n = a.createBuffer(1, a.sampleRate * .25, a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); return (noise = n); }
  function thud(freq, q, vol, dur) { if (!S.sound) return; const a = H.audio(); if (!a) return; const s = a.createBufferSource(); if (globalThis.__sfxOk && !globalThis.__sfxOk(s)) return; /* rec 79: the shared sound cap */ const f = a.createBiquadFilter(), g = a.createGain(); s.buffer = noiseBuf(a); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; const v = vol * (S.cfg.sfx == null ? .8 : S.cfg.sfx), t = a.currentTime; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + dur + .02); }
  // a pen stroke (mechanics item 19's scratch): bandpassed noise that rises in pitch as the nib travels, in small grains
  // of pressure, 0.4 s, under the completion chime; synthesized, no sample
  function scratch() { if (!S.sound) return; const a = H.audio(); if (!a) return; const s = a.createBufferSource(); if (globalThis.__sfxOk && !globalThis.__sfxOk(s)) return; const f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime, v = .035 * (S.cfg.sfx == null ? .8 : S.cfg.sfx), D = .42;
    s.buffer = noiseBuf(a); s.loop = true; f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(3200, t); f.frequency.linearRampToValueAtTime(5400, t + D);
    g.gain.setValueAtTime(.0001, t); for (let k = 0; k < 9; k++) { const tk = t + k * D / 9; g.gain.linearRampToValueAtTime(v * (k % 2 ? .45 : 1) * (1 - k / 14), tk + .012); } g.gain.exponentialRampToValueAtTime(.0001, t + D);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + D + .03); }
  const UI = {
    pen: () => scratch(), carDoor: (i) => carDoor(i), door: (i) => bldDoor(i), trunk: () => trunk(),
    open: () => { thud(2600, .8, .05, .12); H.beep(740, .05, 'sine', .015, .02); },           // a page turning
    close: () => { thud(1800, .9, .035, .09); },
    tab: () => { H.beep(1180, .03, 'triangle', .02); thud(3200, 2, .02, .04); },
    coin: () => { H.beep(1568, .07, 'square', .012); H.beep(2093, .12, 'square', .01, .06); },
    tick: () => H.beep(1400 + Math.random() * 200, .02, 'triangle', .008),
    none: () => { thud(520, .7, .03, .06); H.beep(330, .035, 'sine', .006); }               // a key with nothing to do: a soft, low tap, not the success tick
  };
  // mobile 301: the phone feedback table. Each core action answers in picture, sound and touch in the same frame as the
  // tap: [picture, sound, haptic tier]. The caller shows the picture where the player is looking (the ring under the
  // finger, the sheet sliding, the button dipping, the stamp on the cuffs); act() plays the sound and the buzz at once
  // and marks the press as answered so the generic answer-back doesn't add a second. Loop: every step of it (walk, take
  // the call, choose, arrest); reads the sound cap and the haptic tiers (premium.js), tests/tfeedback.js checks it.
  // the press dip without a forced layout: add the class, or rewind its animation if it's already playing
  const dip = (el) => { if (!el.classList.contains('ackP')) { el.classList.add('ackP'); clearTimeout(el._dipT); el._dipT = setTimeout(() => el.classList.remove('ackP'), 200); return; } const an = el.getAnimations ? el.getAnimations() : []; an.forEach((x) => { x.currentTime = 0; x.play(); }); clearTimeout(el._dipT); el._dipT = setTimeout(() => el.classList.remove('ackP'), 200); };
  const step = () => { thud(1500, 1.5, .045, .05); H.beep(1250, .018, 'triangle', .009); };
  const FEEDBACK = {
    walk: ['ring', step, null],                                                                  // a soft step tick, no buzz
    sheet: ['slide', () => UI.open(), 'touch'],
    choice: ['dip', () => UI.tab(), 'confirm'],
    accept: ['radio', () => { thud(3800, 3, .05, .05); H.beep(1900, .03, 'square', .012); }, 'moment'], // the mic key's click
    acceptP1: ['radio', () => { thud(3800, 3, .05, .05); H.beep(1900, .03, 'square', .012); }, 'event'],
    arrest: ['stamp', () => { thud(220, .7, .09, .14); H.beep(140, .09, 'square', .03); }, 'event']   // the stamp coming down
  };
  function act(k, el) { const f = FEEDBACK[k]; if (!f) return; globalThis.__sfxAt = performance.now(); f[1](); if (f[2] && H.buzz) H.buzz(f[2]); if (el && f[0] === 'dip') dip(el); const L = globalThis.__fbAct; if (L) L.push([k, performance.now(), f[0]]); }
  // desktop 437: keyboard and mouse feel as good as touch. Every bound key answers in the frame it's pressed: its button
  // on the action bar dips (where it has one) and, if nothing the key did made a sound of its own, a soft key tick.
  // Listens last (window, bubbling), after every handler has had the key, so it only fills in; held keys and the
  // movement keys (the officer walking is their answer) stay quiet. A remapped key arrives here as its default letter
  // (keymap.js's layer re-sends it). Loop: every step of it; reads the sound cap's clock, feeds the press dip.
  const KEYBTN = { car: 'bCar', radio: 'bRadio', status: 'bX', me: 'bMe', locker: 'bLock', map: 'bMap' }, MOVE = { up: 1, down: 1, left: 1, right: 1 };
  let kT0 = 0;
  let KMO = null; document.addEventListener('keydown', (e) => { kT0 = performance.now(); if (KMO) KMO.disconnect(); KMO = null; if (!e.repeat && (e.key || '').toLowerCase() === (KEYACTS.find((x) => x[0] === 'use') || [])[2]) { KMO = new MutationObserver(() => {}); KMO.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true }); } }, true); /* Talk's handlers run inside the key's own task: what they changed is on the page by the time the key reaches us */
  /* a handler that stops the key (Esc closing a layer) must not leave it unanswered: the capture side notes the key, and if it never reaches the bubbling side, it's answered right after the event */
  let KP = null; addEventListener('keydown', (e) => { if (e.repeat) return; const mine = KP = { e }; setTimeout(() => { if (KP === mine && !mine.done) { mine.done = true; ans(e); } }, 0); }, true);
  addEventListener('keydown', (e) => { if (KP && KP.e === e) { if (KP.done) return; KP.done = true; } ans(e); });
  const ans = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
    const k = (e.key || '').toLowerCase(), a = KEYACTS.find((x) => x[2] === k), act0 = a ? a[0] : k === 'escape' ? 'pause' : null; if (!act0 || MOVE[act0]) return;
    const vis = (id) => { const x = H.$(id); return !!(x && !x.hidden && x.offsetParent); }; if (act0 !== 'pause' && act0 !== 'log' && (vis('dlg') || vis('modal') || vis('fe') || vis('start'))) return; /* a street key over a talk or a card does nothing there, so it doesn't pretend to */
    const b = H.$(KEYBTN[act0] || (act0 === 'pause' ? 'bPause' : '')); if (b && b.offsetParent) dip(b);
    /* a key with nothing to answer (Say again or backup with no call; Talk with no one in reach and nothing changed) gets a softer 'nothing here' tap instead of the success tick */
    const L = globalThis.__fbAct, pc = globalThis.__pc, quiet = () => (globalThis.__sfxAt || 0) < (e.timeStamp || kT0), /* polish28: the key's own time: a handler that stops Escape before the document kept kT0 at the last key's, and that key's sound silenced this one */ mark = (w) => { if (L) L.push(['key:' + act0, performance.now(), w]); };
    if ((act0 === 'again' || act0 === 'backup') && pc && !pc.curCall) { if (quiet()) UI.none(); mark('none'); return; }
    if (act0 === 'use' && KMO) { const n = KMO.takeRecords().length; KMO.disconnect(); KMO = null; if (quiet()) { if (n) UI.tick(); else UI.none(); } mark(n ? 'tick' : 'none'); return; }
    if (quiet()) UI.tick(); mark(b && b.offsetParent ? 'dip' : 'tick'); };
  // tabs anywhere in the interface get a soft click
  document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('[data-j], [data-cd], [data-lc], .lkTabs button, .seg button'); if (t) UI.tab(); }, true);
  // every press answers back (PLAN100 item 1, owner's call 2026-11-27: "every action answers back right away, in picture,
  // sound and a buzz, scaled to how much it matters"). Any button that didn't make a sound of its own within a few
  // milliseconds gets one sized to what it does: closing and going back are light, ordinary choices a click, and
  // committing (accept, arrest, submit, confirm) a two-note answer and a firmer buzz. The press itself shows on the
  // button at once (a quick dip), sound or not. Loop: every step of it; reads the sound cap's clock, feeds the buzz.
  const HEAVY = /^(#?mDone|stGo)$|accept|commit|confirm|submit|arrest|take (the|this) call|sign|file|start/i, LIGHT = /close|back|skip|cancel|later|not now|^x$|ghost|^mClose$/i;
  const weight = (b) => { const id = b.id || '', c = typeof b.className === 'string' ? b.className : '', t = (b.textContent || '').trim().slice(0, 40); if (LIGHT.test(id) || LIGHT.test(c) || LIGHT.test(t)) return 1; if (HEAVY.test(id) || /primary|go\b/.test(c) || HEAVY.test(t)) return 3; return 2; };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button, [role="button"], .ackChip'); if (!b || b.disabled || b._held) return; const w = weight(b), t0 = performance.now();
    b.classList.remove('ackP'); void b.offsetWidth; b.classList.add('ackP'); setTimeout(() => b.classList.remove('ackP'), 200);
    setTimeout(() => { if ((globalThis.__sfxAt || 0) >= t0) return; if (w === 1) UI.close(); else if (w === 2) UI.tab(); else { H.beep(784, .05, 'triangle', .022); H.beep(1175, .08, 'triangle', .018, .05); } if (w > 1 && H.buzz) H.buzz(w === 3 ? 'ok' : 'tap'); }, 35); }, true);
  // satisfaction 155 (polish27): a choice holds for a breath before its result. The chosen line lights and stays down,
  // the others step back, then the scene answers; about a quarter second, so the choice feels made, not skipped past.
  // Taps and clicks on a conversation's choices only (keys and number presses stay instant); plain ?mock test pages
  // without &quiet skip it, as the pacing director does.
  const HOLDMQ = /[?&]mock\b/.test(location.search) && !/[?&]quiet\b/.test(location.search);
  if (!document.getElementById('chHoldCss')) { const st = document.createElement('style'); st.id = 'chHoldCss'; st.textContent = '#dlg .dlgOpts.chHolding button{transition:opacity .18s,transform .18s}#dlg .dlgOpts.chHolding button:not(.chHeld){opacity:.35}#dlg .dlgOpts button.chHeld{transform:translateX(6px) scale(.985);background:rgba(201,210,220,.28);border-color:#e3e8ee}@media (prefers-reduced-motion:reduce){#dlg .dlgOpts button.chHeld{transform:none}}'; document.head.appendChild(st); }
  document.addEventListener('click', (e) => { if (HOLDMQ || !e.isTrusted) return; const b = e.target.closest && e.target.closest('#dlg .dlgOpts button'); if (!b || b.disabled || b._held) return; const box = b.parentElement;
    if (box.classList.contains('chHolding')) { e.stopImmediatePropagation(); e.preventDefault(); return; } /* a second tap during the hold does nothing */
    if (/^\W*(Leave|More below|Walk away)/i.test((b.textContent || '').trim())) return; e.stopImmediatePropagation(); e.preventDefault(); box.classList.add('chHolding'); b.classList.add('chHeld');
    setTimeout(() => { box.classList.remove('chHolding'); b.classList.remove('chHeld'); if (!b.isConnected) return; b._held = 1; try { b.click(); } finally { b._held = 0; } }, 240); }, true);
  // footsteps
  let stepT = 0, lastFace = 0;
  const SURF = { 1: [900, 1.2, .05, .07], 2: [1300, 1.4, .045, .06], 3: [480, .8, .05, .09], 4: [1500, 1.6, .045, .06], 5: [950, 1.2, .05, .07], 9: [2400, .7, .05, .11], 10: [2800, .6, .06, .1], 11: [1100, 1, .05, .08] };
  function steps(dt) {
    const P = H.P; if (!P || !P.moving || P.inCar || H.paused() || H.cine()) { stepT = 0; return; } stepT -= dt; if (stepT > 0) return; stepT = .31;
    bob();
    if (H.inside) { thud(700, 1.4, .05, .06); return; } const t = H.W && H.W.at ? H.W.at(Math.floor(P.x), Math.floor(P.y)) : 2, s = SURF[t] || SURF[2]; thud(s[0] * (.94 + Math.random() * .12), s[1], s[2] * (H.wet() ? 1.25 : 1), s[3]);
    if (H.wet() && Math.random() < .5) thud(3600, 3, .02, .05);
    // mechanics item 33: the ground answers in picture too: prints in sand and on wet ground, a splash ring in the rain
    const wet = H.wet() && t !== 3 && t !== 6, sand = t === 9; if ((wet || sand) && H.W) { stepS = -stepS; PR.push({ x: P.x, y: P.y, s: stepS, t: performance.now(), sand, wet, did: H.W.did }); if (PR.length > 30) PR.shift(); }
  }
  let stepS = 1;
  // satisfaction 156 (polish27): on a phone the view dips a pixel with each footstep, in time with the sound, so walking
  // has weight. Only on foot, only on touch screens, never with Motion off in Settings or the system's reduced motion.
  // It uses the canvas's CSS translate (the screen shake owns transform), one style write per step, eased by CSS.
  const BOBOK = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })(); let bobEl = null, bobT = 0;
  function bob() { if (!BOBOK || S.cfg.motion === false) return; try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {} const el = bobEl && bobEl.isConnected ? bobEl : (bobEl = document.getElementById('view')); if (!el) return;
    if (!el._bob) { el._bob = 1; el.style.transition = (el.style.transition ? el.style.transition + ',' : '') + 'translate .14s ease-out'; } el.style.translate = '0 1.2px'; clearTimeout(bobT); bobT = setTimeout(() => { el.style.translate = '0 0'; }, 150); }
  // ---------- people react to you ----------
  let fT = 0;
  function faces(dt) { fT -= dt; if (fT > 0) return; fT = .25; const P = H.P; for (const r of H.regs) { const d = Math.hypot(r.x - P.x, r.y - P.y); if (d < 3.4 && !r.moving) r.face = P.x < r.x ? -1 : 1; } }
  // ---------- the cruiser: lean into turns, lights on wet roads ----------
  let roll = 0, lastDir = null;
  function rollIn(g, sx, sy) { const P = H.P; if (lastDir != null && P.dir !== lastDir && P.moving) roll = (((P.dir - lastDir + 6) % 4) - 2 > 0 ? 1 : -1) * .055 * Math.min(1.5, .5 + (P.vel || 3) / 5) * (H.tall ? H.tall() : 1); /* the body rolls more the faster you turn, and more in a tall vehicle */ lastDir = P.dir; roll *= .9; if (Math.abs(roll) < .002 || S.cfg.motion === false) return false; g.save(); g.translate(sx, sy); g.rotate(roll); g.translate(-sx, -sy); return true; }
  const WETL = []; // the lightbar's two wet-road reflections, painted once (pass 18)
  function wetLights(g, sx, sy, now) {
    if (!H.wet() || !H.lightsOn()) return; const ph = Math.floor(now / 160) % 2, a = .35;
    g.save(); g.globalCompositeOperation = 'lighter';
    [[-1, '255,40,60'], [1, '40,110,255']].forEach(([side, c], k) => { const on = __pcRF || k === ph; let sp = WETL[k]; if (!sp) { sp = WETL[k] = document.createElement('canvas'); sp.width = 70; sp.height = 28; const sg = sp.getContext('2d'), gr = sg.createRadialGradient(35, 12, 0, 35, 12, 34); gr.addColorStop(0, 'rgba(' + c + ',1)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); sg.fillStyle = gr; sg.beginPath(); sg.ellipse(35, 14, 34, 12, 0, 0, 7); sg.fill(); } g.globalAlpha = on ? a : a * .25; g.drawImage(sp, sx + side * 10 - 35, sy - 4); g.globalAlpha = 1; }); /* pass 18: the two reflections are stamps, laid at their blink strength */
    g.restore();
  }
  // the rank bar under your rank: how close the next promotion is, filled as the RP lands
  let bar = null;
  function barOf() { if (bar && bar.isConnected) return bar; const el = H.$('hRank'); if (!el) return null; bar = document.createElement('i'); bar.id = 'hRkBar'; bar.innerHTML = '<b></b>'; el.after(bar); return bar; }
  function barSet(xp) { const b = barOf(); if (!b) return; const k = Math.max(0, Math.min(1, rankProg(xp))); b.firstChild.style.transform = 'scaleX(' + k.toFixed(3) + ')'; b.classList.toggle('near', k >= .85 && k < 1);
    const nx = rankNext(xp); if (b._nx !== (nx && nx[0])) { b._nx = nx && nx[0]; b.title = nx ? (nx[0] - xp) + ' RP to ' + nx[1] : 'Top rank'; } }
  // ---------- rewards that travel: RP bursts from where you earned it and flies into the counter ----------
  let holdTo = 0, flyN = 0;
  // to: the meter it fills (the rank line by default; PLAN100 item 25 sends partner trust to the partner's pips and
  // mastery to the facts meter); kind tints the motes
  function fly(xp, x, y, to, kind) {
    const el = H.$(to || 'hRank'); if (!el || S.cfg.motion === false || RM.matches || !el.offsetParent || document.hidden || flyN > 40) return;
    const r = el.getBoundingClientRect(), tx = r.left + Math.min(r.width * .55, 120), ty = r.top + r.height / 2, n = Math.max(3, Math.min(12, Math.round(Math.sqrt(xp) / 1.4)));
    x = Math.max(20, Math.min(innerWidth - 20, x)); y = Math.max(60, Math.min(innerHeight - 60, y));
    const now = performance.now(); let first = 1e9;
    for (let k = 0; k < n; k++) { const m = document.createElement('i'); m.className = 'mote' + (kind ? ' ' + kind : ''); document.body.appendChild(m); flyN++;
      const ang = -Math.PI / 2 + (k / (n - 1 || 1) - .5) * 2.6 + (Math.random() - .5) * .4, rad = 26 + Math.random() * 26, bx = x + Math.cos(ang) * rad, by = y + Math.sin(ang) * rad, delay = 40 + k * 38, dur = 560 + Math.random() * 140;
      first = Math.min(first, delay + dur);
      const an = m.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.3)', opacity: 0 }, { transform: 'translate(' + bx + 'px,' + by + 'px) scale(1.15)', opacity: 1, offset: .22, easing: 'cubic-bezier(.55,0,.8,.2)' }, { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.55)', opacity: .95 }],
        { duration: dur, delay, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'backwards' });
      an.onfinish = () => { m.remove(); flyN--; H.beep(1250 + k * 85, .03, 'triangle', .011); if (k === n - 1) { el.classList.remove('land'); requestAnimationFrame(() => el.classList.add('land')); if (H.buzz) H.buzz('tap'); } }; }
    if (!to || to === 'hRank') holdTo = now + first; // the counter waits for the first mote to land
  }
  // ---------- numbers that count up ----------
  const disp = { xp: null, cash: null, t: 0 }; let raf = 0, holdT = 0;
  function rankLine(prefix, rankName, xp, cash) {
    const el = H.$('hRank'); if (!el) return; if (disp.xp == null) { disp.xp = xp; disp.cash = cash; barSet(xp); }
    const wait = holdTo - performance.now(); clearTimeout(holdT); if (wait > 16 && (xp > disp.xp || cash > disp.cash)) { holdT = setTimeout(() => rankLine(prefix, rankName, xp, cash), wait); return; }
    const fromX = disp.xp, fromC = disp.cash, up = xp > fromX || cash > fromC, t0 = performance.now(), dur = Math.min(900, 300 + Math.abs(xp - fromX) * 4), txt = (a, c) => (document.body.classList.contains('phHud') ? ((rankName.match(/Rank \S+/) || [rankName])[0] + ' · ' + a + ' RP') : prefix + rankName + ' · ' + a + ' RP · $' + c); /* a phone's strip: rank and RP, whole, never cut off; the title and cash live in the Menu (mobile rec 21) */
    if (up) { /* the pulse restarts next frame: no forced layout right after a debrief is built */ el.classList.remove('pulse'); cancelAnimationFrame(el._pr); el._pr = requestAnimationFrame(() => el.classList.add('pulse')); if (cash > fromC) UI.coin(); }
    cancelAnimationFrame(raf); let ticks = 0;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); disp.xp = Math.round(fromX + (xp - fromX) * e); disp.cash = Math.round(fromC + (cash - fromC) * e); const t = txt(disp.xp, disp.cash); if (el._t !== t) { el._t = t; el.textContent = t; } barSet(disp.xp); if (up && ++ticks % 4 === 0 && k < 1) UI.tick(); if (k < 1) raf = requestAnimationFrame(step); };
    if (!up || S.cfg.motion === false) { disp.xp = xp; disp.cash = cash; const t = txt(xp, cash); if (el._t !== t) { el._t = t; el.textContent = t; } barSet(xp); } else raf = requestAnimationFrame(step);
  }
  // ---------- the drive: an engine note that follows the speed, tire marks on hard braking and fast corners ----------
  // marks are kept in world tiles and stroked in one path per run, two lines (the rear wheels) a little apart; they fade
  // over half a minute (longer and fainter on wet roads, where a skid runs further)
  const MARKS = [], PR = []; let nSkid = 0, run = null, lastH = null, lastX = 0, lastY = 0, lastV = 0, halted = false, eng = null;
  function engine(v, on, wet) { const a = S.sound ? H.audio() : null; if (!a) return;
    if (!eng) { if (!on) return; const o1 = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 9; f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = 2; g.gain.value = 0;
      o1.connect(f); o2.connect(f); f.connect(g).connect(a.destination); o1.start(); o2.start(); eng = { o1, o2, f, g };
      /* item 33: the tires hiss on a wet road: a second of noise looped through a band filter, louder with speed */ try { const nb = a.createBuffer(1, a.sampleRate, a.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const ns = a.createBufferSource(), bf = a.createBiquadFilter(), hg = a.createGain(); ns.buffer = nb; ns.loop = true; bf.type = 'bandpass'; bf.frequency.value = 2600; bf.Q.value = .6; hg.gain.value = 0; ns.connect(bf); bf.connect(hg).connect(a.destination); ns.start(); eng.hs = hg; } catch (e) {} }
    const t = a.currentTime, vol = (S.cfg.sfx != null ? S.cfg.sfx : .8), k = Math.min(1, v / 7), key = (on ? 1 : 0) + (wet ? 2 : 0) + Math.round(k * 40) / 100; if (eng.key === key) return; eng.key = key; /* the audio engine is told only when the speed has changed */
    eng.o1.frequency.setTargetAtTime(34 + k * 52, t, .25); eng.o2.frequency.setTargetAtTime(17 + k * 26, t, .25); eng.f.frequency.setTargetAtTime(180 + k * 520, t, .3);
    eng.g.gain.setTargetAtTime(on ? (.008 + k * .016) * vol : 0, t, on ? .3 : .12); if (eng.hs) eng.hs.gain.setTargetAtTime(on && wet ? k * k * .03 * vol : 0, t, .35); }
  function drive(dt, P, wet, quiet) {
    const car = P.inCar && !P.boat, v = car ? (P.vel || 0) : 0; engine(v, car && !quiet, wet);
    if (!car) { run = null; lastH = null; lastV = 0; return; } if (dt <= 0) return; /* a paused frame keeps the heading and the speed going in */
    // a hard stop is judged on the speed the braking started from, not the speed left by the time the car's nose has
    // dipped: braking from 4 takes the car under 2.6 before the dip shows, on a busy machine in a frame or two
    if ((P.pitch || 0) < .12) lastV = v; const vIn = Math.max(v, lastV);
    const px0 = lastX, py0 = lastY, dx = P.x - lastX, dy = P.y - lastY, d = Math.hypot(dx, dy); lastX = P.x; lastY = P.y; if (d < .0005 && !halted && vIn > 2.6) { halted = true; skid(P, vIn, wet); return; } /* the route ended at speed: the car stops on the spot, and the skid it made is laid behind it */ if (d < .0005 || d > 1) { run = null; return; } halted = false;
    const h = Math.atan2(dy, dx), turn = lastH == null ? 0 : Math.abs(Math.atan2(Math.sin(h - lastH), Math.cos(h - lastH))) / dt; lastH = h;
    const hard = vIn > 2.6 && v > .6 && ((P.pitch || 0) > .32 || (turn > 2.4 && v > 3.4));
    if (hard) { const now = performance.now(); if (!run) { run = { pts: [[px0, py0, -Math.sin(h), Math.cos(h)]], t: now, wet: !!wet, did: H.W && H.W.did }; MARKS.push(run); nSkid++; /* the skid starts where the braking did: on a long frame the whole stop is one step, and it still leaves its mark */ if (MARKS.length > 40) MARKS.shift(); if (S.sound) thud(wet ? 2400 : 900, .7, wet ? .03 : .045, .25); }
      const L = run.pts[run.pts.length - 1]; if (!L || Math.hypot(L[0] - P.x, L[1] - P.y) > .12) { run.pts.push([P.x, P.y, -Math.sin(h), Math.cos(h)]); run.t = now; } if (run.pts.length > 60) run = null; }
    else run = null; }
  // a stop with nothing left to drive (the route cleared at speed): the car halts where it is, so the skid it would have
  // made is laid behind it, along the way it was going, as long as the speed it was carrying
  function skid(P, v, wet) { if (lastH == null || v <= 2.6) return; const h = lastH, len = Math.min(1.8, v * .32), now = performance.now(); run = null;
    const r = { pts: [[P.x - Math.cos(h) * len, P.y - Math.sin(h) * len, -Math.sin(h), Math.cos(h)], [P.x, P.y, -Math.sin(h), Math.cos(h)]], t: now, wet: !!wet, did: H.W && H.W.did }; MARKS.push(r); nSkid++; if (MARKS.length > 40) MARKS.shift(); if (S.sound) thud(wet ? 2400 : 900, .7, wet ? .03 : .045, .25); lastV = 0; halted = true; }
  function printsDraw(g, iso, now) { for (let m = PR.length - 1; m >= 0; m--) { const r = PR[m], age = (now - r.t) / 1000, life = r.sand ? 20 : 9; if (age > life) { PR.splice(m, 1); continue; } if (H.inside || !H.W || r.did !== H.W.did) continue;
      const q = r._q || (r._q = iso(r.x, r.y)), x = q[0] + r.s * 2.2, y = q[1] + 1, f = Math.min(1, (1 - age / life) * 2);
      g.globalAlpha = (r.sand ? .45 : .5) * f; g.fillStyle = r.sand ? '#7a5a30' : '#05070d'; g.beginPath(); g.ellipse(x, y, 2.8, 1.4, 0, 0, 6.283); g.fill(); /* one print, the ink of the ground; a sand print outlasts a wet one */
      if (r.wet && age < .45) { const k = age / .45; g.globalAlpha = .75 * (1 - k); g.strokeStyle = '#c7d7f0'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, 2 + k * 7, 1 + k * 3.5, 0, 0, 6.283); g.stroke(); } } /* the splash ring, cool like the rest of the wet */
    g.globalAlpha = 1; }
  function marksDraw(g, iso, now) { if (PR.length) { g.save(); printsDraw(g, iso, now); g.restore(); } if (!MARKS.length) return; g.save(); g.lineCap = 'round'; g.lineWidth = 2.8;
    for (let m = MARKS.length - 1; m >= 0; m--) { const r = MARKS[m], age = (now - r.t) / 1000, life = r.wet ? 45 : 30; if (age > life) { MARKS.splice(m, 1); continue; } if (r.pts.length < 2 || H.inside || !H.W || r.did !== H.W.did) continue; /* marks stay in their own district */
      const fade = Math.min(1, (1 - age / life) * 1.6); g.strokeStyle = r.wet ? 'rgb(2,3,5)' : '#000'; g.globalAlpha = (r.wet ? .62 : .88) * fade; /* holds dark most of its life, then fades */
      // passes 20, 21: the mark's screen points are worked out once per point (the city's iso never moves) and its fade is an alpha, not a color string
      const Q = r._q || (r._q = []); if (Q.length !== r.pts.length * 4) { Q.length = 0; for (const side of [-.16, .16]) r.pts.forEach(([x, y, px, py]) => { const q = iso(x + px * side, y + py * side); Q.push(q[0], q[1]); }); }
      g.beginPath(); const n = r.pts.length; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const j = (k * n + i) * 2; if (i) g.lineTo(Q[j], Q[j + 1]); else g.moveTo(Q[j], Q[j + 1]); } g.stroke(); }
    g.restore(); }
  // satisfaction 157 (polish26): doors answer, each in its own voice. The car door: a heavy low thunk with the latch
  // catching a beat later and a light buzz, in or out (the car already rocks on its springs as you climb out). A
  // building door: the latch, then the air of it swinging (it swings in picture already, interact.js), and a softer
  // close behind you on the way out. The trunk: a pop, the lid's spring, and the lid shutting, whenever what you
  // pick says it comes from the trunk (the blanket, the vest, the cones). Read off the frame (in the car or not,
  // inside or not), so every way in and out sounds the same; two booleans a frame, nothing else.
  let wasCar = null, wasIn = null;
  function carDoor(inn) { thud(150, .9, .12, .16); H.beep(92, .1, 'sine', .045); setTimeout(() => { thud(2600, 3, .035, .03); if (inn) H.beep(1900, .015, 'square', .006); }, inn ? 90 : 60); if (H.buzz) H.buzz('tap'); }
  function bldDoor(inn) { if (inn) { thud(2900, 4, .03, .025); setTimeout(() => thud(600, .6, .04, .28), 50); } else setTimeout(() => thud(240, 1, .07, .12), 140); }
  let lidT = -1e9; // satisfaction 157 (polish27): the lid you hear is seen too, on the parked cruiser (lid() below)
  let lidHold = 1.15, lidBig = 0, KT = null; /* the first look holds the lid up while you name the kit, the pieces drawn big (lidBig), and KT is where the kit's top was drawn (the line sits above it) */
  function trunk(hold) { lidT = performance.now(); lidHold = hold || SHUT; lidBig = hold ? 1 : 0; S.stat = S.stat || {}; S.stat.trunkGear = (S.stat.trunkGear || 0) + 1; /* once a pop: you saw your unit's kit (How to Play 'trunkkit') */ thud(1800, 3, .04, .03); H.beep(240, .18, 'sine', .02, .04); setTimeout(() => { thud(170, .9, .1, .14); thud(2400, 3, .03, .03); }, lidHold * 1000); }
  const SHUT = 1.15; /* the lid stays up long enough to see what your unit keeps in there (satisfaction 69, Mech-AF; was 0.65 s) */
  function doors() { const P = H.P; if (!P) return; const c = !!P.inCar, i = !!H.inside; if (wasCar !== null && c !== wasCar && !P.boat && (!S.ride || S.ride === 'car')) carDoor(c); if (wasIn !== null && i !== wasIn) bldDoor(i); wasCar = c; wasIn = i; }
  try { document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('button'); if (b && /\btrunk\b/i.test(b.textContent || '')) trunk(); }, true); } catch (e) {}
  // the first look (Mech-AH, coordinator on Mech-AG's shot: the bubble hid the trunk): it gets the screen from the pop.
  // The camera pushes in on the open trunk, the lid holds while you name the kit, the pieces stand up big in the trunk's
  // light, and your line sits above the kit and the car (raised only as far as it needs), never over them; the lid
  // thuds shut as the line ends and the camera lets go with it.
  function look() { if (!S.unit || S.trunkU === S.unit) return; const pc = globalThis.__pc || {}, c = (pc.late || {}).pcar, P = H.P; /* the parked car (game.js __pc.late) */ if (c && P && !P.inCar && !pc.curCall && !H.inside && Math.hypot(c.x - P.x, c.y - P.y) < 1.7) { const sw = globalThis.__pcShown; if (sw && ((sw.stage && sw.stage()) || (sw.quiet && !sw.quiet()))) return; if (performance.now() - walkT > 2500 || performance.now() - busyT < 5000 || document.querySelector('.ackChip:not(.sent)')) return; /* only when you've just walked up to the car, never while a chip waits for you or right after a talk (a co-op join chip was hidden under it, tcoop3) */ /* the first look gets the screen to itself: it waits for a clear one */ S.trunkU = S.unit; if (H.saveS) H.saveS(); const u = S.unit, HOLD = 3.4; trunk(HOLD); KT = null;
      if (sw && sw.bark) { const me = { get x() { return P.x; }, get y() { return P.y; }, get inCar() { return P.inCar; }, get moving() { return P.moving; }, get barkDy() { const q = pc.isoXY ? pc.isoXY(P.x, P.y) : null; return q && KT ? Math.min(0, KT.y - 6 - (q[1] - 40)) : 0; } }; /* you, with your line lifted clear of the open trunk */ try { sw.bark(me, KITSAY[u] || KITSAY.patrol, HOLD * 1000 - 150); } catch (e) {} }
      { const h = HEAD[((c.dir | 0) % 4 + 4) % 4], tx = c.x - h[0] * .36 - .55, ty = c.y - h[1] * .36 - .55; try { if (pc.cineF && sw && sw.stage && sw.stage() && !P.moving) pc.cineF(tx, ty, innerWidth < 600 ? 1.9 : 2.2); /* 1.9 on a phone: a full line still fits across the screen */ } catch (e) {} /* the stage's camera (shown.js lets it go with the line, or as you walk off), pushed in on the trunk, framed a little above it so the line fits over it */ }
      if (H.buzz) H.buzz('tap'); } }
  const KITSAY = { patrol: 'Cones, first-aid box, flares. All there.', swat: 'Shield, helmet, med kit. Ready.', k9: 'Kibble, bowl, long line. We\'re set.', neg: 'Throw phone, headset, cord. All there.', marine: 'Ring buoy, line, flare box. Ready.', brt: 'Blankets, water, the intake forms. Stocked.', hoi: 'Blankets, water, hygiene kits. Stocked.', det: 'Evidence case, camera, gloves. Good.', sro: 'Stop paddle, sign-in binder, first aid. Set.' }; /* a new unit: the first time you walk up to the car after, you pop the trunk and see your kit (69) */
  let lookT = 0, walkT = -1e9, busyT = 0, DLG = null, MDL = null; function tick(dt) { steps(dt); faces(dt); doors(); { const P = H.P, n = performance.now(); if (P && P.moving && !P.inCar) walkT = n; const d = DLG || (DLG = document.getElementById('dlg')), m = MDL || (MDL = document.getElementById('modal')); if ((d && !d.hidden) || (m && !m.hidden)) busyT = n; } if ((lookT += dt) > .5) { lookT = 0; try { look(); } catch (e) {} } }
  // the trunk lid swings up off the cruiser's back in time with the pop, holds while you reach in, and drops on the
  // shut (650 ms). Drawn on the parked car only (game.js calls lid() after the vehicle), a few path points, no cache
  // needed; nothing at all outside its 0.8 s.
  const HEAD = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  // satisfaction 69 (Mech-AF): your unit's kit is what the lid shows. Three pieces stand in the open trunk, the middle
  // one lifted toward you as you reach in: Patrol's cones, first-aid box and flares; SWAT's shield, helmet and med kit;
  // K9's kibble, bowl and long line; the negotiator's throw phone; the Marine Unit's ring buoy and line; BRT's and the
  // Homeless Initiative's blankets and water; the detective's evidence case and camera; the SRO's stop paddle. The same
  // unit already shows on your sprite (data.js sil). A few rectangles a frame, only while the lid is up.
  const GEAR = { patrol: [['cone'], ['aid'], ['flares']], swat: [['slab', '#1f2937', 6, 10], ['dome', '#4b5320'], ['aid']], k9: [['bag'], ['bowl'], ['coil', '#7c4a24']], neg: [['box', '#facc15', 7, 6], ['slab', '#e5e7eb', 4, 6], ['coil', '#111827']],
    marine: [['ring'], ['coil', '#d6c49a'], ['box', '#f97316', 6, 7]], brt: [['box', '#1d4ed8', 8, 4], ['box', '#7dd3fc', 3, 7], ['slab', '#e5e7eb', 4, 6]], hoi: [['box', '#65a30d', 8, 4], ['box', '#7dd3fc', 7, 5], ['box', '#0d9488', 5, 4]],
    det: [['box', '#111827', 8, 6], ['box', '#d6b98c', 4, 6], ['box', '#374151', 5, 4]], sro: [['stop'], ['box', '#7c3aed', 6, 7], ['aid']] };
  function piece(g, o, x, y) { const [k, c, w, h] = o; g.fillStyle = c || '#f1f5f9';
    if (k === 'cone') { g.fillStyle = '#f97316'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x, y - 8); g.lineTo(x + 3, y); g.closePath(); g.fill(); g.fillStyle = '#f8fafc'; g.fillRect(x - 1.6, y - 4.5, 3.2, 1.2); return; }
    if (k === 'aid') { g.fillStyle = '#f8fafc'; g.fillRect(x - 4, y - 6, 8, 6); g.fillStyle = '#dc2626'; g.fillRect(x - .8, y - 5.4, 1.6, 4.8); g.fillRect(x - 2.4, y - 3.8, 4.8, 1.6); return; }
    if (k === 'dome') { g.beginPath(); g.arc(x, y - 2, 4, Math.PI, 0); g.fill(); g.fillRect(x - 4.5, y - 2, 9, 1.5); return; }
    if (k === 'bowl') { g.fillStyle = '#9ca3af'; g.beginPath(); g.moveTo(x - 4.5, y - 3.4); g.lineTo(x + 4.5, y - 3.4); g.lineTo(x + 3.2, y); g.lineTo(x - 3.2, y); g.closePath(); g.fill(); g.fillStyle = '#4b5563'; g.beginPath(); g.ellipse(x, y - 3.4, 4.5, 1.3, 0, 0, 7); g.fill(); g.fillStyle = '#a16207'; g.beginPath(); g.ellipse(x, y - 3.6, 3, .8, 0, 0, 7); g.fill(); return; } /* a steel bowl, kibble showing */
    if (k === 'flares') { for (let i = -1; i <= 1; i++) { g.fillStyle = '#b91c1c'; g.fillRect(x + i * 2.2 - .8, y - 7 + Math.abs(i), 1.6, 7 - Math.abs(i)); g.fillStyle = '#fde68a'; g.fillRect(x + i * 2.2 - .8, y - 7.6 + Math.abs(i), 1.6, 1); } return; } /* three road flares, caps up (the old box had no size and drew nothing) */
    if (k === 'bag') { g.fillStyle = '#c8a46a'; g.fillRect(x - 3.2, y - 8, 6.4, 8); g.fillStyle = '#a3804a'; g.fillRect(x - 3.2, y - 9, 6.4, 1.2); g.fillStyle = '#b91c1c'; g.fillRect(x - 3.2, y - 5.6, 6.4, 2); g.fillStyle = '#f8fafc'; g.fillRect(x - .6, y - 5.2, 1.2, 1.2); return; } /* the kibble sack: folded top, a red band */
    if (k === 'coil') { g.strokeStyle = c; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y - 3, 3.6, 2.4, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(x, y - 3, 1.8, 1.2, 0, 0, 7); g.stroke(); return; }
    if (k === 'ring') { g.strokeStyle = '#f97316'; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y - 4, 3.4, 0, 7); g.stroke(); g.strokeStyle = '#f8fafc'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y - 4, 3.4, .3, .9); g.stroke(); g.beginPath(); g.arc(x, y - 4, 3.4, 3.4, 4); g.stroke(); return; }
    if (k === 'stop') { g.fillStyle = '#dc2626'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(x + Math.cos(a) * 3.6, y - 6 + Math.sin(a) * 3.6); } g.closePath(); g.fill(); g.fillStyle = '#e5e7eb'; g.fillRect(x - .5, y - 2.6, 1, 2.6); return; }
    g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - w / 2, y - h, w, 1); }
  // the first look's pieces are cached sprites with a dark outline (the art guide's one line), drawn once per unit and
  // zoom step and stamped while the lid is up: the shapes read at a glance on a phone (Mech-AH)
  const KC = new Map();
  function pieceSpr(o, sc, k) { const key = o.join(',') + '|' + sc + '|' + Math.round(k * 2); let r = KC.get(key); if (r) return r; const s = sc * k, n = Math.ceil(16 * s) + 4, a = document.createElement('canvas'); a.width = a.height = n; const q = a.getContext('2d'); q.translate(n / 2, n - 2 - 2 * s); q.scale(s, s); piece(q, o, 0, 0);
    const d = document.createElement('canvas'); d.width = d.height = n; const qd = d.getContext('2d'); qd.drawImage(a, 0, 0); qd.globalCompositeOperation = 'source-in'; qd.fillStyle = '#0f172a'; qd.fillRect(0, 0, n, n);
    const c = document.createElement('canvas'); c.width = c.height = n; const qc = c.getContext('2d'), o2 = Math.max(1, Math.round(s * .55)); for (const [dx, dy] of [[o2, 0], [-o2, 0], [0, o2], [0, -o2]]) qc.drawImage(d, dx, dy); qc.drawImage(a, 0, 0);
    if (KC.size > 40) KC.clear(); r = { c, w: n / k, h: n / k, b: (2 + 2 * s) / k }; KC.set(key, r); return r; }
  let KD = null;
  function kit(g) { const D = KD; KD = null; if (!D) return; const { rx, ry, sx, sy, t, k, up } = D; { const G = GEAR[S.unit] || GEAR.patrol, rise = Math.min(1, Math.max(0, (t - .12) / .25)), sc = lidBig ? (innerWidth < 600 ? 2.5 : 2.1) : 1.25, gap = lidBig ? 8 * sc : 7;
      if (lidBig) { const gl = g.createRadialGradient(rx, ry - 6, 1, rx, ry - 6, 24); gl.addColorStop(0, 'rgba(255,236,190,' + (.55 * k).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = gl; g.beginPath(); g.ellipse(rx, ry - 6, 26, 15, 0, 0, 7); g.fill(); } /* the trunk's courtesy light: the one light on the kit */
      let top = ry - up; G.forEach((o, i) => { const lift = (i === 1 ? 6 : 2) * rise * k * sc, x = rx + (i - 1) * gap, y = ry + 3 - lift; g.globalAlpha = Math.min(1, k * 1.4); if (lidBig) { const P2 = pieceSpr(o, sc, Math.min(6, Math.max(1, g.getTransform().a))); g.drawImage(P2.c, x - P2.w / 2, y - P2.h + P2.b, P2.w, P2.h); } else { g.save(); g.translate(x, y); g.scale(sc, sc); piece(g, o, 0, 0); g.restore(); } top = Math.min(top, y - 11 * sc); }); g.globalAlpha = 1; KT = { x: rx, y: Math.min(top, sy - 22) }; } /* the kit, standing up in the trunk; KT: the top of the kit and the car, for the line above it */ }
  function lid(g, sx, sy, dir) { const t = (performance.now() - lidT) / 1000, L = lidHold; if (t < 0 || t > L + .15) return; const k = t < .14 ? t / .14 : t < L - .15 ? 1 : t < L ? 1 - (t - (L - .15)) / .15 : 0; if (k <= 0) return;
    const h = HEAD[((dir | 0) % 4 + 4) % 4], hx = (h[0] - h[1]) * 32, hy = (h[0] + h[1]) * 16, rx = sx - hx * .36, ry = sy - hy * .36 - 11, px = (-h[1] - h[0]) * 32 * .22, py = (h[0] - h[1]) * 16 * .22, up = 12 * k, back = 4 * (1 - k);
    g.save(); g.fillStyle = '#6b7280'; g.strokeStyle = '#f1f5f9'; g.lineWidth = 1.2; /* the lid's lit inside faces you: it reads on a black or white car */ g.beginPath(); g.moveTo(rx - px, ry - py); g.lineTo(rx + px, ry + py); g.lineTo(rx + px - hx * .06 * back, ry + py - up - hy * .06 * back); g.lineTo(rx - px - hx * .06 * back, ry - py - up - hy * .06 * back); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(rx + px - hx * .06 * back, ry + py - up - hy * .06 * back); g.lineTo(rx - px - hx * .06 * back, ry - py - up - hy * .06 * back); g.stroke();
    KD = { rx, ry, sx, sy, t, k, up }; if (!lidBig) kit(g); /* a routine pop keeps its kit in the car's depth; the first look's kit is drawn over the world (kit() below): a building faded in front of the car veiled it */
    g.restore(); }
  return { UI, act, FEEDBACK, answer, tick, rollIn, wetLights, lid, kit, trunk, rankLine, fly, drive, skid, marksDraw, get marks() { return MARKS.length + PR.length; }, get skidN() { return nSkid; }, get prints() { return PR.length; } };
}
