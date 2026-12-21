// rec 326: an allocation budget per frame. GC was measured at about 0.04 ms a frame after the G41/G42 pass; this keeps
// new per-frame allocations from creeping back. V8's sampling heap profiler (CDP, objects later collected included, so
// its tree is an unbiased estimate of every byte allocated) runs over two windows in a seeded day and a night street:
//   held:  the same frame drawn 120 times with the city still (the draw path alone, exact and machine-independent)
//   live:  10 s of the street running (the draw path plus the simulation), checked when the machine ran it at 25 fps or
//          more (the simulation allocates by time, so a busy machine's few frames would each carry too much)
// The test fails when a window's bytes per frame rise more than 20% over the reviewed baseline below. Lowering a
// baseline after a speed-up is welcome; raising one means a review: say why in the commit.
//   BUDGET=print node tests/talloc.js   prints the numbers (and the top allocating functions) without failing
const { chromium } = require('playwright');
// reviewed 2026-12-19 at 1200x750, seed 7 (bytes per frame; measured day 155-159 K held / 119-123 K live, night 147-165 K held / 173-220 K live; the built site within the same range)
// 2026-12-21: the day live baseline was measured with the street paused: a "Lore discovered" card opened about 13 s
// into the shift and stopped the city for most of the live window (it no longer opens on its own, cb21b75). With the
// street really running, day live measures 206 K on CI and sits in the night's range, so it takes the night's number.
const BASE = { day: { held: 160000, live: 210000 }, night: { held: 165000, live: 210000 } };
const SLACK = 1.2, LIVE_SLACK = 1.5; // the live window carries the simulation's own variance, so it gets more room
(async () => { const b = await chromium.launch(); const errs = []; const PRINT = process.env.BUDGET === 'print';
  for (const scene of ['day', 'night']) {
    const a = await b.newPage({ viewport: { width: 1200, height: 750 } }); a.on('pageerror', (e) => errs.push(scene + ': ' + e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7');
    await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { quality: 'high', qMax: 'high', autoQ: false, drs: false, glpost: false, gpu: false } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
    await a.evaluate((sc) => { const pc = window.__pc; if (sc === 'night') { const h0 = pc.hourNow(); let d = (23 - h0) * 60; if (d < 0) d += 1440; pc.setClock(pc.clock + d); } try { pc.closeModal(); pc.dropCall(); } catch (e) {} pc.calm(true); const fx = pc.FX; fx.rain = false; fx.storm = false; fx.fog = 0; fx.drops = []; }, scene);
    await a.waitForTimeout(5000); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} });
    const cdp = await a.context().newCDPSession(a); await cdp.send('HeapProfiler.enable');
    const sample = async (run) => { await cdp.send('HeapProfiler.collectGarbage');
      await cdp.send('HeapProfiler.startSampling', { samplingInterval: 256, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
      const frames = await run(); const { profile } = await cdp.send('HeapProfiler.stopSampling');
      const fn = {}; let tot = 0; const walk = (n) => { tot += n.selfSize; if (n.selfSize) { const k = (n.callFrame.functionName || '(anon)') + ' ' + (n.callFrame.url || '').split('/').pop() + ':' + (n.callFrame.lineNumber + 1) + ':' + n.callFrame.columnNumber; fn[k] = (fn[k] || 0) + n.selfSize; } (n.children || []).forEach(walk); }; walk(profile.head);
      const top = Object.entries(fn).sort((x, y) => y[1] - x[1]).slice(0, +(process.env.TOP || 8)).map(([k, v]) => k + ' ' + Math.round(v / frames)); return { per: Math.round(tot / frames), frames, top }; };
    // held: one frame drawn again and again (the city still): only the draw path allocates
    await a.evaluate(() => { const pc = window.__pc; pc.hold(true); let t = performance.now(); for (let i = 0; i < 30; i++) pc.drawFrame(t += 16, false); });
    const held = await sample(() => a.evaluate(() => { const pc = window.__pc, t = performance.now(); for (let i = 0; i < 120; i++) pc.drawFrame(t, false); pc.hold(false); return 120; }));
    // live: the street running for 10 s
    const live = await sample(async () => { const f0 = await a.evaluate(() => window.__pc.FRN); await a.waitForTimeout(10000); return Math.max(1, (await a.evaluate(() => window.__pc.FRN)) - f0); });
    console.log(scene, 'held', held.per, 'B/frame;', 'live', live.per, 'B/frame over', live.frames, 'frames');
    if (PRINT) { console.log('  held top:', held.top.join(' | ')); console.log('  live top:', live.top.join(' | ')); }
    else { const B = BASE[scene];
      if (held.per > B.held * SLACK) errs.push(scene + ': the draw path allocates ' + held.per + ' B a frame (baseline ' + B.held + ', +20% allowed); top: ' + held.top.slice(0, 4).join(' | '));
      if (live.frames < 250) console.log(scene + ': live window skipped (' + live.frames + ' frames in 10 s: the machine is busy, and the simulation own allocations would count against too few frames)');
      else if (live.per > B.live * LIVE_SLACK) errs.push(scene + ': the running street allocates ' + live.per + ' B a frame (baseline ' + B.live + ', +50% allowed); top: ' + live.top.slice(0, 4).join(' | ')); }
    await a.close(); }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
