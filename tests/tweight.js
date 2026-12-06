// dialogue plan items 24, 61: a plain answer ticks, a choice that changes something plays a rising pair and a short
// buzz, one you can't take back a low final pair and a long buzz
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.addInitScript(() => { window.__vib = []; navigator.vibrate = (p) => { window.__vib.push(p); return true; }; });
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } }))); await a.reload();
  await a.waitForFunction(() => window.__pc && window.__pc.choiceSound, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const f = window.__pc.choiceSound; const k = [f({ t: 'ok' }, false), f({ t: 'x', trust: 1 }, false), f({ t: 'arrest' }, true)]; return { k, vib: window.__vib }; });
  console.log(JSON.stringify(r)); const bad = []; if (r.k.join() !== 'minor,meaning,heavy') bad.push('weights wrong: ' + r.k); if (!(r.vib.length === 2 && r.vib[1] > r.vib[0])) bad.push('buzzes do not scale: ' + JSON.stringify(r.vib));
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
