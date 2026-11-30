// the schedule notebook and a stakeout (interaction recs 18, 62): passing a regular writes down where they are at this
// hour; the calendar reads the notebook; four parts of the day make a friend; WATCH in the car runs an hour on the corner
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // stand next to a named regular: the notebook writes them down at this hour
  const r1 = await a.evaluate(() => { const pc = window.__pc, SB = pc.late.SB, r = pc.regs.find((x) => x.n && x.n.name && !/^gen/.test(x.n.id || '') && x.lot); if (!r) return 'no regular'; pc.S.sched = {}; pc.P.x = r.x + 1; pc.P.y = r.y; const n = SB.tick(0, true); return [n, r.n.id, SB.known(r.n), SB.rowHtml(r.n).includes('class="k')]; });
  console.log('notebook', JSON.stringify(r1)); if (!Array.isArray(r1) || r1[0] < 1 || !/Usually at/.test(r1[2]) || !r1[3]) errs.push('passing a regular did not write them in the notebook');
  // all four parts of the day: a friend
  const r2 = await a.evaluate((id) => { const pc = window.__pc, SB = pc.late.SB, n = pc.NPCS.find((x) => x.id === id) || pc.regs.find((x) => x.n.id === id).n; const f0 = (pc.S.npc || {})[id] || 0; [0, 1, 2, 3].forEach((s) => SB.note(n, s, 'Somewhere ' + s)); return [((pc.S.npc || {})[id] || 0) - f0, !!pc.S.sched[id].full]; }, r1[1]);
  console.log('full day', JSON.stringify(r2)); if (r2[0] !== 1 || !r2[1]) errs.push('filling a whole day did not make a friend');
  // unknown at this hour reads as unknown
  const u = await a.evaluate(() => { const pc = window.__pc; return pc.late.SB.known({ id: 'nobody' }); }); if (!/Not sure/.test(u)) errs.push('an unseen regular read as known: ' + u);
  // stakeout: WATCH in the car; an hour passes; the stat counts it
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.dropCall(); pc.P.inCar = true; pc.P.path = []; document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__c0 = pc.clock; });
  await a.waitForSelector('[data-fid="watch"]', { timeout: 8000 }).catch(() => errs.push('no WATCH button in the car'));
  await a.evaluate(() => document.querySelector('[data-fid="watch"]').click()); await a.waitForTimeout(300);
  const on = await a.evaluate(() => window.__pc.late.STAKE); if (!on) errs.push('WATCH did not start a stakeout');
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  await a.waitForFunction(() => !window.__pc.late.STAKE, null, { timeout: 15000 }).catch(() => errs.push('the stakeout never ended'));
  const st = await a.evaluate(() => [(window.__pc.S.stat || {}).stakeouts, Math.round(window.__pc.clock - window.__c0)]); console.log('stakeout', JSON.stringify(st)); if (st[0] !== 1 || st[1] < 55) errs.push('the stakeout did not run an hour (' + st + ')');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
