// the frame-rate floor (owner's call, 2026-12-01): every setting holds a steady 30 fps. On a slow machine (the main
// thread slowed 4x here) a game started on High with auto-adjust on lowers resolution and then the tier until it
// settles at 30 fps or better, and says so; it never sits under the floor with a step left to take
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 760 } }); const a = await ctx.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'night', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 }, cfg: { quality: 'high', qMax: 'high', autoQ: true } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(2000);
  const clear = () => a.evaluate(() => { const pc = window.__pc; try { pc.closeModal(); pc.dropCall(); } catch (e) {} document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  const cdp = await ctx.newCDPSession(a); await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.SLOW || 4) });
  await a.evaluate(() => { window.__ft = []; let l = performance.now(); const f = (t) => { window.__ft.push([t, t - l]); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await a.keyboard.down('ArrowUp'); for (let i = 0; i < 45; i++) { await a.waitForTimeout(1000); if (i % 4 === 0) await clear(); await a.keyboard.press(i % 2 ? 'ArrowLeft' : 'ArrowRight'); } await a.keyboard.up('ArrowUp');
  const r = await a.evaluate(() => { const F = window.__ft, t1 = F[F.length - 1][0], med = (lo, hi) => { const x = F.filter(([t]) => t > t1 - hi && t <= t1 - lo).map(([, d]) => d).sort((p, q) => p - q); return x.length ? +x[x.length >> 1].toFixed(1) : 0; };
    return { start: med(35000, 45000), end: med(0, 8000), q: window.__pc.S.cfg.quality, w: document.getElementById('view').width, k: window.__pc.DRS.k }; });
  console.log('frame time: first 10 s', r.start, 'ms, last 8 s', r.end, 'ms; quality', r.q, '| canvas', r.w, 'px');
  if (r.end > 34 && !(r.q === 'low' && r.k <= .31)) errs.push('under 30 fps with steps still left to take (' + r.end + ' ms a frame, quality ' + r.q + ', resolution step ' + r.k + ')');
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
