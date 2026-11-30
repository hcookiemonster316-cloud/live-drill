// people in the rain, flares other cadets left (interaction recs 59, 56): rain sends walkers to doorways and makes
// the ones you stop keep it short; another cadet's flares burn on the road, say who lit them, and slowing through
// them counts; your own good flare line is left for the district
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // rain: walkers head for doorways
  await a.evaluate(() => { const pc = window.__pc; pc.FX.rain = true; pc.peds.forEach((p) => { p.path = []; p.wait = 0; p.shel = 0; }); });
  await a.waitForFunction(() => window.__pc.peds.filter((p) => p.shel).length >= 3, null, { timeout: 8000 }).catch(() => {});
  const sh = await a.evaluate(() => [window.__pc.peds.filter((p) => p.shel).length, window.__pc.peds.length]); console.log('sheltering', JSON.stringify(sh)); if (sh[0] < 2) errs.push('rain did not send walkers to doorways');
  // the ones you stop keep it short
  const hi = await a.evaluate(async () => { const pc = window.__pc; pc.late.pedVerbs(pc.peds[0]); await new Promise((r) => setTimeout(r, 400)); const t = document.getElementById('dlg').textContent; pc.closeModal(); return t; });
  if (!/soaked|weather|Under here/i.test(hi)) errs.push('a passerby in the rain did not keep it short: ' + hi.slice(0, 80));
  await a.evaluate(() => { const d = document.getElementById('dlg'); for (let i = 0; i < 6 && !d.hidden; i++) { const ch = d.querySelector('.dlgOpts [data-k]'); if (ch) ch.click(); else d.click(); } window.__pc.FX.rain = false; });
  // someone else's flares on the road ahead
  const fl = await a.evaluate(async () => { const pc = window.__pc, L = pc.late.LFL; document.getElementById('dlg').hidden = true; pc.closeModal(); L.list.push({ x: pc.P.x + 5, y: pc.P.y, did: pc.W.did, c: 'Pike', t: Date.now() - 6 * 60000 }); pc.P.inCar = true; pc.P.vel = 1; const st0 = (pc.S.stat || {}).flaresHonored || 0; pc.P.x += 0.1; await new Promise((r) => setTimeout(r, 900)); pc.P.x += 4; await new Promise((r) => setTimeout(r, 900)); return [L.list[L.list.length - 1].seen, ((pc.S.stat || {}).flaresHonored || 0) - st0, [...document.querySelectorAll('.toast, #toast, .tst')].map((x) => x.textContent).join(' | ').slice(0, 200)]; });
  console.log('flares', JSON.stringify(fl)); if (!fl[0]) errs.push('driving up on flares did not notice them'); if (fl[1] !== 1) errs.push('slowing through the flares did not count');
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  // your own good line is left behind
  const mine = await a.evaluate(() => { const pc = window.__pc; pc.late.LFL.leave(pc.P.x + 2, pc.P.y + 2, 'Main'); return [(pc.S.myFlares || []).length, pc.late.LFL.list.some((f) => f.mine)]; }); if (mine[0] < 1 || !mine[1]) errs.push('your flare line was not left behind');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
