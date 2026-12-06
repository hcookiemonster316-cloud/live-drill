// dialogue plan items 67, 80: after a miss the right answer's key words are bolded in the explanation (escaped first);
// a deaf caller can be answered in writing, and talking louder costs trust
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8&deaf';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } }))); await a.reload();
  await a.waitForFunction(() => window.__pc && window.__pc.missBold, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc; const h = pc.missBold('Use your <siren> and lights when responding to an emergency call.', 'Siren and emergency lights'); const d = pc.deafNote({ prio: 3, title: 'x' }, 'castillo'); const ch = d && d.find((x) => x[0] === 'choice'); return { h, n: ch ? ch[1].length : 0, w: ch ? ch[1][0].trust : null, l: ch ? ch[1][1].trust : null }; });
  console.log(JSON.stringify(r)); const bad = []; if (!/<b class="missKey">siren<\/b>/i.test(r.h) || !/&lt;/.test(r.h)) bad.push('key words not bolded or not escaped'); if (!/<b class="missKey">emergency<\/b>/.test(r.h)) bad.push('second key word');
  if (r.n !== 2 || r.w !== 1 || r.l !== -1) bad.push('deaf caller choice wrong');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
