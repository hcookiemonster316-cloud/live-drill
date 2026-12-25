// the keyboard gaps left after keyboard-only play (desktop rec 461): the perimeter's corners take arrows and Enter (a
// gold ring shows the corner, three posts hand the focus to Run, Enter runs it); a card that redraws itself keeps the
// keyboard's place (the locker's tabs; a slot's pick list takes the focus); the leave button says "Press Esc again"
// after a key, and "Click again" after a click
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, items: { flashlight: 1 }, cfg: { callCine: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.REW, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  const foc = () => a.evaluate(() => { const e = document.activeElement; return e ? (e.id ? '#' + e.id : '') + '|' + (e.dataset.t || e.dataset.slot || e.dataset.i || '') + '|' + e.className : ''; });
  // 1. the locker by keyboard
  await a.keyboard.press('Shift'); await a.keyboard.press('k'); await a.waitForSelector('#modal:not([hidden]) .lkTabs');
  await a.waitForTimeout(200); await a.focus('.lkTabs [data-t="skills"]'); await a.keyboard.press('Enter'); await a.waitForTimeout(300);
  let f = await foc(); if (!/\|skills\|/.test(f)) errs.push('the Skills tab lost the keyboard focus on redraw: ' + f);
  await a.keyboard.press('Shift+Tab'); await a.keyboard.press('Enter'); await a.waitForTimeout(300); f = await foc(); if (!/\|equip\|/.test(f)) errs.push('Shift+Tab then Enter did not land back on Equipment: ' + f);
  const slot = await a.evaluate(() => { const s = [...document.querySelectorAll('.eqSlot[data-slot]:not(.locked)')]; return s.map((x) => x.dataset.slot); });
  console.log('slots', slot.join(','));
  if (slot.length) { await a.focus('.eqSlot[data-slot="' + slot[0] + '"]'); await a.keyboard.press('Enter'); await a.waitForTimeout(300); f = await foc(); const rows = await a.evaluate(() => document.querySelectorAll('.pickRow').length); console.log('slot pick focus', f, rows); if (rows && !/pickRow/.test(f)) errs.push('a slot\'s pick list did not take the focus: ' + f); if (!rows && !/^#/.test(f)) errs.push('an empty slot card left the focus outside: ' + f); }
  await a.keyboard.press('Escape'); await a.waitForTimeout(300); await a.keyboard.press('Escape'); await a.waitForTimeout(300); /* back to the locker, then Esc closes it */
  if (await a.evaluate(() => !document.getElementById('modal').hidden || window.__pc.LAYERS.last !== '#modal')) errs.push('Esc twice did not close the locker: ' + await a.evaluate(() => window.__pc.LAYERS.last));
  // 2. the perimeter by keyboard
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); });
  await a.keyboard.press('Shift');
  const opened = await a.evaluate(() => { const pc = window.__pc; const W = pc.W; let best = null; for (let r = 0; r < 30 && !best; r++) for (let y = Math.round(pc.P.y) - r; y <= Math.round(pc.P.y) + r && !best; y++) for (let x = Math.round(pc.P.x) - r; x <= Math.round(pc.P.x) + r; x++) { if (!W.walkable(x, y)) continue; const g = pc.late.PERIM.open({ x, y, dir: [1, 0] }, (res) => { window.__peRes = res; }); if (g) { window.__pe = g; best = [x, y]; break; } } return !!best; });
  if (!opened) errs.push('no perimeter could open'); else {
    await a.waitForTimeout(400); f = await a.evaluate(() => document.activeElement && document.activeElement.className); if (f !== 'peCv') errs.push('the perimeter map did not take the focus after a key: ' + f);
    const hint = await a.evaluate(() => document.querySelector('.peBox p').textContent); if (!/Arrow keys/.test(hint)) errs.push('no keyboard hint on the perimeter: ' + hint);
    await a.screenshot({ path: 'tkbgaps_perim0.png' });
    const ks = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
    for (let i = 0; i < 12 && (await a.evaluate(() => document.querySelector('.peN').textContent)) !== 'All three posted'; i++) { await a.keyboard.press('Enter'); await a.waitForTimeout(80); if ((await a.evaluate(() => document.querySelector('.peN').textContent)) === 'All three posted') break; await a.keyboard.press(ks[i % ks.length]); await a.waitForTimeout(80); }
    const n = await a.evaluate(() => document.querySelector('.peN').textContent); if (n !== 'All three posted') errs.push('arrows and Enter did not post three units: ' + n);
    await a.screenshot({ path: 'tkbgaps_perim3.png' });
    f = await a.evaluate(() => document.activeElement && document.activeElement.className); if (f !== 'peRun') errs.push('Run did not take the focus after three posts: ' + f);
    await a.keyboard.press('Enter'); await a.waitForFunction(() => document.querySelector('.peDone'), null, { timeout: 15000 }).catch(() => errs.push('Enter did not run the perimeter'));
    await a.screenshot({ path: 'tkbgaps_perim_done.png' });
    await a.keyboard.press('Enter'); await a.waitForTimeout(500); const res = await a.evaluate(() => window.__peRes); if (!res || typeof res.pct !== 'number') errs.push('Enter on "Back to the scene" did not close it: ' + JSON.stringify(res));
  }
  // 3. the leave button's words follow the hands
  await a.evaluate(() => window.__pc.closeModal());
  await a.evaluate(() => window.__pc.dialogue([['castillo', 'A quiet corner.'], ['castillo', 'Nothing much happens.'], ['castillo', 'Still nothing.']], () => {}));
  await a.waitForSelector('#dlg:not([hidden])'); await a.waitForTimeout(1200);
  await a.keyboard.press('Escape'); await a.waitForTimeout(150); let lt = await a.evaluate(() => { const b = document.querySelector('#dlg [data-c="leave"], #dlg .leave, #dlg button.arm'); return b ? b.textContent : ''; });
  console.log('after Esc:', lt); if (!/Press Esc again to leave/.test(lt)) errs.push('after Esc the leave button said: ' + lt);
  await a.waitForFunction(() => { const b = document.querySelector('#dlg [data-c="leave"]'); return b && !b.classList.contains('arm'); }, null, { timeout: 6000 }).catch(() => {}); const lb = await a.evaluate(() => { const b = document.querySelector('#dlg [data-c="leave"]'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  if (lb) { await a.mouse.click(lb[0], lb[1]); await a.waitForTimeout(150); lt = await a.evaluate(() => { const b = document.querySelector('#dlg button.arm'); return b ? b.textContent : ''; }); console.log('after click:', lt); if (!/Click again to leave/.test(lt)) errs.push('after a click the leave button said: ' + lt); } else errs.push('no leave button to click');
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
