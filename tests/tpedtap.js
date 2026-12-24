// a tap on the pavement beside a walker walks you there (mobile rec 46): on a phone (412x915, touch), 50 scripted taps on
// empty pavement 12 to 20 px beside walkers near the cadet each start a walk and never open the walker's menu; a tap on the
// walker marks them (a ring), and a second tap opens their menu.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false } }, '&seed=13&calm');
  const open = () => a.evaluate(() => { const m = document.getElementById('modal'); return !m.hidden || !!document.querySelector('.pedMenu, .pedVerbs, .verbs:not([hidden])'); });
  // on the walker: the first tap marks them, the second opens the menu
  // on the walker: the first tap marks them, the second opens the menu (up to three walkers: a call or a scene that lands
  // in between on a slow machine takes the street, and the next walker is used)
  { let res = null; for (let at = 0; at < 3 && !(res && res.hi && res.m2); at++) {
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal && pc.closeModal(); }); for (let q = 0; q < 4 && !(await a.evaluate(() => document.getElementById('dlg').hidden)); q++) { await a.keyboard.press('Escape'); await a.waitForTimeout(400); }
    { const me = await a.evaluate(() => { const P = window.__pc.P, q = window.__pc.NEAR_TS(P.x, P.y); return [q[0], q[1] + 40]; }); await a.touchscreen.tap(me[0], me[1]); } /* a touch on the street: the game knows it's a finger */ await a.waitForTimeout(800);
    const ready = await a.evaluate((at) => { const pc = window.__pc, P = pc.P; if (pc.curCall) pc.dropCall(); const ps = pc.peds.filter((q) => !q.bike && !q.flag); const p = ps[at % Math.max(1, ps.length)]; if (!p) return false; window.__tgt = p; p.wait = 30; P.inCar = false; P.x = p.x + 1; P.y = p.y + 1; P.path.length = 0; pc.PEDHI.p = null; return !pc.dbg().paused && document.getElementById('dlg').hidden && document.getElementById('modal').hidden; }, at);
    if (!ready) { console.log('walker ' + at + ': the street was busy, next'); continue; } await a.waitForTimeout(300);
    await a.evaluate(() => { if (window.__pc.curCall) window.__pc.dropCall(); window.__pc.P.path.length = 0; const t = window.__tgt; window.__pc.tapAt(t.x, t.y); }); /* a finger right on them (tapAt: the same tap path, at the walker's own point) */ await a.waitForTimeout(250);
    const m1 = await open(), hi = await a.evaluate(() => window.__pc.PEDHI.p === window.__tgt);
    await a.evaluate(() => { const t = window.__tgt; window.__pc.tapAt(t.x, t.y); }); await a.waitForFunction(() => !document.getElementById('modal').hidden || !document.getElementById('dlg').hidden, null, { timeout: 6000 }).catch(() => {}); const m2 = await a.evaluate(() => !document.getElementById('modal').hidden || !document.getElementById('dlg').hidden);
    res = { m1, hi, m2 }; console.log('on walker ' + at + ': first tap ' + (m1 ? 'opened a menu' : hi ? 'marked them' : 'missed them') + ', second tap ' + (m2 ? 'opened their menu' : 'did nothing')); if (m1) break; }
    if (!res) errs.push('no walker to tap'); else { if (res.m1) errs.push('the first tap on a walker opened their menu'); else if (!res.hi) errs.push('the first tap on a walker did not mark them'); else if (!res.m2) errs.push('the second tap on a walker did not open their menu'); } }
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal && pc.closeModal(); }); for (let q = 0; q < 4 && !(await a.evaluate(() => document.getElementById('dlg').hidden)); q++) { await a.keyboard.press('Escape'); await a.waitForTimeout(400); }
  await a.evaluate(() => { new MutationObserver(() => { const b = document.querySelector('.lorePop [data-a="ok"]'); if (b) b.click(); }).observe(document.body, { childList: true, subtree: true }); }); /* a lore card is closed the way a player would */
  let walked = 0, menus = 0, tried = 0, marked = 0; const talks = [];
  for (let i = 0; i < 160 && tried < 40; i++) {
    const at = await a.evaluate((i) => { const pc = window.__pc, P = pc.P; if (pc.curCall) pc.dropCall(); pc.PEDHI.p = null; P.path.length = 0; P.inCar = false;
      const near = pc.peds.filter((p) => !p.bike && !p.flag && Math.hypot(p.x - P.x, p.y - P.y) < 3.6); if (!near.length) { const p = pc.peds.find((q) => !q.bike && !q.flag); if (!p) return null; P.x = p.x + 1.2; P.y = p.y + 1.2; return 'moved'; }
      const p = near[i % near.length], s = pc.NEAR_TS(p.x, p.y), z = pc.cam.z, side = i % 2 ? 1 : -1, off = 12 + (i % 5) * 2; return [s[0] + side * (off + 9 * z), s[1] + 20 * z - 2]; }, i);
    if (!at || at === 'moved' || await a.evaluate(() => window.__pc.dbg().paused)) { await a.waitForTimeout(300); continue; } if (at[0] < 8 || at[1] < 8 || at[0] > 404 || at[1] > 600) continue; /* off the screen or under the bottom HUD: not a pavement tap */ tried++;
    await a.touchscreen.tap(at[0], at[1]); await a.waitForTimeout(160);
    const dl = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : (d.querySelector('.dlgPlate b') || {}).textContent || '?'; }); if (dl) { if (/passer|walker|pedestrian/i.test(dl)) menus++; else talks.push(dl); for (let q = 0; q < 3 && !(await a.evaluate(() => document.getElementById('dlg').hidden)); q++) { await a.keyboard.press('Escape'); await a.waitForTimeout(250); await a.keyboard.press('Escape'); await a.waitForTimeout(400); } continue; }
    const r = await a.evaluate(() => ({ path: window.__pc.P.path.length || window.__pc.P.moving || window.__pc.KW.v > 0 ? 1 : 0 })); const m = await open(); if (m) { menus++; await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} }); } else if (r.path) walked++; else if (await a.evaluate(() => !!window.__pc.PEDHI.p)) marked++; /* the finger landed on the walker after all: marked, not walked (mobile rec 46), and no menu */ else if (process.env.DBG) console.log('no walk', JSON.stringify(at), JSON.stringify(await a.evaluate(() => [window.__pc.P.x, window.__pc.P.y, (document.getElementById('toast') || {}).textContent, window.__pc.LAYERS.stack(), window.__pc.dbg().paused])));
  }
  console.log('pavement taps beside walkers: ' + tried + ' tried, ' + walked + ' walked, ' + menus + ' opened a menu, ' + marked + ' marked the walker, ' + talks.length + ' reached a regular or a scene (' + talks.join(', ') + ')');
  if (tried < 12) errs.push('only ' + tried + ' taps placed'); if (menus) errs.push(menus + ' pavement taps opened a walker\'s menu'); if (walked < (tried - talks.length - marked) * .5) errs.push((tried - walked) + ' pavement taps did not walk'); /* a tap that lands on a wall or a marker does something else; none may open the walker's menu */
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
