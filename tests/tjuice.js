// polish8's feedback pieces (juice.js, mechanics 28 and 32): a new building stamps the corner with a thunk and pays
// 3 RP (25 on every tenth), a building from before the stamps never floods the screen, a stamp opens the stamp book;
// payday brings one chip, the slip counts up the cash since the last payday by where it came from, and certification
// pay lands in the wallet once
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5&stamps&payday');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false }, inside: { '0:Library': 1, '0:Sunrise Café': 1 }, certs: { a: 1, b: 2 }, cash: 100, cal: { day: 3 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.ackChip, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  await a.evaluate(async () => { const m = await import('./mechb.js'), j = await import('./juice.js'); if (!m.MB.ju || m.MB.ju.then) m.MB.ju = j.installJuice(m.MB.H); window.__aw = []; const H = m.MB.H, aw = H.award; H.award = (n, w) => { window.__aw.push([n, w]); return aw(n, w); }; });
  await a.waitForTimeout(1600);
  const old = await a.evaluate(() => ({ st: document.querySelectorAll('.jStamp').length, book: Object.keys(window.__pc.S.stamps || {}).length }));
  if (old.st) errs.push('buildings from before the stamps showed a stamp'); if (old.book !== 2) errs.push('the old buildings are not in the book quietly: ' + old.book);
  await a.evaluate(() => { window.__pc.S.inside['0:Fuel Depot'] = 1; });
  await a.waitForSelector('.jStamp', { timeout: 4000 }).catch(() => errs.push('a new building did not stamp'));
  await a.waitForTimeout(700); await a.screenshot({ path: 'tjuice_stamp.png' });
  const st = await a.evaluate(() => ({ lbl: (document.querySelector('.jStamp') || { getAttribute: () => '' }).getAttribute('aria-label'), aw: window.__aw.slice() }));
  console.log('stamp', JSON.stringify(st)); if (!/Fuel Depot/.test(st.lbl)) errs.push('the stamp does not name the building'); if (!st.aw.some((x) => x[0] === 3)) errs.push('a new building did not pay 3 RP');
  await a.click('.jStamp'); await a.waitForSelector('.jBook', { timeout: 3000 }).catch(() => errs.push('the stamp did not open the book'));
  const bk = await a.evaluate(() => document.querySelectorAll('.jBook .jg i').length); if (bk !== 3) errs.push('the book shows ' + bk + ' stamps, not 3'); await a.screenshot({ path: 'tjuice_book.png' });
  await a.keyboard.press('Escape'); await a.waitForTimeout(200); if (await a.$('.jBook')) errs.push('Escape did not close the book'); if (!(await a.evaluate(async () => (await import('./mechb.js')).MB.H.PACE.dbg.free))) errs.push('Escape on the book reached the game (the street is not free)');
  // payday
  await a.evaluate(async () => { const pc = window.__pc; pc.S.cal.day = 15; pc.S.paySh = null; const sh = pc.MEM.shiftNo; pc.S.ledger = [[sh, 10, 40, 'call cleared', 'calls'], [sh, 5, 15, 'helped a regular', 'people'], [sh, 5, 0, 'fact', 'learning']]; const j = await import('./juice.js'); window.__pay = 0; });
  await a.evaluate(async () => { const m = await import('./mechb.js'); const p = window.__pc; p.TT().payday() || (window.__notpay = 1); m.MB.ju.payCheck(); });
  if (await a.evaluate(() => window.__notpay)) errs.push('day 15 is not payday');
  const chip = await a.waitForFunction(() => [...document.querySelectorAll('.ackChip')].find((x) => /Payday/.test(x.textContent) && x.getClientRects().length), null, { timeout: 20000 }).catch(() => null);
  const cash0 = await a.evaluate(() => window.__pc.S.cash); if (!chip) errs.push('no payday chip'); else await a.evaluate(() => [...document.querySelectorAll('.ackChip')].find((x) => /Payday/.test(x.textContent) && x.getClientRects().length).click());
  await a.waitForSelector('.paySlip', { timeout: 4000 }).catch(() => errs.push('the payslip did not open'));
  await a.waitForFunction(() => { const t = document.querySelector('.paySlip .pr.tot b'); return t && t.textContent !== '$0' && t.closest('.pr').classList.contains('on'); }, null, { timeout: 8000 }).catch(() => {}); await a.waitForTimeout(500); await a.screenshot({ path: 'tjuice_pay.png' });
  const ps = await a.evaluate(() => ({ rows: [...document.querySelectorAll('.paySlip .pr')].map((r) => r.textContent), cash: window.__pc.S.cash }));
  console.log('slip', JSON.stringify(ps));
  if (!ps.rows.some((r) => /Calls and stops\$40/.test(r))) errs.push('the slip does not itemize calls');
  if (!ps.rows.some((r) => /Certification pay · 2 × \$10\$20/.test(r))) errs.push('the slip does not show certification pay');
  if (!ps.rows.some((r) => /This period\$75/.test(r))) errs.push('the total is wrong');
  if (ps.cash - cash0 !== 20) errs.push('certification pay did not land once: ' + cash0 + ' -> ' + ps.cash);
  await a.click('.paySlip button'); await a.waitForTimeout(200); if (await a.$('.paySlip')) errs.push('Bank it did not close the slip');
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
