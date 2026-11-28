// a new fact every time (owner's call, 2026-11-28): asking about one lesson over and over, with the same call words
// each time, never repeats a fact until every fact in that lesson has been asked, even when some are answered wrong.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  const r = await a.evaluate(async () => { const L = await import('./learn.js'), S = { seen: {}, miss: {}, log: {}, answered: 0, right: 0 };
    const out = []; for (let les = 0; les < 3; les++) { const total = L.factList([les]).length, got = []; for (let i = 0; i < total; i++) { const q = L.pickFacts(S, [les], 1, { near: 'driver crash vehicle speed road', wide: false })[0]; if (!q) break; got.push(q.fid); L.record(S, q, i % 3 !== 0); }
      out.push({ les, total, asked: got.length, unique: new Set(got).size }); } return out; });
  r.forEach((x) => { if (x.unique !== x.total) fail.push('lesson ' + x.les + ': ' + x.unique + ' different facts in ' + x.asked + ' asks out of ' + x.total); });
  console.log(JSON.stringify(r)); console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
