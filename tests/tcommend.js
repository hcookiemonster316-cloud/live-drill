// commendations (PLAN100 item 26): a call with every step right and the person read right earns one (at most one a
// shift), with a banner and a citation, and the watch journal keeps them in their own case
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=23';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.commendCheck({ title: 'Shoplifter at the corner store', where: 'Main St' }, { n: 3, right: 3 }); const none = (pc.S.commends || []).length;
    pc.commendCheck({ title: 'Shoplifter at the corner store', where: 'Main St', readRight: true }, { n: 3, right: 3 }); pc.commendCheck({ title: 'Loud party', where: 'Elm St', readRight: true }, { n: 2, right: 2 });
    return { none, n: pc.S.commends.length, html: pc.WL.screen((x) => String(x), { commends: pc.S.commends, partners: [] }) }; });
  const ban = await a.waitForFunction(() => /Commendation/.test(((document.getElementById('banner') || {}).textContent || '') + JSON.stringify(window.__pc.bannerQ || [])), null, { timeout: 8000 }).then(() => true, () => false); /* shown, or waiting its turn for a quiet moment */
  console.log(r.none, r.n, ban, /Commendations/.test(r.html));
  if (r.none) errs.push('a call without the read earned one'); if (r.n !== 1) errs.push('not exactly one in the shift: ' + r.n); if (!ban) errs.push('no banner'); if (!/Commendations/.test(r.html) || !/Main St/.test(r.html)) errs.push('the journal has no commendation case');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
