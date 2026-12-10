// Where a frame's time goes outside the game's own script (X1): traces 4 s of a shift on an emulated device and sums the
// renderer main thread and compositor/GPU work by event name, and counts composited layers and full-screen canvases.
//   node tools/frametrace.js <site dir, default the repo> [profile: phone-low|phone-mid|desktop]
// Emulated (SwiftShader GPU): use it to compare builds and find what grows, not as a real phone's numbers.
const { chromium } = require('playwright'); const cp = require('child_process');
const ROOT = process.argv[2] || require('path').resolve(__dirname, '..'), PID = process.argv[3] || 'phone-low';
const PR = { desktop: { vp: { width: 1920, height: 1080 }, dpr: 1, mobile: false, cpu: 1, mem: 8 }, 'phone-mid': { vp: { width: 393, height: 851 }, dpr: 2.75, mobile: true, cpu: 4, mem: 4 }, 'phone-low': { vp: { width: 360, height: 740 }, dpr: 2, mobile: true, cpu: 6, mem: 2 } }[PID];
const SAVE = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } };
try { cp.execSync('pkill -f "gzserve.js .* 8793"'); } catch (e) {}
const srv = cp.spawn('node', [__dirname + '/../tests/gzserve.js', ROOT, '8793']);
(async () => { await new Promise((r) => setTimeout(r, 500)); const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  const ctx = await b.newContext({ viewport: PR.vp, deviceScaleFactor: PR.dpr, isMobile: PR.mobile, hasTouch: PR.mobile }); await ctx.addInitScript((m) => { try { Object.defineProperty(navigator, 'deviceMemory', { get: () => m }); } catch (e) {} }, PR.mem);
  const page = await ctx.newPage(); const U = 'http://localhost:8793/academy/?mock&skiptitle&calm&seed=3';
  await page.goto(U); await page.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), SAVE); await page.reload(); await page.waitForSelector('#start:not([hidden])', { timeout: 120000 });
  await page.click('#stGo'); await page.waitForTimeout(300); await page.click('#mDone').catch(() => {}); await page.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
  const c = await ctx.newCDPSession(page); if (PR.cpu > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: PR.cpu });
  await page.evaluate(() => window.__pc.closeModal()); await page.waitForTimeout(12000); // let auto-adjust settle
  let layers = 0, LAY = []; await c.send('LayerTree.enable'); c.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) { const L = e.layers.filter((l) => l.drawsContent); layers = L.length; LAY = L.map((l) => Math.round(l.width) + 'x' + Math.round(l.height) + (l.nodeId ? '#' + l.backendNodeId : '#b' + l.backendNodeId)); } });
  const ev = []; c.on('Tracing.dataCollected', (d) => ev.push(...d.value));
  await c.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,toplevel,viz,gpu,cc', transferMode: 'ReportEvents' });
  const f0 = await page.evaluate(() => window.__pc.PT ? 0 : 0); const t0 = Date.now(); await page.waitForTimeout(4000);
  const done = new Promise((r) => c.once('Tracing.tracingComplete', r)); await c.send('Tracing.end'); await done; const secs = (Date.now() - t0) / 1000;
  const fps = await page.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); const f = () => { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else ok(+(n / 2).toFixed(1)); }; requestAnimationFrame(f); }));
  const canv = await page.evaluate(() => [...document.querySelectorAll('canvas')].filter((x) => x.offsetParent && x.getBoundingClientRect().width >= innerWidth * .9).length);
  // the renderer's main thread: find it by the most FunctionCall time
  const byT = {}; for (const e of ev) if (e.ph === 'X' && e.dur) { const k = e.pid + ':' + e.tid; (byT[k] = byT[k] || {})[e.name] = ((byT[k] || {})[e.name] || 0) + e.dur; }
  const main = Object.entries(byT).sort((a, b2) => (b2[1].FunctionCall || 0) - (a[1].FunctionCall || 0))[0];
  const tot = {}; for (const [k, m] of Object.entries(byT)) for (const [n, d] of Object.entries(m)) tot[n] = (tot[n] || 0) + d;
  const pick = (m, names) => names.map((n) => n + ' ' + ((m[n] || 0) / 1000 / secs / Math.max(fps, 1)).toFixed(2)).join(' · ');
  console.log(PID + ': ' + fps + ' fps, composited layers drawing content ' + layers + ', full-screen canvases ' + canv);
  const ids = [...new Set(LAY.map((x) => +x.split('#b')[1]).filter(Boolean))]; const names = {}; await c.send('DOM.getDocument', { depth: -1 }); for (const id of ids) { try { const r = await c.send('DOM.describeNode', { backendNodeId: id }); const n = r.node; const at = {}; for (let i = 0; i < (n.attributes || []).length; i += 2) at[n.attributes[i]] = n.attributes[i + 1]; names[id] = n.localName + (at.id ? '#' + at.id : '') + (at.class ? '.' + at.class.split(' ')[0] : ''); } catch (e) {} }
  console.log('layers: ' + LAY.map((x) => { const id = +x.split('#b')[1]; return x.split('#')[0] + ' ' + (names[id] || '?'); }).join(' | '));
  console.log('main thread ms a frame: ' + pick(main[1], ['FunctionCall', 'v8.callFunction', 'RunTask', 'UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'Layerize', 'Commit', 'ProxyMain::BeginMainFrame::commit', 'ThreadProxy::BeginMainFrame::commit']));
  const top = Object.entries(tot).filter(([n]) => !/^(ThreadControllerImpl|RunTask|TaskQueueManager|ThreadPool|SequenceManager|MessageLoop)/.test(n)).sort((a, b2) => b2[1] - a[1]).slice(0, 14).map(([n, d]) => n + ' ' + (d / 1000 / secs / Math.max(fps, 1)).toFixed(2)).join('\n  ');
  console.log('all threads, top events (ms a frame):\n  ' + top);
  await b.close(); srv.kill(); })();
