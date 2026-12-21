// a phone tap on the street (mobile rec 53): the ring shows within a frame of the finger lifting, the walk's gold target
// stays at the end of the path until you arrive, and a second tap on the same spot inside 300 ms does not restart the walk.
// Owner's 412x915 screenshot: the radio line stops before the minimap, the chips are one row, and they step back while
// the car moves
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  const cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const a = await cx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(2000); await a.evaluate(() => { const pc = window.__pc; try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); try { pc.late.unpause(); } catch (e) {} });
  // a walkable spot four tiles off, on screen
  const pt = await a.evaluate(() => { const pc = window.__pc, P = pc.P; for (let r = 3; r < 8; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const x = Math.round(P.x) + dx, y = Math.round(P.y) + dy; if (pc.W.walkable(x, y)) { const s = pc.NEAR_TS ? pc.NEAR_TS(x, y) : null; if (s) return { x, y, s }; } } return null; });
  if (!pt) errs.push('no walkable spot on screen');
  else { const tap = async () => { await a.evaluate(() => { window.__ring = 0; const mo = new MutationObserver(() => { if (document.querySelector('.tapRing') && !window.__ring) window.__ring = performance.now(); }); mo.observe(document.body, { childList: true }); window.__mo = mo; document.getElementById('view').addEventListener('pointerup', () => { window.__up = performance.now(); }, { once: true }); }); await a.touchscreen.tap(pt.s[0], pt.s[1]); return a.evaluate(() => new Promise((ok) => requestAnimationFrame(() => { window.__mo.disconnect(); ok(!!window.__ring && window.__ring - window.__up < 20); }))); };
    const ring = await tap(); if (!ring) errs.push('no ring within a frame of the tap');
    const p1 = await a.evaluate(() => { const P = window.__pc.P; window.__p1 = P.path; return P.path.length; }); if (!p1) errs.push('the tap did not walk');
    const u1 = await a.evaluate(() => window.__up); await tap(); const [same, gap] = await a.evaluate((u1) => [window.__pc.P.path === window.__p1, window.__up - u1], u1); if (!same && gap < 280) errs.push('a second tap on the same spot ' + Math.round(gap) + ' ms later restarted the walk'); if (gap >= 280) console.log('the second tap came ' + Math.round(gap) + ' ms later (slow machine): not judged');
    await a.waitForTimeout(400); await tap(); const again = await a.evaluate(() => window.__pc.P.path !== window.__p1 || !window.__pc.P.path.length); if (!again) errs.push('a tap after 300 ms did not take');
    console.log('ring', ring, 'path', p1, 'same within 300 ms', same, 'retake after', again); }
  const lay = await a.evaluate(() => { const r = document.getElementById('radio').getBoundingClientRect(), m = document.querySelector('.mini').getBoundingClientRect(), ch = [...document.querySelectorAll('#hChips > *')].filter((e) => !e.hidden && e.getClientRects().length).map((e) => Math.round(e.getBoundingClientRect().top)); return { gap: Math.round(m.left - r.right), rows: new Set(ch).size, n: ch.length }; });
  console.log('radio to minimap', lay.gap, 'px; chips', lay.n, 'in', lay.rows, 'row(s)'); if (lay.gap < 4) errs.push('the radio line runs under the minimap (' + lay.gap + ' px)'); if (lay.rows > 1) errs.push('the chips took ' + lay.rows + ' rows');
  await a.evaluate(() => { const P = window.__pc.P; P.inCar = true; P.vel = 1.2; }); await a.waitForFunction(() => document.body.classList.contains('phDrive'), null, { timeout: 3000 }).catch(() => errs.push('the chips did not step back while driving'));
  await a.evaluate(() => { const P = window.__pc.P; P.vel = 0; P.path = []; P.moving = false; }); await a.waitForFunction(() => !document.body.classList.contains('phDrive'), null, { timeout: 4000 }).catch(() => errs.push('the chips did not come back after the car stopped'));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
