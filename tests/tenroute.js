// covers academy/game.js (goTo's short route to a call, the call's arrival, the en-route resume): Polish30's phone run
// had 90-165 s drives to a call with nothing on screen. A call the car can't quite reach now parks you at the curb and
// walks you up, and as close as you can stand counts as there; a route to the call that something else cleared (a
// pause, a tip, a story beat) picks back up. On an iPhone 13, five calls placed inside buildings 3-4 tiles off the road
// each open the arrival ring after one tap on Respond, and a drive whose route is wiped mid-way still arrives.
const { chromium, devices } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch(); const a = await (await b.newContext(devices['iPhone 13'])).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  const one = async (k, wipe) => { await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=' + (20 + k) + '&calm');
    const t = await a.evaluate((k) => { const pc = window.__pc, W0 = pc.W, N = W0.N || 143, at = (x, y) => W0.at(x, y), road = (x, y) => at(x, y) === 1; if (pc.curCall) pc.dropCall(); let c = null;
      for (let i = 0; i < 40 && !c; i++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit && x.kind !== 'hq') c = x; else if (x) pc.dropCall(); } if (!c) return null;
      const spots = []; for (let y = 5; y < N - 5; y++) for (let x = 5; x < N - 5; x++) { if (road(x, y) || W0.walkable(x, y)) continue; let dm = 9; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (road(x + dx, y + dy)) dm = Math.min(dm, Math.hypot(dx, dy)); if (dm >= 2.8 && dm < 4) spots.push([x, y]); }
      const sp = spots[(k * 37) % spots.length]; c.x = sp[0] + .5; c.y = sp[1] + .5; let st = null;
      for (let i = 0; i < 2000 && !st; i++) { const x = Math.floor(Math.random() * N), y = Math.floor(Math.random() * N), d = Math.hypot(x - c.x, y - c.y); if (road(x, y) && d > 12 && d < 24) st = [x, y]; }
      pc.P.x = st[0] + .5; pc.P.y = st[1] + .5; pc.P.inCar = true; pc.P.path = []; document.getElementById('ccGo').click(); return { title: c.title, at: sp }; }, k);
    if (!t) { errs.push('no call ' + k); return; }
    let out = null; for (let s = 0; s < 120 && !out; s++) { await a.evaluate(() => new Promise((r) => { let n = 0; const f = () => (++n >= 15 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }));
      if (wipe && s === 3) await a.evaluate(() => { const P = window.__pc.P; P.path = []; P.onArrive = null; }); // something else cleared the route mid-drive
      out = await a.evaluate(() => document.body.classList.contains('ringOn') || !document.getElementById('dlg').hidden ? 'arrived' : null); }
    const st = await a.evaluate(() => { const pc = window.__pc, c = pc.curCall; return c ? { d: +Math.hypot(c.x - pc.P.x, c.y - pc.P.y).toFixed(1), car: pc.P.inCar, path: pc.P.path.length } : null; });
    console.log(k, wipe ? 'wiped' : '', t.title, JSON.stringify(t.at), out || 'STALLED', JSON.stringify(st)); if (!out) errs.push('stalled on the way to ' + t.title + ' ' + JSON.stringify(st)); };
  for (let k = 0; k < 5; k++) await one(k, false);
  await one(5, true); await one(6, true);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
