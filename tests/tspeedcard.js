// the Speed readout (optimization recs 54, 85, 90, 101, 137-141): with it on, the game keeps drawing without errors (the
// frame probe runs every frame while it shows), and the card gives the frame mix, the cost of each part of the frame,
// memory, storage, what the launch downloaded and the times to the title and the first shift.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 }, cfg: { perf: true } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForFunction(() => { const c = document.getElementById('perfCard'); return c && /ms: sim [\d.]+ · ground/.test(c.textContent) && /first shift \d/.test(c.textContent); }, null, { timeout: 15000 }).catch(() => errs.push('the readout never showed its detail lines'));
  const r = await a.evaluate(() => ({ text: (document.getElementById('perfCard') || {}).textContent || '', fe: window.__pc.FRAME_ERR.slice(0, 2) }));
  console.log(r.text.replace(/\n/g, ' / ')); if (r.fe.length) errs.push('frames threw with the readout on: ' + r.fe[0].slice(0, 160));
  for (const w of ['frames on time', 'sprites', 'cues', 'this launch', 'title']) if (r.text.indexOf(w) < 0) errs.push('the readout has no "' + w + '"');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
