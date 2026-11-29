// Load test (owner's call, 2026-11-28: "stress test the server to see if it can handle 60 players with no change in
// performance"). Starts tools/mockserver.js, opens one real game in Chromium with ?mock=net, and adds light bots that
// behave like players on the same district and shift: they join, move every ~0.9 s near the player (the rate the game
// itself uses once a district is busy), heartbeat, and now and then ask for backup or key the radio. At 1, 20, 40 and
// 60 players it measures the real client: frame times, main-thread JavaScript per frame, memory, the bytes it receives
// and how many other cadets it shows. Prints a table and writes tools/out/loadtest.json.
//   node tools/loadtest.js [port]
const { chromium } = require(require.resolve('playwright', { paths: [__dirname + '/../tests', __dirname + '/..'] }));
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const PORT = +(process.argv[2] || 8799), BASE = 'http://localhost:' + PORT;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const post = (o) => fetch(BASE + '/__db/w', { method: 'POST', body: JSON.stringify(o) }).catch(() => {});
(async () => {
  const srv = spawn('node', [path.join(__dirname, 'mockserver.js'), String(PORT)], { stdio: 'ignore' }); await sleep(800);
  await fetch(BASE + '/__db/reset');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); const a = await ctx.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(BASE + '/academy/?mock=net&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 2500, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: {}, tale: 'sedan' })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(4000); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  const me = await a.evaluate((SPREAD) => ({ x: window.__pc.P.x, y: window.__pc.P.y, did: window.__pc.W.did, sh: window.__pc.S.shift, walk: window.__pc.W.walk.filter((t) => SPREAD || Math.hypot(t[0] - window.__pc.P.x, t[1] - window.__pc.P.y) < 14) }), !!process.env.SPREAD); // SPREAD=1: bots roam the whole district, as real players would; default: all of them crowd around you (the worst case)
  const bots = []; let live = true;
  function addBot(i) { const id = 'bot' + String(i).padStart(2, '0'), p = 'mmo/' + me.did + '/' + me.sh + '/p/' + id, t0 = me.walk[(i * 37) % me.walk.length] || [me.x, me.y]; const bot = { id, p, x: t0[0] + .5, y: t0[1] + .5, tx: 0, ty: 0 };
    post({ op: 'set', p, v: { s: me.sh, u: 'patrol', n: -1, c: (1 + (i % 4)) + '-Bot-' + i, x: bot.x, y: bot.y, v: 0, d: 0, st: 'patrol', r: 'Cadet · Rank ' + (1 + i % 9), t: { '.sv': 'timestamp' } } }); bots.push(bot); }
  // every bot moves on its own ~0.9 s clock, toward a random sidewalk tile near the player
  (async function drive() { while (live) { const now = Date.now(); for (const bt of bots) { if ((bt.next || 0) > now) continue; bt.next = now + 800 + Math.random() * 250; if (!bt.tx || Math.hypot(bt.tx - bt.x, bt.ty - bt.y) < .5) { const t = me.walk[(Math.random() * me.walk.length) | 0]; bt.tx = t[0] + .5; bt.ty = t[1] + .5; } const dx = bt.tx - bt.x, dy = bt.ty - bt.y, d = Math.hypot(dx, dy) || 1; bt.x += dx / d * Math.min(d, 1.2); bt.y += dy / d * Math.min(d, 1.2);
    const up = { x: Math.round(bt.x * 10) / 10, y: Math.round(bt.y * 10) / 10, v: 0, d: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3), t: { '.sv': 'timestamp' } }; if (Math.random() < .01) up.q = { k: (Math.random() * 9) | 0, t: { '.sv': 'timestamp' } }; post({ op: 'update', p: bt.p, v: up }); } await sleep(50); } })();
  const measure = () => a.evaluate(() => new Promise(async (ok) => { const pc = window.__pc, ts = pc.W.walk; let last = performance.now(), f = [], i = 0, lt = 0; const po = new PerformanceObserver((l) => { l.getEntries().forEach((e) => { lt += e.duration; }); }); try { po.observe({ entryTypes: ['longtask'] }); } catch (e) {}
    const step = (now) => { f.push(now - last); last = now; if (i++ % 90 === 0) { const t = ts[(Math.random() * ts.length) | 0]; if (Math.hypot(t[0] - pc.P.x, t[1] - pc.P.y) < 12) try { pc.goTo(t[0] + .5, t[1] + .5); } catch (e) {} } if (f.length < 600) requestAnimationFrame(step); else { po.disconnect(); const s = f.slice().sort((x, y) => x - y); ok({ avg: +(f.reduce((x, y) => x + y, 0) / f.length).toFixed(2), p95: +s[Math.floor(s.length * .95)].toFixed(1), p99: +s[Math.floor(s.length * .99)].toFixed(1), longTaskMs: Math.round(lt), heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, shown: Object.keys(pc.others).length }); } };
    requestAnimationFrame(step); }));
  const cdp = await ctx.newCDPSession(a); await cdp.send('Profiler.enable');
  const rows = [];
  for (const n of [1, 20, 40, 60]) { while (bots.length < n - 1) addBot(bots.length + 1); await sleep(6000); // let the presence settle
    const s0 = await (await fetch(BASE + '/__db/stats')).json(); await cdp.send('Profiler.start'); const t0 = Date.now(); const m = await measure(); const { profile } = await cdp.send('Profiler.stop'); const secs = (Date.now() - t0) / 1000;
    let js = 0; const dt = profile.timeDeltas, byId = new Map(profile.nodes.map((x) => [x.id, x])); profile.samples.forEach((id, i) => { const nd = byId.get(id); if (nd && nd.callFrame.url && /academy|db\.js/.test(nd.callFrame.url)) js += dt[i] || 0; }); // time in the game's own scripts
    if (process.env.PROF) { const self = new Map(); profile.samples.forEach((id, i) => { const nd = byId.get(id); if (!nd) return; const k = (nd.callFrame.functionName || '(anon)') + ' ' + (nd.callFrame.url || '').split('/').pop() + ':' + nd.callFrame.lineNumber; self.set(k, (self.get(k) || 0) + (dt[i] || 0)); }); console.log('  top at ' + n + ': ' + [...self.entries()].filter(([k]) => !/^\((program|idle)\)/.test(k)).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, v]) => (v / 1000).toFixed(0) + 'ms ' + k).join(' | ')); }
    const s1 = await (await fetch(BASE + '/__db/stats')).json();
    rows.push(Object.assign({ players: n }, m, { jsMsPerFrame: +(js / 1000 / 600).toFixed(2), serverWritesPerSec: +((s1.writes - s0.writes) / secs).toFixed(1), kbPerSecToClients: +((s1.bytesOut - s0.bytesOut) / 1024 / secs).toFixed(1), listeners: s1.subs }));
    console.log(JSON.stringify(rows[rows.length - 1])); }
  live = false; await b.close(); srv.kill();
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'out', 'loadtest.json'), JSON.stringify({ when: new Date().toISOString(), rows, errors: errs.slice(0, 10) }, null, 1));
  console.log(errs.length ? 'page errors: ' + errs.slice(0, 5).join(' / ') : 'no page errors'); process.exit(0);
})();
