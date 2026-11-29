// flashlight sweeps, procedure music, visible patrol (interaction recs 16, 61, 67, 57): the business sweep finds the one
// open door; the car search scores only the lawful items; each step climbs a note; a parked cruiser settles the block
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&flash');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  const tapAt = (x, y) => a.evaluate(([x, y]) => { const cv = document.querySelector('.flCv'), r = cv.getBoundingClientRect(); cv.onpointerdown({ clientX: r.left + x * r.width / 720, clientY: r.top + y * r.height / 300 }); }, [x, y]);
  // business: tap every spot; the open one finishes it
  await a.evaluate(() => { window.__r = 'unset'; window.__pc.late.FLASHL.business((r) => { window.__r = r; }); }); await a.waitForSelector('.flashG.in');
  for (const [x, y] of [[110, 120], [230, 120], [350, 120], [470, 120], [590, 120], [170, 220], [410, 220], [530, 220]]) { await tapAt(x, y); if (await a.$('.flDone')) break; }
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  await a.evaluate(() => { const d = document.querySelector('.flDone'); if (d) d.click(); }); await a.waitForTimeout(400); const r1 = await a.evaluate(() => window.__r); console.log('business', JSON.stringify(r1)); if (!r1 || !r1.ok) errs.push('the business sweep did not find the open door');
  // car: find three, pick the lawful two
  await a.evaluate(() => { window.__r = 'unset'; window.__pc.late.FLASHL.car((r) => { window.__r = r; }); }); await a.waitForSelector('.flashG.in');
  for (const [x, y] of [[210, 210], [470, 140], [600, 200]]) await tapAt(x, y); await a.waitForSelector('.flPick');
  await a.evaluate(() => { document.querySelector('.flPick [data-k="0"]').checked = true; document.querySelector('.flPick [data-k="1"]').checked = true; document.querySelector('.flPick .flDone').click(); }); await a.waitForTimeout(200); await a.evaluate(() => { const d = document.querySelector('.flAct > .flDone'); if (d) d.click(); }); await a.waitForTimeout(400);
  const r2 = await a.evaluate(() => window.__r); console.log('car', JSON.stringify(r2)); if (!r2 || !r2.ok) errs.push('taking only the lawful items did not score');
  // procedure music climbs on good steps and resets on a mistake
  const pn = await a.evaluate(() => { const L = window.__pc.late; L.procNote(-1); L.procNote(2); L.procNote(2); const up = L.PNOTE; L.procNote(0); return [up, L.PNOTE]; }); console.log('notes', JSON.stringify(pn)); if (pn[0] !== 2 || pn[1] !== 0) errs.push('procedure notes do not climb and reset');
  // visible patrol
  const vp = await a.evaluate(() => { const pc = window.__pc; const t0 = JSON.stringify(pc.S.btrust || {}); pc.P.inCar = false; const car = pc.late.pcar; if (car) { pc.P.x = car.x + 1; pc.P.y = car.y; } for (let i = 0; i < 200; i++) pc.late.visTick(.25); return [t0, JSON.stringify(pc.S.btrust || {}), (pc.S.stat || {}).visiblePatrol]; }); console.log('visible patrol', JSON.stringify(vp)); if (!vp[2]) errs.push('a parked cruiser did not settle the block (car may be far)');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
