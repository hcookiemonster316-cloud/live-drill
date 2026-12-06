// the squad's shared case board (PLAN100 item 68): two cadets in one squad; one shares an entry from their case file,
// the other sees it arrive live (with a toast), can use it as evidence, can't put the same entry up twice, and sees it
// go when it's taken down; the case file shows the board and a Share with squad button
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1100, height: 800 } }); const errs = [];
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=9';
  const open = async (cs) => { const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(cs + ': ' + e.message)); await a.goto(U);
    await a.evaluate((cs) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs, home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 4 }, squad: { code: 'TST234', name: 'Test Squad', tag: 'TS' } })), cs);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.myUid, null, { timeout: 30000 });
    await a.evaluate(() => { window.__pc.closeModal(); window.__pc.S.squad = { code: 'TST234', name: 'Test Squad', tag: 'TS' }; window.__pc.CASE.boardSync(); }); await a.waitForFunction(() => window.__pc.CASE.boardCode === 'TST234', null, { timeout: 8000 }); return a; };
  const A = await open('1-Alpha-12'), B = await open('2-Bravo-7');
  const e = await A.evaluate(() => { const es = window.__pc.CASE.entries().filter((x) => x.kind === 'Field notes'); const x = es[0]; window.__pc.CASE.share(x); return x ? { id: x.id, text: x.text } : null; });
  if (!e) { errs.push('no case file entry to share'); } else {
    const got = await B.waitForFunction((t) => window.__pc.CASE.entries().some((x) => x.kind === 'Squad board' && x.text === t), e.text, { timeout: 10000 }).then(() => true, () => false);
    if (!got) errs.push('the squadmate never saw the pin'); else {
      const toast = await B.waitForFunction(() => !!window.__pc.CASE.boardNote, null, { timeout: 5000 }).then(() => true, () => false); if (!toast) errs.push('no toast when a squadmate pinned');
      // the same entry can't go up twice: B tries to share it under its own copy
      const before = await B.evaluate(() => JSON.stringify(window.__pc.CASE.BOARD));
      await B.evaluate((x) => window.__pc.CASE.share({ id: x.id, text: x.text + ' (changed)', kind: 'Field notes', src: 'x' }), e); await B.waitForTimeout(500);
      const after = await B.evaluate(() => JSON.stringify(window.__pc.CASE.BOARD)); if (before !== after) errs.push('a second cadet overwrote a pin');
      // the case file shows the board
      await B.evaluate(() => window.__pc.CASE.open('')); const bd = await B.waitForSelector('#modal .cfBoard .cfBp', { timeout: 5000 }).then(() => true, () => false); if (!bd) errs.push('the case file shows no squad board');
      await B.evaluate(() => window.__pc.CASE.open('the')); await B.waitForTimeout(300); const btn = await B.evaluate(() => !!document.querySelector('#modal [data-share], #modal .cfShared')); if (!btn) errs.push('no Share with squad on the hits');
      await B.screenshot({ path: 'tsqboard.png' });
      // reactions (dialogue plan item 181): B salutes the pin, A hears about it
      await B.evaluate(() => window.__pc.CASE.open('')); const rb = await B.waitForSelector('#modal .cfRxB[data-r=hat]', { timeout: 5000 }).then((h) => h.click().then(() => true), () => false); if (!rb) errs.push('no reaction buttons on a squadmate pin');
      const rx = await A.waitForFunction(() => (window.__pc.S.rxGot || 0) >= 1, null, { timeout: 10000 }).then(() => true, () => false); if (!rx) errs.push('the pin owner never heard about the reaction');
      await A.evaluate(() => window.__pc.CASE.open('')); const cnt = await A.waitForSelector('#modal .cfRxN', { timeout: 5000 }).then(() => true, () => false); if (!cnt) errs.push('the owner sees no reaction count');
      await A.evaluate(() => window.__pc.closeModal());
      // A takes it down; B sees it go
      await A.evaluate((x) => { const k = Object.keys(window.__pc.CASE.BOARD)[0]; document.body.dataset.k = k; }, e);
      await A.evaluate(() => { window.__pc.CASE.open(''); }); await A.waitForSelector('#modal [data-unpin]', { timeout: 5000 }).then((h) => h.click(), () => errs.push('the owner has no Take it down'));
      const gone = await B.waitForFunction(() => !Object.keys(window.__pc.CASE.BOARD).length, null, { timeout: 10000 }).then(() => true, () => false); if (!gone) errs.push('the pin stayed after it was taken down'); } }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
