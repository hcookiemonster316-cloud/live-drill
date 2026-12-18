// rec 4: a browser that caps animation frames at 30 Hz (Chrome's Energy Saver, some OS power modes) is recognised, not
// fought: auto-adjust holds the resolution and the tier, and the Speed readout says "capped by the browser". The cap is
// emulated by an init script that hands each animation-frame callback to every second real frame.
// rec 3 rides along: battery saver on a 60 Hz screen draws every second refresh at an even beat.
const { chromium } = require('playwright');
const CAP = `(() => { const raf = window.requestAnimationFrame.bind(window); let q = [], odd = 0; const pump = (t) => { odd ^= 1; if (odd) { const r = q; q = []; r.forEach((f) => { try { f(t); } catch (e) { setTimeout(() => { throw e; }); } }); } raf(pump); }; raf(pump); window.requestAnimationFrame = (f) => { q.push(f); return q.length; }; window.cancelAnimationFrame = () => {}; })();`;
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 800, height: 500 } }); await ctx.addInitScript(CAP); /* small: the frame's script stays light even on a busy runner */ const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4&perf');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { quality: 'low', qMax: 'high', autoQ: true, perf: true } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
  await a.waitForFunction(() => window.__pc.DRS.capped, null, { timeout: 45000 }).catch(() => errs.push('the 30 Hz browser cap was not recognised (hz ' + 0 + ')'));
  const q0 = await a.evaluate(() => ({ q: window.__pc.S.cfg.quality, k: window.__pc.DRS.k }));
  for (let i = 0; i < 25; i++) { await a.waitForTimeout(1000); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} }); }
  const r = await a.evaluate(() => ({ q: window.__pc.S.cfg.quality, k: window.__pc.DRS.k, hz: window.__pc.DRS.hz, card: (document.getElementById('perfCard') || {}).textContent || '' }));
  console.log('capped: quality', q0.q, '->', r.q, '| resolution', q0.k, '->', r.k, '| hz', r.hz, '|', r.card.split('\n')[0]);
  if (r.q !== q0.q || r.k !== q0.k) errs.push('auto-adjust changed quality or resolution under a browser cap');
  if (!/capped by the browser/.test(r.card)) errs.push('the Speed readout does not say "capped by the browser"');
  await ctx.close();
  // battery saver at 60 Hz: every second refresh, evenly (rec 3)
  const c2 = await b.newContext({ viewport: { width: 1000, height: 640 } }); const p = await c2.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4');
  await p.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { quality: 'low', saver: true, drs: false } })));
  await p.reload(); await p.waitForSelector('#start:not([hidden])'); await p.click('#stGo'); await p.click('#mDone').catch(() => {});
  await p.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 }); await p.waitForTimeout(2000);
  const sv = await p.evaluate(() => new Promise((ok) => { const pc = window.__pc, f0 = pc.FRN; let n = 0; const t0 = performance.now(); const f = () => { n++; if (n < 120) requestAnimationFrame(f); else ok({ raf: n, ms: performance.now() - t0, frames: pc.FRN - f0, hz: pc.DRS.hz }); }; requestAnimationFrame(f); }));
  console.log('saver: ' + sv.frames + ' game frames in ' + sv.raf + ' refreshes (hz ' + sv.hz + ')');
  if (sv.hz && sv.hz > 14 && sv.hz < 18 && Math.abs(sv.frames - sv.raf / 2) > 3) errs.push('battery saver at 60 Hz did not draw every second refresh (' + sv.frames + ' of ' + sv.raf + ')');
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
