// features the plans marked as already covered, now each with a test of its own (PLANSYS 67, 68, 69): the full map
// opens with one legend for every layer and a layer can be switched; the cast book fills in what you've earned about
// people; passers-by in street scenes talk about you (your last call's street)
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=13';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(1500); await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  // 67: one map, one legend, layers that switch
  await a.evaluate(() => window.__pc.FMAP.open()); const box = await a.waitForSelector('.fmBox', { timeout: 5000 }).then(() => true, () => false);
  const layers = await a.evaluate(() => document.querySelectorAll('.fmKey [data-f]').length);
  const flip = await a.evaluate(() => { const bt = document.querySelector('.fmKey [data-f="trust"]'); if (!bt) return null; const was = bt.classList.contains('on'); bt.click(); return was !== document.querySelector('.fmKey [data-f="trust"]').classList.contains('on'); });
  await a.screenshot({ path: 'tcovered_map.png' }); await a.evaluate(() => window.__pc.FMAP.close());
  // 68: the cast book
  const cb = await a.evaluate(() => { const pc = window.__pc, h0 = pc.CB.html((x) => String(x)); pc.S.npc = pc.S.npc || {}; const n = pc.NPCS.find((x) => x.name && !x.cat); if (n) pc.S.npc[n.id] = 5; if (pc.CB.check) pc.CB.check(); return { len: h0.length, total: pc.CB.total ? pc.CB.total() : null }; });
  // 69: street scenes talk about you
  const vig = await a.evaluate(() => { const pc = window.__pc; pc.S.lastCallWhere = 'Palm Street'; const out = []; for (let k = 0; k < 30; k++) { const o = pc.VIG.aboutYou(); if (o) out.push(JSON.stringify(o)); } return out; });
  console.log(JSON.stringify({ box, layers, flip, cb, vig: vig.slice(0, 2) }));
  if (!box || layers < 6) errs.push('the full map has no legend of layers: ' + layers);
  if (!flip) errs.push('a map layer does not switch');
  if (!cb.len || cb.len < 50) errs.push('the cast book is empty');
  if (!vig.some((x) => /Palm Street/.test(x))) errs.push('no street scene about your last call');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
