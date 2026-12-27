// covers academy/feel.js (FEEDBACK table, act), academy/premium.js (buzz), academy/game.js (walk tap, call accept, choices),
// academy/sheet.js, hitPause (smooth 16): mobile 301, every tap answers in picture, sound and touch within a frame. On a phone (touch, isMobile)
// each listed action must give its listed picture, a sound and its haptic tier within 16 ms of the finger lifting:
// walk tap = ring + step tick (no buzz); open sheet = slide + touch; choice = press dip + click + confirm; call accepted =
// radio click + moment; cuffs locked (the arrest) = stamp + event. Buttons act on click, which the browser fires a frame
// after the lift on a busy page: those rows count from the click (the handler answers in its own frame) and the lift-to-click
// gap is logged (fails over 50 ms). Polish22.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS ? process.env.SHOTS + '/' : '';
(async () => { const errs = [], rows = []; const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { window.__fb = []; const T = () => performance.now(); window.__buzzLog = { push: (x) => window.__fb.push(['buzz', T(), x[1], x[2]]) };
    navigator.vibrate = () => true;
    for (const k of ['createOscillator', 'createBufferSource']) { const o = AudioContext.prototype[k]; AudioContext.prototype[k] = function () { window.__fb.push(['snd', T(), k]); return o.apply(this, arguments); }; }
    window.__fbAct = { push: (x) => window.__fb.push(['act', T(), x[0]]) };
    // pictures, as the DOM changes: the walk ring, the sheet sliding, a button dipping, the stamp
    new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'childList') m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('goMark')) window.__fb.push(['pic', T(), 'ring']); if (n.nodeType === 1 && (n.classList.contains('cgStamp') || (n.querySelector && n.querySelector('.cgStamp')))) window.__fb.push(['pic', T(), 'stamp']); });
      else if (m.attributeName === 'class' && m.target.classList.contains('ackP')) window.__fb.push(['pic', T(), 'dip']); else if (m.attributeName === 'data-st' && m.target.id === 'hSheet') window.__fb.push(['pic', T(), 'slide']); if (m.target.closest && m.target.closest('#callCard')) window.__fb.push(['pic', T(), 'card']); } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-st', 'hidden'] });
    addEventListener('click', () => window.__fb.push(['click', T()]), true);
    for (const ev of ['pointerup', 'pointerdown', 'keydown']) addEventListener(ev, () => window.__fb.push([ev, T()]), true); });
  const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { sound: true, cfg: { callCine: false, haptics: true, sound: true } }, '&seed=4&calm');
  await a.evaluate(() => { window.__pc.S.sound = true; const c = window.__pc.AC(); return c && c.resume(); }); await a.waitForTimeout(800);
  // act: clear the log, do it, then read when the sound, the buzz and the picture came, from the finger's lift (or press, for a press-to-act control)
  const act = async (name, row, want, pic, fn, from) => { await a.evaluate(() => { window.__fb = []; }); await fn(); await a.waitForTimeout(350);
    const L = await a.evaluate(() => window.__fb), t0 = (L.find((x) => x[0] === (from || 'pointerup')) || L[0] || [0, 0])[1], ms = (x) => (x ? Math.round(x[1] - t0) : null);
    const ac = L.find((x) => x[0] === 'act' && x[2] === row), snd = L.find((x) => x[0] === 'snd' && x[1] >= (ac ? Math.min(ac[1] - 1, t0) : t0)), bz = L.filter((x) => x[0] === 'buzz' && x[3] === 'buzz' && x[1] >= t0 - 120), pc = L.find((x) => x[0] === 'pic' && x[2] === pic && x[1] >= t0 - 120);
    const up = L.find((x) => x[0] === 'pointerup'), ck = L.find((x) => x[0] === 'click'), gap = from === 'click' && up && ck ? Math.round(ck[1] - up[1]) : null; if (gap != null && gap > 50) errs.push(name + ': the browser took ' + gap + ' ms from lift to click');
    const r = { name, from: (from || 'pointerup') + (gap != null ? ' (lift +' + gap + ')' : ''), table: ac ? row + '+' + ms(ac) : 'missing', picture: pc ? pic + '+' + ms(pc) : 'missing', sound: snd ? ms(snd) : 'missing', buzz: bz.length ? bz[0][2] + '+' + ms(bz[0]) : 'none' }; rows.push(r);
    if (!ac || ms(ac) > 16) errs.push(name + ': table row ' + r.table);
    if (!pc || ms(pc) > 16) errs.push(name + ': picture ' + r.picture);
    if (!snd || ms(snd) > 16) errs.push(name + ': sound ' + r.sound);
    if (want === null ? bz.length : !bz.length || bz[0][2] !== want || ms(bz[0]) > 16) errs.push(name + ': buzz ' + r.buzz + ' (want ' + (want || 'none') + ')'); };
  await act('walk tap', 'walk', null, 'ring', () => a.touchscreen.tap(130, 560));
  await act('open sheet', 'sheet', 'touch', 'slide', () => a.tap('#hSheet .shGrip'));
  await a.tap('#hSheet .shGrip').catch(() => {}); await a.waitForTimeout(300);
  // a call comes in: accept it from the call card
  await a.evaluate(() => { const pc = window.__pc; for (let k = 0; k < 30; k++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit) return; if (x) pc.dropCall(); } });
  await a.waitForSelector('#ccGo:not([hidden])', { timeout: 8000 }).catch(() => errs.push('no call card'));
  const p1 = await a.evaluate(() => (window.__pc.curCall || {}).prio === 1);
  await act('call accepted', p1 ? 'acceptP1' : 'accept', p1 ? 'event' : 'moment', 'card', () => a.tap('#ccGo'), 'click');
  await a.evaluate(() => { try { window.__pc.dropCall(); } catch (e) {} });
  // a choice in a call scene
  await C.open(a); await a.waitForFunction(() => document.querySelector('#dlg .dlgOpts:not(.q) button:not([disabled])'), null, { timeout: 15000 }).catch(() => {});
  for (let k = 0; k < 40 && !(await a.$('#dlg .dlgOpts:not(.q) button:not([disabled])')); k++) { await a.evaluate(() => { const d = document.getElementById('dlg'); if (d && !d.hidden) d.click(); }); await a.waitForTimeout(250); }
  await act('choice', 'choice', 'confirm', 'dip', () => a.tap('#dlg .dlgOpts:not(.q) button:not([disabled]):not(.hold)'), 'click');
  await a.screenshot({ path: SHOTS + 'w_feedback.png' });
  // the arrest: the cuffs' double-lock (Space when the marker is on the pin, as tcuffs plays it)
  await a.evaluate(() => { const d = document.getElementById('dlg'); if (d) d.hidden = true; window.__pc.late.cuffGame(() => {}, .12); }); await a.waitForSelector('.cuffG.in', { timeout: 5000 }).catch(() => errs.push('no cuffs'));
  const inZone = () => a.evaluate(() => { const z = document.querySelector('.cgZ'), m = document.querySelector('.cgM'); if (!z || !m) return false; const zr = z.getBoundingClientRect(), mr = m.getBoundingClientRect(), mx = mr.left + mr.width / 2; return mx > zr.left + 3 && mx < zr.right - 3; });
  const tapIn = async () => { for (let i = 0; i < 900; i++) { if (await inZone()) { await a.keyboard.press('Space'); return true; } await a.waitForTimeout(10); } return false; };
  await tapIn(); await a.waitForTimeout(150);
  await act('cuffs locked', 'arrest', 'event', 'stamp', () => tapIn().then(() => a.waitForTimeout(120)).then(() => a.screenshot({ path: SHOTS + 'w_feedback_cuffs.png' })), 'keydown');
  // smooth 16: the hit flash starts by adding its class (no forced layout) and takes it off when it ends, ready for the next
  await a.waitForTimeout(500); const hf = await a.evaluate(() => { const f = document.getElementById('hitFx'); return f ? (f.classList.contains('on') ? 'stuck on' : 'ok') : 'none'; }); if (hf === 'stuck on') errs.push('the hit flash kept its class after it ended'); console.log('hit flash after the lock:', hf);
  console.table(rows);
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 10).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
