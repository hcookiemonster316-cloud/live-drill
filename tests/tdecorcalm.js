// the community board and the memorial are the city's own interruptions: &calm holds them, and they speak through the
// pacing director's beat queue (one beat at a time), only while you're still standing near them
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 900, height: 700 } }); const errs = [], fail = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ ch: 'fa', cs: '1-Alpha-12', home: 0, unlocked: [0, 1], shift: 'day', unit: 'patrol', sound: false, seenIntro: 1, seenCine: 1, tutDone: 1, cfg: { autoQ: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  await a.waitForTimeout(2500);
  const toasts = () => a.evaluate(() => [...document.querySelectorAll('.toast,#toast,.jot')].map((x) => x.innerText).concat((window.__pc.S.jot || []).map((j) => j[1])).join(' | ')); /* past three toasts in ten minutes, jot() files it in the field notes instead */
  const go = (k) => a.evaluate((k) => { const pc = window.__pc, d = pc.ECHO.decor()[k]; pc.P.x = d[0]; pc.P.y = d[1] + 1; pc.P.path = []; return !!d; }, k);
  if (!(await go('board'))) fail.push('no board in this district');
  await a.waitForTimeout(4000);
  if (/Community board/.test(await toasts())) fail.push('the board spoke with &calm on');
  if (await a.evaluate(() => Object.keys(window.__pc.S.seenDecor || {}).some((k) => k[0] === 'b'))) fail.push('the board was marked seen while calm');
  await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall && !pc.curCall.accepted) pc.dropCall(); pc.calm(false); }); /* a call waiting on the card holds every beat (a priority one makes the street not free): keep dispatch out of it */
  let seen = ''; for (let i = 0; i < 90 && !/Community board/.test(seen); i++) { await a.waitForTimeout(500); seen += await toasts(); }
  if (!/Community board/.test(seen)) fail.push('the board never spoke once calm was off ' + JSON.stringify(await a.evaluate(() => { const pc = window.__pc, d = pc.ECHO.decor().board; return { beats: pc.PACE.beats, dbg: pc.PACE.dbg, dist: Math.hypot(d[0] - pc.P.x, d[1] - pc.P.y), dlg: document.getElementById('dlg').hidden, modal: document.getElementById('modal').hidden, seen: pc.S.seenDecor, call: !!pc.call, scene: !!pc.scene, paused: pc.paused }; })));
  const all = fail.concat(errs.slice(0, 3)); await b.close(); console.log(all.length ? 'ERRORS ' + all.join(' / ') : 'no errors'); })();
