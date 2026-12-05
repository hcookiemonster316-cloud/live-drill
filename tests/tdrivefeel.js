// driving feel (PLAN100 item 3): each vehicle builds and bleeds speed at its own rate (heavier is slower both ways, the
// motorcycle and the bike are quick), and rolling over a curb at speed is a thump you hear and feel, once per crossing
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const acc = await a.evaluate(() => { const pc = window.__pc, out = {}; pc.S.stat = Object.assign(pc.S.stat || {}, { stops: 5, pt: 3, patches: 10 }); for (const r of ['car', 'moto', 'bike', 'horse']) { pc.S.ride = r; out[r] = pc.ACCK(); } pc.S.ride = 'car'; return out; });
  console.log('rates', JSON.stringify(acc));
  const t90 = (k) => Math.log(10) / k; if (!(t90(acc.moto.a) < t90(acc.car.a) && t90(acc.bike.a) < t90(acc.car.a) && t90(acc.horse.a) > t90(acc.car.a))) errs.push('vehicles do not pick up speed in the expected order');
  if (!(t90(acc.car.a) > .9 && t90(acc.car.a) < 1.6)) errs.push('the patrol car takes ' + t90(acc.car.a).toFixed(2) + ' s to 90% (want 0.9 to 1.6)');
  if (Object.values(acc).some((x) => t90(x.b) > .8)) errs.push('a vehicle takes too long to stop');
  // the curb: crossing from road to off-road at speed thumps once; a slow crossing doesn't
  const cb = await a.evaluate(() => { const pc = window.__pc, W = pc.W, P = pc.P; let road = null, off = null; for (let y = 2; y < 80 && !(road && off); y++) for (let x = 2; x < 80; x++) { const isR = W.at(x, y) === W.at(pc.P ? Math.floor(P.x) : 0, 0) && false; } 
    for (let y = 2; y < 100 && !road; y++) for (let x = 2; x < 99; x++) { if (W.at(x, y) !== W.at(x + 1, y) && (W.at(x, y) === pc.TROAD || W.at(x + 1, y) === pc.TROAD)) { road = W.at(x, y) === pc.TROAD ? [x, y] : [x + 1, y]; off = W.at(x, y) === pc.TROAD ? [x + 1, y] : [x, y]; break; } }
    if (!road) return null; P.inCar = true; P.x = road[0] + .5; P.y = road[1] + .5; pc.curbHop(5); const t0 = pc.CURB_T; P.x = off[0] + .5; P.y = off[1] + .5; pc.curbHop(5); const t1 = pc.CURB_T; P.x = road[0] + .5; P.y = road[1] + .5; pc.curbHop(5); const t2 = pc.CURB_T; return { fired: t1 > t0, rate: t2 === t1 }; });
  console.log('curb', JSON.stringify(cb)); if (!cb) errs.push('no road edge found'); else { if (!cb.fired) errs.push('a curb at speed did not thump'); if (!cb.rate) errs.push('the curb thumped twice within a moment'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
