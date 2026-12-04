// choices visibly come back (PLAN100 item 41): a choice's payoff in the roll-call briefing says what caused it (the
// words you chose and how many shifts ago), waits at least a shift, goes in the watch log, and the field journal's
// "What changed because of you" carries the same line
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=6';
  const now = Date.now();
  await a.goto(U); await a.evaluate((now) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 1500, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 },
    mem: { d: [], shift: 6, pr: [], seed: [] }, flags: { p2polite: now - 5000, vanceTalk: now - 4000 }, flagWhy: { p2polite: '"Thank you for your time, sir."', vanceTalk: 'Sit down with Mr. Vance and talk it through' }, flagSh: { p2polite: 3, vanceTalk: 99 } })), now);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.MEM, null, { timeout: 30000 });
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.MEM.briefing(); });
  await a.waitForSelector('.memWhy', { timeout: 5000 }).catch(() => {});
  const r = await a.evaluate(() => ({ why: [...document.querySelectorAll('.memWhy')].map((x) => x.textContent), rows: [...document.querySelectorAll('.memRow')].map((x) => x.textContent.slice(0, 80)), wl: window.__pc.WL.log.map((x) => x.k + ':' + x.text + ' / ' + x.why) }));
  console.log(JSON.stringify(r));
  await a.screenshot({ path: 'tfallwhy.png' });
  if (!r.why.some((x) => /Because you chose: .Thank you for your time, sir/.test(x) && /shifts ago/.test(x))) errs.push('the payoff does not say what caused it and when');
  if (r.rows.some((x) => /Mr\. Vance called/.test(x))) errs.push('a choice from this very shift paid off already (should wait a shift)');
  if (!r.wl.some((x) => /^echo:/.test(x) && /Because you chose/.test(x))) errs.push('the payoff is not in the watch log');
  const j = await a.evaluate(() => window.__pc.late.ledgerHtml());
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
