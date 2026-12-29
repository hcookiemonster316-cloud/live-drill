// the monthly range qualification (mechanics item 136): safety checks first, three timed strings, a click in the second
// string that has to be cleared, a result recorded for the month, the badge on the ID card, and pay
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=3');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, cash: 100, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.late && pc.late.unpause) pc.late.unpause(); });
  await a.evaluate(async () => { const m = await import('./mechb.js'); m.MB.qual(); });
  await a.waitForSelector('.qualG.in .qBody [data-o]', { timeout: 8000 });
  // the checks: answer each right (the test reads the answer from the question the page shows)
  for (let i = 0; i < 3; i++) { const ok = await a.evaluate(async () => { const qs = document.querySelector('.qualG .qBody p').textContent, Lm = await import('./learn.js'); const btns = [...document.querySelectorAll('.qualG [data-o]')]; const hit = Lm.factList([0]).map((f) => Lm.factQ(f.id)).find((q) => q && q.stem === qs); const want = hit ? hit.opts[hit.c] : null; const bt = btns.find((x) => x.textContent === want) || btns[0]; bt.click(); return !!hit; }); if (!ok) errs.push('could not read check ' + (i + 1)); await a.waitForTimeout(2500); if (await a.$('.qCv')) break; }
  await a.waitForSelector('.qCv', { timeout: 8000 }).catch(() => errs.push('never reached the line'));
  if (process.env.SHOT) { await a.waitForTimeout(600); await a.screenshot({ path: process.env.SHOT }); }
  let jam = false;
  for (let i = 0; i < 400; i++) { const st = await a.evaluate(() => { const j = document.querySelector('.qJam'); if (j && !j.hidden) { j.click(); return 'jam'; } const cv = document.querySelector('.qCv'); if (cv) cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return document.querySelector('.qualG') ? (document.querySelector('.qualG h3') || {}).textContent : 'gone'; }); if (st === 'jam') jam = true; if (!/String/.test(st) && st !== 'jam') break; await a.waitForTimeout(260); }
  const end = await a.evaluate(() => ({ h: (document.querySelector('.qualG h3') || {}).textContent, q: window.__pc.S.qual }));
  console.log('result', JSON.stringify(end), 'jam', jam);
  if (!jam) errs.push('the second string had no malfunction to clear');
  if (!end.q || !end.q.hist || !end.q.hist.length) errs.push('the course was not recorded');
  if (end.q && end.q.b) { const c0 = await a.evaluate(() => window.__pc.S.cash); await a.click('.qualG .ggLeave'); await a.waitForTimeout(400); const c1 = await a.evaluate(() => window.__pc.S.cash); if (c1 <= c0) errs.push('no qualification pay');
    await a.evaluate(() => window.__pc.idCard()); await a.waitForTimeout(600); const id = await a.evaluate(() => document.getElementById('modal').innerText); if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT.replace('.png', '_id.png') }); console.log('id card', id.replace(/\s+/g, ' ').slice(0, 300)); if (id.indexOf(end.q.b) < 0) errs.push('the badge is not on the ID card'); }
  else if (!end.q || !end.q.rem) errs.push('a miss did not book the remedial');
  const ht = await a.evaluate(async () => { const m = await import('./howto.js'); return !!m.MECHANICS.qual && m.HOWTO.flatMap(([, l]) => l).some((e) => e[0] === 'qual'); }); if (!ht) errs.push('no How to Play page for qualification');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
