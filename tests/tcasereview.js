// the squad table (interaction recs 79, 87, 85): the squad room's map table draws the district live; after a co-op
// call the case review votes and agreeing banks it; the call taker's card rides with the assignment
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&take');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // the map table
  await a.evaluate(() => window.__pc.late.SROOM.open()); await a.waitForSelector('.srMap', { timeout: 5000 }).catch(() => errs.push('no map table in the squad room')); await a.waitForTimeout(400);
  const px = await a.evaluate(() => { const c = document.querySelector('.srMap'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] > 200 && d[i] < 120) n++; return n; }); if (px < 3) errs.push('the map table did not show you or the squad (' + px + ' blue px)');
  if (process.env.SHOT) { await a.evaluate(() => document.querySelector('.srMap').scrollIntoView()); await a.waitForTimeout(300); await a.screenshot({ path: process.env.SHOT }); }
  await a.evaluate(() => window.__pc.closeModal());
  // the case review: vote what a classmate saw (a calm close reads as the talk)
  await a.evaluate(() => { window.__cr = 'unset'; window.__pc.late.CREV.open({ coop: 'Pike', coopName: 'Pike', eff2: 'calm', inc: 't1' }, (r) => { window.__cr = r; }).vote('talk'); });
  await a.waitForFunction(() => window.__cr !== 'unset', null, { timeout: 9000 }).catch(() => {}); const cr = await a.evaluate(() => [window.__cr, (window.__pc.S.stat || {}).reviewAgree]); console.log('review', JSON.stringify(cr)); if (!cr[0] || !cr[0].agree || cr[1] !== 1) errs.push('agreeing on the review did not bank it');
  await a.evaluate(() => { window.__cr = 'unset'; window.__pc.late.CREV.open({ coop: 'Pike', coopName: 'Pike', eff2: 'calm', inc: 't2' }, (r) => { window.__cr = r; }).vote('cover'); });
  await a.waitForFunction(() => window.__cr !== 'unset', null, { timeout: 9000 }).catch(() => {}); const c2 = await a.evaluate(() => window.__cr); if (!c2 || c2.agree || c2.theirs !== 'talk') errs.push('a split vote did not show what the partner saw');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
