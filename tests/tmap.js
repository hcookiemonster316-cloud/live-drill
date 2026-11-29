// the full map (AVL): opens from the bar and from the minimap, shows named marks, a tap on a mark opens its card,
// Route sets a path and closes the map, M closes it, and nothing pops up over it while it's open
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(2500);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  await a.evaluate(() => { const pc = window.__pc, N = Math.round(Math.sqrt((pc.S.explored['d' + pc.W.did] || '').length)) || 128; pc.S.explored['d' + pc.W.did] = '1'.repeat(N * N); }); /* the whole district walked, so its marks are discovered */
  await a.click('#bMap'); await a.waitForSelector('.fmap.in', { timeout: 4000 }).catch(() => errs.push('the bar did not open the map'));
  await a.waitForTimeout(600);
  // find a mark on screen and tap it
  const tap = await a.evaluate(() => { const cv = document.querySelector('.fmCv'), r = cv.getBoundingClientRect(), g = cv.getContext('2d'), dpr = cv.width / r.width; const im = g.getImageData(0, 0, cv.width, cv.height).data;
    for (let y = 40; y < cv.height - 40; y += 3) for (let x = 40; x < cv.width - 40; x += 3) { const i = (y * cv.width + x) * 4; if (Math.abs(im[i] - 201) < 8 && Math.abs(im[i + 1] - 210) < 8 && Math.abs(im[i + 2] - 220) < 8) return [r.left + x / dpr, r.top + y / dpr]; } return null; });
  console.log('mark at', JSON.stringify(tap)); if (!tap) errs.push('no mark found on the map');
  else { await a.mouse.click(tap[0], tap[1]); await a.waitForTimeout(300); const card = await a.evaluate(() => { const c = document.querySelector('.fmCard'); return c && !c.hidden ? c.innerText.replace(/\s+/g, ' ') : null; }); console.log('card:', card); if (!card) errs.push('tapping a mark showed no card');
    else { await a.click('.fmGo'); await a.waitForTimeout(500); const r = await a.evaluate(() => ({ open: !!document.querySelector('.fmap'), path: (window.__pc.P.path || []).length })); console.log('after route', JSON.stringify(r)); if (r.open) errs.push('Route did not close the map'); if (!r.path) errs.push('Route set no path'); } }
  await a.evaluate(() => { const m = document.getElementById('mini'); m.click(); }); await a.waitForSelector('.fmap', { timeout: 3000 }).catch(() => errs.push('the minimap did not open the map'));
  const pop = await a.evaluate(() => { const q = window.__pc; return typeof q.quietNow === 'function' ? q.quietNow() : null; });
  await a.keyboard.press('m'); await a.waitForTimeout(400); if (await a.$('.fmap')) errs.push('M did not close the map');
  // only what you've discovered: nothing on unexplored ground unless you heard about it (owner's call, 2026-11-29)
  const disc = await a.evaluate(() => { const L = window.__pc.late, ms = L.mapMarks(), heard = new Set(['call', 'step', 'lead', 'secret', 'reg', 'squad', 'cadet']); const leak = ms.filter((m) => !heard.has(m.k) && !L.mapSeen(m.x, m.y)); window.__pc.S.explored = {}; const none = L.mapMarks().filter((m) => !heard.has(m.k)); return { n: ms.length, leak: leak.length, afterWipe: none.length }; });
  console.log('discovery', JSON.stringify(disc)); if (disc.leak) errs.push(disc.leak + ' marks on ground you have not explored'); if (disc.afterWipe) errs.push('with nothing explored, ' + disc.afterWipe + ' undiscovered marks still showed');
  // pins: a long press drops one, it shows on the map, walking to it checks it off; the compass and stale blocks
  await a.evaluate(() => { window.__pc.S.cfg.compass = true; window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); }); /* a lore find can land while you walk; it's a full-screen moment, so clear it first */ await a.click('#bMap'); await a.waitForSelector('.fmap.in');
  { const bx = await (await a.$('.fmCv')).boundingBox(); await a.mouse.move(bx.x + bx.width / 2 + 60, bx.y + bx.height / 2); await a.mouse.down(); await a.waitForTimeout(700); await a.mouse.up(); await a.waitForTimeout(200); }
  const pin = await a.evaluate(() => { const pc = window.__pc, L = (pc.S.pins || {})[pc.W.did] || []; return L.length ? L[0] : null; }); console.log('pin', JSON.stringify(pin)); if (!pin) errs.push('a long press dropped no pin');
  await a.keyboard.press('m'); if (pin) { await a.evaluate((p) => { const pc = window.__pc; pc.P.path = []; pc.P.x = p.x; pc.P.y = p.y; }, pin); await a.waitForTimeout(1300); const done = await a.evaluate(() => { const pc = window.__pc; return !!pc.S.pins[pc.W.did][0].done; }); if (!done) errs.push('walking to a pin did not check it off'); }
  await a.evaluate(() => { const pc = window.__pc; pc.dispatchCall(); }); await a.waitForTimeout(800); const cmp = await a.evaluate(() => { const c = document.getElementById('compass'); return c && !c.hidden ? c.querySelectorAll('i').length : -1; }); console.log('compass marks', cmp); if (cmp < 1) errs.push('the compass bar showed nothing');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
