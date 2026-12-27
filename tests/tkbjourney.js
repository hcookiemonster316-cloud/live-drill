// covers academy/game.js, academy/polish.js, academy/index.html (desktop rec 483): a keyboard-only journey with no mouse at
// all: the boot gate, the title and the start screen with Enter, the first card closed with Enter, walking with a held
// key, the full map with M and out with Escape, the pause menu with Escape and back, and a choice in a talk picked with its
// number key. Fails on any mouse or pointer press, any page error, or a step that doesn't answer its key.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  let mouse = 0; await a.exposeFunction('__m', () => { mouse++; }); await a.addInitScript(() => { for (const k of ['mousedown', 'pointerdown', 'touchstart']) addEventListener(k, (e) => { if (e.isTrusted) window.__m(); }, true); });
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&calm&seed=7';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } }))); await a.reload();
  const until = async (what, fn, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await a.evaluate(fn).catch(() => false)) return true; await a.keyboard.press('Enter'); await a.waitForTimeout(900); } errs.push(what); return false; };
  await a.waitForTimeout(1500);
  const onStreet = await until('Enter never got from the boot gate through the title and start screen to the street', () => window.__pc && window.__pc.W && window.__pc.P && (() => { const t = document.getElementById('title'); return !t || t.hidden || getComputedStyle(t).display === 'none' || getComputedStyle(t).visibility === 'hidden'; })() && document.getElementById('start').hidden && document.getElementById('fe').hidden && document.getElementById('modal').hidden && document.getElementById('dlg').hidden && document.getElementById('ld').hidden, 60000);
  if (onStreet) {
    await a.waitForTimeout(800); const p0 = await a.evaluate(() => [window.__pc.P.x, window.__pc.P.y]);
    for (const k of ['w', 'a', 's', 'd']) { await a.keyboard.down(k); await a.waitForTimeout(700); await a.keyboard.up(k); } await a.waitForTimeout(300);
    const p1 = await a.evaluate(() => [window.__pc.P.x, window.__pc.P.y]); const moved = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); console.log('walked', moved.toFixed(2)); if (moved < .3) { await a.keyboard.down('ArrowUp'); await a.waitForTimeout(900); await a.keyboard.up('ArrowUp'); const p2 = await a.evaluate(() => [window.__pc.P.x, window.__pc.P.y]); if (Math.hypot(p2[0] - p0[0], p2[1] - p0[1]) < .3) errs.push('held keys did not walk'); }
    const mapOn = () => a.waitForFunction(() => window.__pc.FMAP && window.__pc.FMAP.on, null, { timeout: 12000 }).then(() => true, () => false);
    await a.keyboard.press('m'); let map = await mapOn(); if (!map) { const why = await a.evaluate(() => ({ modal: !document.getElementById('modal').hidden, dlg: !document.getElementById('dlg').hidden, fe: !document.getElementById('fe').hidden, tcard: !!document.querySelector('.tCard'), ae: document.activeElement && (document.activeElement.id || document.activeElement.tagName) })); console.log('M waited behind', JSON.stringify(why)); await a.keyboard.press('Escape'); await a.waitForTimeout(600); await a.keyboard.press('m'); map = await mapOn(); if (!map) errs.push('M did not open the map: ' + JSON.stringify(why)); } /* a card that came up on its own (CI) takes the first key */
    await a.keyboard.press('Escape'); await a.waitForTimeout(700); const mapGone = await a.evaluate(() => !(window.__pc.FMAP && window.__pc.FMAP.on)); if (map && !mapGone) errs.push('Escape did not close the map');
    await a.keyboard.press('Escape'); const pz = await a.waitForFunction(() => /Paused|PAUSED/.test(document.getElementById('fe').innerText || '') && !document.getElementById('fe').hidden, null, { timeout: 6000 }).then(() => true, () => false); if (!pz) errs.push('Escape did not pause');
    await a.keyboard.press('Escape'); await a.waitForTimeout(700); const unp = await a.evaluate(() => document.getElementById('fe').hidden); if (pz && !unp) errs.push('Escape did not resume from the pause menu');
    await a.evaluate(() => { window.__kbPick = null; window.__pc.dlg([['narr', 'A keyboard test.'], ['choice', [{ t: 'The first way', fx: () => { window.__kbPick = 1; } }, { t: 'The second way', fx: () => { window.__kbPick = 2; } }], 'Pick one.']]); });
    await until('Enter never reached the choice in the talk', () => !!document.querySelector('#dlg:not([hidden]) .dlgOpts button'), 15000);
    const which = await a.evaluate(() => { const bs = [...document.querySelectorAll('#dlg .dlgOpts button')]; const i = bs.findIndex((x) => /second way/i.test(x.textContent)); return i + 1; });
    await a.keyboard.press(String(which || 2)); const picked = await a.waitForFunction(() => window.__kbPick, null, { timeout: 6000 }).then((h) => h.jsonValue(), () => null); if (picked !== 2) errs.push('the number key did not pick its choice: ' + picked);
  }
  console.log('mouse presses: ' + mouse); if (mouse) errs.push(mouse + ' mouse or pointer presses on a keyboard-only journey');
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
