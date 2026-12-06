// dialogue plan item 110: things you said on patrol (good choices, in quotes) are kept, and graduation reads back three
// of them: the first, one from the middle and the latest
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=6';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } }))); await a.reload(); await a.waitForFunction(() => window.__pc && window.__pc.FIN && window.__pc.S, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc; pc.S.yourLines = [{ t: 'First thing I ever said', who: 'Ruth', sh: 1 }, { t: 'Something in the middle', who: 'Gus', sh: 5 }, { t: 'A filler line', who: '', sh: 6 }, { t: 'The last thing I said', who: 'Bea', sh: 9 }];
    const h = pc.FIN.ending({ right: 9, n: 10 }).html; return { has: /In your own words/.test(h), first: /First thing I ever said/.test(h), last: /The last thing I said/.test(h), n: (h.match(/memList words/g) || []).length }; });
  console.log(JSON.stringify(r)); const bad = []; if (!r.has || !r.first || !r.last) bad.push('graduation does not read back your words');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
