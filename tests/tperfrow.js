// perfect-row flourish (mechanics item 9): a scored debrief row at full marks gets the gold bar and a FULL MARKS tag;
// a partial row, a words-only row and a row that only informs do not. Shift order tick-off (item 19): when the orders
// panel redraws with one more order done, that line gets the pen stroke and the counter bounces
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=3');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.POL, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  const r = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); pc.POL.debrief({ title: 'Test call', where: 'Main', prio: 2, right: 2, n: 3, fast: true, resp: 30, wrap: 'case', calm: true, qs: [], xp: 50, extra: [['📷', 'Body camera', 5, 5, 'On before contact'], ['📝', 'Statement', 3, 5, 'Taken late'], ['💬', 'Partner', 0, 0, 'A quote'], ['🤝', 'Park\'s trust', 62, 100, '+2', true]] }, () => {}); await new Promise((r) => setTimeout(r, 1500));
    return [...document.querySelectorAll('.dbfRow')].map((x) => [x.querySelector('b').firstChild.textContent, x.classList.contains('perf'), !!x.querySelector('.dbfTag')]); });
  console.log(JSON.stringify(r)); const row = (n) => r.find((x) => x[0] === n) || [n, null, null];
  if (!row('Body camera')[1] || !row('Body camera')[2]) errs.push('a full-marks row has no flourish');
  if (!row('Community')[1]) errs.push('the 15/15 Community row has no flourish');
  ['Statement', 'Partner', 'Park\'s trust', 'By the book'].forEach((n) => { if (row(n)[1]) errs.push(n + ' got a flourish it did not earn'); });
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  const ord = await a.evaluate(async () => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)); pc.closeModal(); const el = document.getElementById('orders'); await w(1300); /* the tick-off loads with meters.js after boot */
    const draw = (n) => { el.innerHTML = '<button type="button" class="ordHead" id="ordT"><b>Shift Orders</b><span>' + n + '/3</span></button><div class="ordList">' + [0, 1, 2].map((k) => '<div class="' + (k < n ? 'ok' : '') + '"><i></i><span>Order ' + k + '</span><em></em></div>').join('') + '</div>'; };
    draw(0); await w(50); draw(1); await w(50); return { pen: el.querySelectorAll('.ordList > div.pen').length, bump: !!el.querySelector('.ordHead span.bump') }; });
  console.log('orders', JSON.stringify(ord)); if (ord.pen !== 1 || !ord.bump) errs.push('a completed order did not get its pen stroke and bounce: ' + JSON.stringify(ord));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
