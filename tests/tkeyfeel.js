// covers academy/feel.js (key answer-back), academy/keymap.js, academy/nearuse.js (the destination ring): desktop 437,
// keyboard and mouse feel as good as touch. On a 1280x800 desktop every bound key (not the held movement keys) answers
// within 16 ms of the key going down: a sound, and its action-bar button dips where it has one; a click on the street
// draws the destination ring with its step tick. Polish22. Polish23: a key with nothing to do (Say again or backup with
// no call) answers with the softer nothing-here tap, not the success tick.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS ? process.env.SHOTS + '/' : '';
(async () => { const errs = [], rows = []; const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => { window.__fb = []; const T = () => performance.now(); window.__fbAct = { push: (x) => window.__fb.push(['act', T(), x[0], x[2]]) };
    for (const k of ['createOscillator', 'createBufferSource']) { const o = AudioContext.prototype[k]; AudioContext.prototype[k] = function () { window.__fb.push(['snd', T(), k]); return o.apply(this, arguments); }; }
    addEventListener('keydown', (e) => { if (!e.repeat) window.__fb.push(['key', T(), e.key]); }, true); addEventListener('pointerup', () => window.__fb.push(['up', T()]), true);
    new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('goMark')) window.__fb.push(['pic', T(), 'ring']); }); }).observe(document, { subtree: true, childList: true }); });
  const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { sound: true, cfg: { callCine: false, sound: true } }, '&seed=6&calm');
  await a.evaluate(() => { window.__pc.S.sound = true; const c = window.__pc.AC(); return c && c.resume(); }); await a.addStyleTag({ content: '.lorePop,.tCard{display:none!important}' }); await a.waitForTimeout(600);
  const settle = async () => { await a.evaluate(() => { const q = document.getElementById('quick'); if (q && !q.hidden) q.hidden = true; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }); for (let i = 0; i < 4; i++) { const open = await a.evaluate(() => { const v = (id) => { const e = document.getElementById(id); return e && !e.hidden && e.offsetParent !== null; }; return v('dlg') || v('modal') || v('fe') || v('fullMap') || document.body.classList.contains('photo') || !!document.querySelector('.photoMode:not([hidden])'); }); if (!open) return; await a.keyboard.press('Escape'); await a.waitForTimeout(250); } };
  for (const k of ['q', 'e', 'v', 'c', 'f', 'r', 'x', 'm', 'k', 'j', 'p', 'l', 'g', 'h', 'Escape']) {
    await settle(); await a.evaluate(() => { window.__fb = []; }); await a.keyboard.press(k); await a.waitForTimeout(250);
    const L = await a.evaluate(() => window.__fb), t0 = (L.find((x) => x[0] === 'key') || [0, 0])[1], ms = (x) => (x ? Math.round(x[1] - t0) : null);
    const ac = L.find((x) => x[0] === 'act' && /^key:/.test(x[2])), snd = L.find((x) => x[0] === 'snd' && x[1] >= t0);
    rows.push({ key: k, action: ac ? ac[2].slice(4) + ' (' + ac[3] + ')' : 'none', answer: ac ? ms(ac) : null, sound: ms(snd) });
    if ((k === 'g' || k === 'h') && ac && !(await a.evaluate(() => !!window.__pc.curCall)) && ac[3] !== 'none') errs.push(k + ' with no call: the success tick (' + ac[3] + '), not the softer nothing-here tap'); /* item 4 (polish23) */
    if (!ac || ms(ac) > 16) errs.push(k + ': no answer-back within 16 ms'); if (!snd || ms(snd) > 16) errs.push(k + ': sound ' + (snd ? ms(snd) + ' ms' : 'missing'));
    if (process.env.DBG) console.log(k, await a.evaluate(() => ['dlg', 'modal', 'fe', 'start'].map((id) => { const x = document.getElementById(id); return id + ':' + (x ? (x.hidden ? 'h' : 'shown' + (x.offsetParent ? '' : '/noparent')) : '-'); }).join(' ')));
    if (k === 'm') await a.screenshot({ path: SHOTS + 'w_keyfeel_map.png' });
    if (k === 'Escape') await a.keyboard.press('Escape');
  }
  await settle(); await a.waitForTimeout(300);
  // a click on the street: the destination ring and its tick
  await a.evaluate(() => { window.__fb = []; }); await a.mouse.click(520, 520); await a.waitForTimeout(250);
  { const L = await a.evaluate(() => window.__fb), t0 = (L.find((x) => x[0] === 'up') || [0, 0])[1], ring = L.find((x) => x[0] === 'pic'), snd = L.find((x) => x[0] === 'snd' && x[1] >= t0 - 1);
    rows.push({ key: 'click', action: ring ? 'ring' : 'none', answer: ring ? Math.round(ring[1] - t0) : null, sound: snd ? Math.round(snd[1] - t0) : null });
    if (!ring || ring[1] - t0 > 16) errs.push('click: no ring within 16 ms'); if (!snd || snd[1] - t0 > 16) errs.push('click: no sound within 16 ms'); }
  console.table(rows);
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 10).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
