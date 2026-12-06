// dialogue plan items 53, 54: with Sound captions on, a sound that matters is named on screen; with Solid text boxes
// on, the dialogue panel is fully opaque
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, cfg: { captions: true, solidBox: true } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); for (let k = 0; k < 6 && !pc.call; k++) pc.dispatchCall(); await new Promise((r) => setTimeout(r, 300)); const cap = document.querySelector('.sndCap'); pc.dialogue([['castillo', 'Solid box check.'], ['narr', 'x']]); await new Promise((r) => setTimeout(r, 700)); const bg = getComputedStyle(document.querySelector('.dlgPanel')).backgroundColor; return { cap: cap && !cap.hidden ? cap.textContent : '', solid: document.body.classList.contains('solidBox'), bg }; });
  console.log(JSON.stringify(r)); const bad = []; if (!/tone/.test(r.cap)) bad.push('no caption for the dispatch tone'); if (!r.solid || !/rgb\(11, 18, 32\)/.test(r.bg)) bad.push('box not solid: ' + r.bg);
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
