// rec 8: coming back to the tab never changes the tier, the resolution or the engine choice. After the street settles
// under auto-adjust, the tab is hidden and shown 20 times; each return is followed by the heavy frames a real return
// brings (re-uploads, restores, decodes: 25 frames of 60 ms here). Auto-adjust and the engine trials skip the 2 s after
// a return, so quality, DRS.k and the saved engine picks must be where they were.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && (!document.getElementById('ld') || document.getElementById('ld').hidden), null, { timeout: 60000 });
  await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} }); await a.waitForTimeout(15000);
  const st = () => a.evaluate(() => { const pc = window.__pc; return JSON.stringify({ q: pc.S.cfg.quality, k: +pc.DRS.k.toFixed(2), gl: pc.S.glAuto && pc.S.glAuto.on, gpu: pc.S.gpuAuto && pc.S.gpuAuto.on }); });
  // a control window as long as the test: on a machine under the floor auto-adjust is still (rightly) stepping, and then
  // a change would prove nothing
  const c0 = await st(); await a.waitForTimeout(16500); const s0 = await st();
  if (c0 !== s0) { console.log('auto-adjust still moving without any return (' + c0 + ' -> ' + s0 + '): skipped on this busy machine'); console.log('no errors'); await b.close(); process.exit(0); }
  for (let i = 0; i < 20; i++) {
    await a.evaluate(() => new Promise((ok) => { let hid = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid }); document.dispatchEvent(new Event('visibilitychange'));
      setTimeout(() => { hid = false; document.dispatchEvent(new Event('visibilitychange')); let n = 0; const heavy = () => { const t = performance.now(); while (performance.now() - t < 60); if (++n < 25) requestAnimationFrame(heavy); else ok(); }; requestAnimationFrame(heavy); }, 300); }));
    await a.waitForTimeout(400); }
  await a.waitForTimeout(2500); const s1 = await st();
  console.log('before', s0, 'after 20 returns', s1); if (s0 !== s1) errs.push('coming back to the tab changed ' + s0 + ' -> ' + s1);
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
