// dialogue plan item 36: a partner you upset says a cool hello at the next shift while their trust is low, and a line
// that closes it out once it's back up; dispatch goes curt after two bad grades and warm after two good ones
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForFunction(() => window.__pc && window.__pc.PART && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S; S.pmem = { walsh: { t: 30, log: [] } }; const cool = pc.PART.moodLine('walsh'); S.pmem.walsh.t = 50; const mid = pc.PART.moodLine('walsh'); S.pmem.walsh.t = 60; const mend = pc.PART.moodLine('walsh'), after = pc.PART.moodLine('walsh'); return { cool, mid, mend, after }; });
  console.log(JSON.stringify(r)); const bad = []; if (!r.cool) bad.push('no cool line'); if (r.mid) bad.push('mended too early'); if (!/good|fine|earned/i.test(r.mend || '')) bad.push('no mend line'); if (r.after) bad.push('mend repeated');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
