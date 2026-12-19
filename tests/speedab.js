// speed A/B (optimization rule: measure before and after). Serves two built sites gzipped and measures each on the
// same emulated devices, alternating A and B so shared-CPU noise hits both alike.
//   node tests/speedab.js <dirA> <dirB> [profiles: desktop,phone-mid,phone-low] [runs, default 2]   (HOUR=19.5 or 23: dusk or night)
// tools/speedab.sh builds HEAD and the working tree and runs this. Prints a table and writes /tmp/speedab.json.
// Measures: cold load to the start screen, time to first input answered, frame pacing in the first 6 s of a shift and
// after 10 s more, long tasks, JS heap, canvas memory, and the ?probe pass breakdown. REPLAY=1 adds a recorded 60 s
// session of real play (tests/replay.js): its fps, p95 and long tasks.
const { chromium } = require('playwright'); const cp = require('child_process');
const [A, B] = [process.argv[2], process.argv[3]]; const WANT = (process.argv[4] || 'desktop,phone-low').split(','); const RUNS = +(process.argv[5] || 2);
const PROFILES = { desktop: { vp: { width: 1920, height: 1080 }, dpr: 1, mobile: false, cpu: 1, net: null, mem: 8 },
  'phone-mid': { vp: { width: 393, height: 851 }, dpr: 2.75, mobile: true, cpu: 4, net: { latency: 150, down: 9e6 }, mem: 4 },
  'phone-low': { vp: { width: 360, height: 740 }, dpr: 2, mobile: true, cpu: 6, net: { latency: 300, down: 1.6e6 }, mem: 2 } };
const SAVE = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } };
try { cp.execSync('pkill -f gzserve.js'); } catch (e) {}
const srv = [cp.spawn('node', [__dirname + '/gzserve.js', A, '8791']), cp.spawn('node', [__dirname + '/gzserve.js', B, '8792'])];
const frames = (page, ms) => page.evaluate((ms) => new Promise((ok) => { const cm = setInterval(() => { const pc = window.__pc; if (pc && !document.getElementById('modal').hidden) pc.closeModal(); }, 250); setTimeout(() => clearInterval(cm), ms + 100); const t = []; let last = performance.now(); const end = last + ms; const f = (now) => { t.push(now - last); last = now; if (now < end) requestAnimationFrame(f); else { t.shift(); const s = t.slice().sort((a, b) => a - b), mean = t.reduce((a, b) => a + b, 0) / t.length; ok({ fps: +(1000 / mean).toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1), jank: +(t.filter((x) => x > 34).length / t.length * 100).toFixed(1) }); } }; requestAnimationFrame(f); }), ms);
async function one(b, port, pid) {
  const p = PROFILES[pid]; const base = 'http://localhost:' + port + '/academy/'; const r = {};
  const ctx = await b.newContext({ viewport: p.vp, deviceScaleFactor: p.dpr, isMobile: p.mobile, hasTouch: p.mobile });
  await ctx.addInitScript((m) => { try { Object.defineProperty(navigator, 'deviceMemory', { get: () => m }); } catch (e) {} window.__LT = []; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__LT.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true }); } catch (e) {} }, p.mem);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
  const c = await ctx.newCDPSession(page); if (p.cpu > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: p.cpu }); if (p.net) await c.send('Network.emulateNetworkConditions', { offline: false, latency: p.net.latency, downloadThroughput: p.net.down / 8, uploadThroughput: p.net.down / 16 });
  // cold first load to the title screen and to the start screen
  const t0 = Date.now(); await page.goto(base + '?mock', { waitUntil: 'commit' }); 
  await page.waitForFunction(() => [...document.querySelectorAll('.bgGo, #title, #start')].some((e) => !e.hidden && e.offsetParent), null, { timeout: 180000 }).catch(() => {}); r.title = Date.now() - t0;
  // a returning cadet: saved career, start screen, then into a shift
  await page.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), SAVE);
  const t1 = Date.now(); await page.goto(base + '?mock&skiptitle&calm&seed=3'); await page.waitForSelector('#start:not([hidden])', { timeout: 180000 }); r.start = Date.now() - t1;
  await page.click('#stGo'); await page.waitForTimeout(300); await page.click('#mDone').catch(() => {});
  const t2 = Date.now(); await page.waitForFunction(() => window.__pc && window.__pc.W && (!document.getElementById('ld') || document.getElementById('ld').hidden), null, { timeout: 120000 }).catch(() => {}); r.inShift = Date.now() - t2;
  // F4: HOUR=19.5 (dusk, headlights) or HOUR=23 (night, the light layers): the two dearest scenes; clear weather so A and B match
  if (process.env.HOUR) await page.evaluate((hour) => { const pc = window.__pc; const h0 = pc.hourNow(), c0 = pc.clock; let d = (hour - h0) * 60; if (d < 0) d += 1440; pc.setClock(c0 + d); const fx = pc.FX; if (fx) { fx.rain = false; fx.storm = false; fx.fog = 0; fx.drops = []; } }, +process.env.HOUR);
  await page.evaluate(() => { window.__LT = []; try { window.__pc.closeModal(); } catch (e) {} });
  r.first = await frames(page, 6000); await page.waitForTimeout(4000); r.settled = await frames(page, 6000);
  r.lt = await page.evaluate(() => ({ n: window.__LT.length, max: Math.max(0, ...window.__LT) }));
  r.heap = await page.evaluate(() => (performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null));
  r.canvasMB = await page.evaluate(() => { let n = 0; document.querySelectorAll('canvas').forEach((c) => { n += c.width * c.height * 4; }); return +(n / 1048576).toFixed(1); });
  r.q = await page.evaluate(() => { try { const pc = window.__pc; return pc.S.cfg.quality + '/' + (+(pc.DRS.k || 1)).toFixed(2); } catch (e) { return '?'; } });
  // rec 462: REPLAY=1 (or a path) plays a recorded 60 s session (tests/replay/shift60.json) in a fresh seeded shift
  if (process.env.REPLAY) { const RP = require('./replay.js'), file = process.env.REPLAY === '1' ? __dirname + '/replay/shift60.json' : process.env.REPLAY, ses = JSON.parse(require('fs').readFileSync(file, 'utf8'));
    /* the session's own window size (taps on the street are screen positions), with this profile's pixel ratio and CPU */
    const rc = await b.newContext({ viewport: ses.view, deviceScaleFactor: p.dpr }); await rc.addInitScript(() => { window.__LT = []; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__LT.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true }); } catch (e) {} });
    const rp = await rc.newPage(); rp.on('pageerror', (e) => errs.push(e.message.slice(0, 120))); if (p.cpu > 1) await (await rc.newCDPSession(rp)).send('Emulation.setCPUThrottlingRate', { rate: p.cpu });
    await RP.enter(rp, base); await rp.evaluate(() => { window.__LT = []; }); const ms = ses.secs * 1000, fr = frames(rp, ms); const n = await RP.play(rp, ses.events, ms); r.replay = await fr; r.replay.lt = await rp.evaluate(() => window.__LT.length); r.replay.inputs = n; await rc.close(); }
  r.errs = errs.length; await ctx.close(); return r;
}
(async () => { const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }); await new Promise((r) => setTimeout(r, 600)); const out = {};
  for (const pid of WANT) { out[pid] = { A: [], B: [] }; for (let k = 0; k < RUNS; k++) for (const [w, port] of k % 2 ? [['B', 8792], ['A', 8791]] : [['A', 8791], ['B', 8792]]) { try { out[pid][w].push(await one(b, port, pid)); } catch (e) { out[pid][w].push({ fail: e.message.slice(0, 100) }); } } }
  await b.close(); srv.forEach((s) => s.kill()); require('fs').writeFileSync('/tmp/speedab.json', JSON.stringify(out, null, 1));
  const med = (a, f) => { const v = a.map(f).filter((x) => typeof x === 'number').sort((x, y) => x - y); return v.length ? v[Math.floor((v.length - 1) / 2)] : NaN; };
  const ROWS = [['title ms', (r) => r.title], ['start ms', (r) => r.start], ['into shift ms', (r) => r.inShift], ['first 6s fps', (r) => r.first && r.first.fps], ['first p95 ms', (r) => r.first && r.first.p95], ['settled fps', (r) => r.settled && r.settled.fps], ['settled p95 ms', (r) => r.settled && r.settled.p95], ['jank %', (r) => r.settled && r.settled.jank], ['long tasks', (r) => r.lt && r.lt.n], ['heap MB', (r) => r.heap], ['canvas MB', (r) => r.canvasMB], ['replay fps', (r) => r.replay && r.replay.fps], ['replay p95 ms', (r) => r.replay && r.replay.p95], ['replay long tasks', (r) => r.replay && r.replay.lt], ['errors', (r) => r.errs]];
  for (const pid of WANT) { console.log('\n' + pid + '  (median of ' + RUNS + ', A = before, B = after)  quality ' + (out[pid].B[0] || {}).q); ROWS.forEach(([n, f]) => console.log('  ' + n.padEnd(16) + String(med(out[pid].A, f)).padStart(9) + String(med(out[pid].B, f)).padStart(9))); }
})();
