// you stay visible behind tall buildings (desktop rec 7): 30 s of seeded driving across Central at 1920x1080, then on
// foot past the tall blocks at Patrol HQ; a building that steps in front of you shows you through it (30% or more) from the next frame,
// so you are never fully hidden behind a solid building for more than one frame in a row (game.js COVER counts it; tcover is the fact-rotation test).
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false } }, '&seed=21&calm');
  const run = async (tag, car, ms) => { await a.evaluate((car) => { const pc = window.__pc, P = pc.P, W = pc.W; document.querySelectorAll('.lorePop').forEach((x) => x.remove()); pc.calm && pc.calm(true); if (car) { const c = pc.pcar; P.inCar = true; if (c) { P.x = c.x; P.y = c.y; } } else P.inCar = false;
      Object.assign(pc.COVER, { run: 0, worst: 0, frames: 0, hidF: 0, covF: 0 }); let k = 0; const R = [[20, 20], [100, 30], [100, 100], [30, 100], [60, 60], [20, 70], [90, 60]]; const go = () => { const t = R[k++ % R.length]; pc.goTo(t[0], t[1], go); }; window.__covGo = go; go(); }, car);
    const t0 = Date.now(); while (Date.now() - t0 < ms) { await a.waitForTimeout(1500); await a.evaluate(() => { const pc = window.__pc; document.querySelectorAll('.lorePop').forEach((x) => x.remove()); if (!pc.P.path.length) window.__covGo(); }); }
    const c = await a.evaluate(() => Object.assign({}, window.__pc.COVER)); console.log(tag + ': ' + c.frames + ' frames, ' + c.covF + ' behind a building, ' + c.hidF + ' still hidden by it, longest run ' + c.worst); if (c.covF < 5) errs.push(tag + ': the route never went behind a building (' + c.covF + ' frames)');
    if (c.frames < 60) errs.push(tag + ': only ' + c.frames + ' frames drawn'); if (c.worst > 1) errs.push(tag + ': fully hidden for ' + c.worst + ' frames in a row'); };
  await run('driving', true, 30000); await a.screenshot({ path: 'w_cover_drive.png' });
  await run('on foot', false, 15000); await a.screenshot({ path: 'w_cover_foot.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
