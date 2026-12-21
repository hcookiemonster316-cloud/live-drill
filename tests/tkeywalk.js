// walking on the keys (desktop rec 31, game.js keyWalk): W+D held walks straight down a sidewalk that runs up and right,
// in the middle of the lane, never stepping off it; speed builds over about 120 ms; releasing stops within about 90 ms
// (plus a frame); W alone walks the screen-up diagonal without a hop-and-stop rhythm; no path search runs while walking.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false } }, '&seed=7&calm');
  // a sidewalk run of 7 tiles along -y, out of the car
  const start = await a.evaluate(() => { const pc = window.__pc, W = pc.W, T = { WALK: 2 }, P = pc.P; /* world.js T.WALK */ if (P.inCar && pc.exitCar) pc.exitCar(); P.inCar = false; P.path.length = 0;
    const N = W.N || 140; let best = null; for (let y = 10; y < N - 2 && !best; y++) for (let x = 2; x < N - 2; x++) { let ok = true; for (let k = 0; k < 8; k++) if (W.at(x, y - k) !== T.WALK || !W.walkable(x, y - k)) { ok = false; break; } if (ok && Math.hypot(x - P.x, y - P.y) < 60) { best = [x, y]; break; } }
    if (!best) return null; P.x = best[0] + .5; P.y = best[1] + .5; return best; });
  if (!start) { errs.push('no straight sidewalk found'); } else {
    const quiet = () => a.evaluate(() => { document.querySelectorAll('.lorePop [data-a="ok"]').forEach((x) => x.click()); document.querySelectorAll('.lorePop').forEach((x) => x.remove()); window.__pc.calm && window.__pc.calm(true); });
    await a.evaluate(() => { new MutationObserver(() => { const b = document.querySelector('.lorePop [data-a="ok"]'); if (b) b.click(); }).observe(document.body, { childList: true, subtree: true }); }); /* a lore card that pops mid-walk is closed the way a player would */
    await a.waitForTimeout(1500); await quiet(); await a.waitForTimeout(600); await quiet(); await a.evaluate(() => { window.__kw = []; addEventListener('keyup', () => { window.__kup = performance.now(); }); const f = () => { const P = window.__pc.P; window.__kw.push([performance.now(), P.x, P.y, window.__pc.KW.v, window.__pc.W.at(Math.floor(P.x), Math.floor(P.y))]); if (window.__kw.length < 600 && window.__kwTok === 1) requestAnimationFrame(f); }; window.__kwTok = 1; requestAnimationFrame(f); });
    for (let k = 0; k < 10 && !(await a.evaluate(() => !window.__pc.dbg().paused && !document.querySelector('.lorePop'))); k++) { await quiet(); await a.waitForTimeout(500); } /* the street is live before a key goes down */ console.log('before the walk, open: ' + JSON.stringify(await a.evaluate(() => [window.__pc.LAYERS.stack(), window.__pc.P.inCar, window.__pc.KW]))); await a.keyboard.down('w'); await a.keyboard.down('d'); const tDown = await a.evaluate(() => performance.now()); await a.waitForTimeout(600); if (process.env.DBG) console.log('mid walk: ' + JSON.stringify(await a.evaluate(() => [window.__pc.KW, window.__pc.P.x, window.__pc.P.y, window.__pc.LAYERS.stack()]))); await a.waitForTimeout(700);
    await a.keyboard.up('d'); await a.keyboard.up('w'); await a.waitForTimeout(500); const tUp = await a.evaluate(() => window.__kup);
    const r = await a.evaluate(([t0, t1, x0, T]) => { const k = window.__kw, walk = 2; const during = k.filter((s) => s[0] >= t0 && s[0] <= t1 + 5), after = k.filter((s) => s[0] > t1);
      const xs = during.filter((s) => s[0] > t0 + 350).map((s) => s[1]), offLane = Math.max(...xs.map((x) => Math.abs(x - (x0 + .5)))), offWalk = k.filter((s) => s[0] >= t0).filter((s) => s[4] !== walk).length;
      const full = during.find((s) => s[3] > 0 && during.length && s[3] >= Math.max(...during.map((q) => q[3])) * .99); const stopI = after.findIndex((s) => s[3] === 0), stop = stopI >= 0 ? after[stopI] : null;
      let back = 0; for (let i = 1; i < during.length; i++) if (during[i][2] > during[i - 1][2] + 1e-6) back++;
      return { xs: during.map((s) => +(s[1] - x0).toFixed(3) + '@' + Math.round(s[0] - t0)).join(' '), frames: during.length, dy: during.length ? during[0][2] - during[during.length - 1][2] : 0, offLane, offWalk, back, rampMs: full ? Math.round(full[0] - t0) : null, stopMs: stop ? Math.round(stop[0] - t1) : null, stopFrames: stopI }; /* the game steps at most 50 ms a frame: a slow headless frame rate stretches the 90 ms ramp, so frames are what count */ }, [tDown, tUp, start[0]]);
    console.log('W+D on a sidewalk: ' + JSON.stringify(r));
    if (r.dy < 1.5) errs.push('W+D barely moved (' + r.dy.toFixed(2) + ' tiles in 1.3 s)'); if (r.offLane > .08) errs.push('drifted ' + r.offLane.toFixed(2) + ' tiles off the lane'); if (r.offWalk) errs.push('stepped off the sidewalk on ' + r.offWalk + ' frames');
    if (r.back) errs.push('walked backwards on ' + r.back + ' frames'); if (r.stopFrames < 0 || (r.stopFrames > 3 && r.stopMs > 130)) errs.push('took ' + r.stopFrames + ' frames (' + r.stopMs + ' ms) to stop after release'); if (r.rampMs == null || r.rampMs > 260) errs.push('took ' + r.rampMs + ' ms to reach full speed');
    // W alone: a steady diagonal (no hop and stop)
    await quiet();
    await a.evaluate(() => { window.__kw = []; const f = () => { const P = window.__pc.P; window.__kw.push([performance.now(), P.x, P.y, window.__pc.KW.v, window.__pc.KW.on]); if (window.__kw.length < 200 && window.__kwTok === 2) requestAnimationFrame(f); }; window.__kwTok = 2; requestAnimationFrame(f); });
    await a.keyboard.down('w'); await a.waitForTimeout(800); await a.keyboard.up('w'); await a.waitForTimeout(300);
    const d = await a.evaluate(() => { const k = window.__kw; let still = 0, moved = 0; for (let i = 1; i < k.length; i++) { const m = Math.hypot(k[i][1] - k[i - 1][1], k[i][2] - k[i - 1][2]); if (m > 1e-4) moved++; if (k[i][4] && k[i - 1][4] && k[i - 1][3] === 0 && k[i][3] > 0 && moved > 0 && m > 1e-4) still++; } /* a stop and a fresh start with the key still held (the game may skip a draw frame: that is not a stop) */ return { moved, still }; });
    console.log('W alone: ' + JSON.stringify(d)); if (process.env.DBG) console.log(JSON.stringify(await a.evaluate(() => window.__kw.map((s) => s.map((v) => typeof v === 'number' ? +v.toFixed(2) : v))))); if (d.moved < 10) errs.push('W alone did not walk'); if (d.still > 1) errs.push('W alone stops and starts (' + d.still + ' restarts)');
  }
  await a.screenshot({ path: 'w_keywalk.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
