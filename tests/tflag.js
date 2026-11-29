// the street answers the lightbar and people flag you down (interaction recs 58, 63): with the lights on, nearby people
// stop and some wave; a flagger waves and calls "Officer!", walking up opens their small ask, and the good answer
// raises block trust
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const clear = () => a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  await clear();
  // the lightbar: bring a few people close and force the look
  const w = await a.evaluate(() => { const pc = window.__pc; let n = 0; pc.P.path = []; for (const p0 of pc.peds.filter((p) => !p.bike).slice(0, 12)) { if (pc.late.wavers) break; pc.P.x = p0.x + 1.5; pc.P.y = p0.y; for (let i = 0; i < 12 && !pc.late.wavers; i++) { pc.peds.forEach((p) => { p._lk = 0; }); n += pc.late.sirenLook(true); } } /* stand beside one walker after another: some stand where the walk map says nobody waits */ return { looked: n, wavers: pc.late.wavers }; });
  console.log('siren', JSON.stringify(w)); if (!w.looked) errs.push('nobody turned to the lightbar'); if (!w.wavers) errs.push('nobody waved at the lightbar');
  // a flagger
  let fp = null; for (let i = 0; i < 20 && !fp; i++) { await clear(); fp = await a.evaluate(() => { const pc = window.__pc; if (!pc.late.flagP) pc.late.flagNow(); const p = pc.late.flagP; return p ? { x: p.x, y: p.y } : null; }); if (!fp) { await a.evaluate(() => { const pc = window.__pc; pc.peds.slice(0, 6).forEach((p, k) => { p.x = pc.P.x + 7 + k * .5; p.y = pc.P.y + 2; }); }); await a.waitForTimeout(400); } }
  if (!fp) errs.push('nobody flagged you down');
  else { const t0 = await a.evaluate(() => JSON.stringify(window.__pc.S.btrust || {}));
    await a.evaluate((f) => { const pc = window.__pc; pc.P.path = []; pc.P.x = f.x + 1; pc.P.y = f.y; pc.P.moving = false; }, fp);
    await a.waitForSelector('#dlg.on', { timeout: 6000 }).catch(() => errs.push('walking up to the flagger opened nothing'));
    for (let i = 0; i < 10 && !(await a.$('.dlgOpts [data-k]')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(350); }
    const ask = await a.evaluate(() => document.getElementById('dlg').innerText.replace(/\s+/g, ' ').slice(0, 160)); console.log('ask:', ask);
    await a.click('.dlgOpts [data-k="0"]').catch(() => errs.push('no choice from the flagger')); await a.waitForTimeout(400);
    const t1 = await a.evaluate(() => JSON.stringify(window.__pc.S.btrust || {})); console.log('block trust', t0, '->', t1); if (t0 === t1) errs.push('helping the flagger did not change block trust'); }
  const fe = await a.evaluate(() => window.__pc.FRAME_ERR.length); if (fe) errs.push(fe + ' frame errors');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
