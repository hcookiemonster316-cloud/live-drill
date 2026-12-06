// squad board quotes (dialogue plan item 90): a line kept from the log and pinned shows on the squad board with the
// speaker's badge, and a cadet can have six quotes up at most
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=9';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 4 }, squad: { code: 'TSQ345', name: 'Quote Squad', tag: 'QS' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.myUid, null, { timeout: 30000 });
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.S.squad = { code: 'TSQ345', name: 'Quote Squad', tag: 'QS' }; window.__pc.CASE.boardSync(); }); await a.waitForFunction(() => window.__pc.CASE.boardCode === 'TSQ345', null, { timeout: 8000 });
  await a.evaluate(() => { for (let i = 0; i < 7; i++) window.__pc.CASE.share({ id: 'qt' + i, text: '“You came back like you said. Number ' + i + '.” — Ms. Ortiz', kind: 'Quote', src: 'Central District' }); });
  await a.waitForTimeout(1200);
  const r = await a.evaluate(() => { const B = window.__pc.CASE.BOARD, mine = Object.keys(B).filter((k) => /^Quote/.test(B[k].s || '')).length; window.__pc.CASE.open(); const q = document.querySelector('.cfBp.quote'); return { mine, card: !!q, badge: q && q.querySelector('.cfAv') ? q.querySelector('.cfAv').textContent : '', text: q ? q.innerText.slice(0, 120) : '' }; });
  await a.screenshot({ path: 'sq_quote.png' });
  console.log(JSON.stringify(r));
  if (r.mine !== 6) errs.push('the six-quote cap did not hold: ' + r.mine);
  if (!r.card || r.badge !== 'O') errs.push('the quote did not show with its speaker badge');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
