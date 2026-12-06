// dialogue plan items 59, 60: a reward travels to the meter it fills: a spark leaves the answer and lands on the
// mastery star, which pulses
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); const from = document.createElement('div'); from.style.cssText = 'position:fixed;left:400px;top:500px;width:100px;height:40px'; document.body.appendChild(from); const to = document.getElementById('hMast'); const vis = to && to.getBoundingClientRect().width > 0;
    pc.flySpark(from, to); await new Promise((r) => setTimeout(r, 100)); const mid = !!document.querySelector('.flySpark'); await new Promise((r) => setTimeout(r, 650)); return { vis, mid, gone: !document.querySelector('.flySpark'), hit: to && to.classList.contains('sparkHit') }; });
  console.log(JSON.stringify(r)); const bad = []; if (r.vis && (!r.mid || !r.gone || !r.hit)) bad.push('spark did not fly and land'); if (!r.vis) console.log('(mastery star hidden in this layout; skipped)');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
