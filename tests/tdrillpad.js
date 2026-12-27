// the gamepad on the driving course (desktop rec 144, polish20): A presses the card's Drive button, RT is the gas by how
// far it's pulled (half a pull holds the pedal near half), LT the brake, and the left stick steers past its dead zone.
// covers academy/drills.js
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, {}, '&seed=3&calm');
  await a.evaluate(() => { const B = (v) => ({ pressed: v > .5, value: v }); window.__pad = { b: Array.from({ length: 17 }, () => 0), ax: [0, 0, 0, 0] }; navigator.getGamepads = () => [{ connected: true, id: 'test pad', axes: window.__pad.ax, buttons: window.__pad.b.map(B) }]; });
  await a.evaluate(async () => { const D = await window.__pc.drillsLoad(); window.__D = D; D.open(D.DRILLS[0].id); }); await a.waitForTimeout(1500);
  await a.evaluate(() => { window.__pad.b[0] = 1; }); await a.waitForTimeout(300); await a.evaluate(() => { window.__pad.b[0] = 0; }); await a.waitForTimeout(1200);
  const st0 = await a.evaluate(() => { const R = window.__D.state; return { paused: R.paused, done: R.done, card: !document.getElementById('drCard') || document.getElementById('drCard').hidden }; });
  if (st0.paused || !st0.card) fail.push('A did not start the drill: ' + JSON.stringify(st0));
  await a.evaluate(() => { window.__pad.b[7] = 1; window.__pad.ax[0] = .8; }); for (let i = 0; i < 30 && !(await a.evaluate(() => window.__D.state.car.v > .5 && window.__D.state.car.steer > .3)); i++) await a.waitForTimeout(200); /* poll: a loaded machine draws fewer frames a second */
  const r1 = await a.evaluate(() => { const c = window.__D.state.car; return { v: c.v, gas: c.gas, steer: c.steer }; });
  if (!(r1.v > .5)) fail.push('RT did not move the car: ' + JSON.stringify(r1)); if (!(r1.steer > .3)) fail.push('the stick did not steer: ' + JSON.stringify(r1));
  await a.evaluate(() => { window.__pad.b[7] = .5; window.__pad.ax[0] = 0; }); await a.waitForTimeout(800);
  const r2 = await a.evaluate(() => window.__D.state.car.gas); if (Math.abs(r2 - .5) > .08) fail.push('half a pull held the gas at ' + r2.toFixed(2));
  await a.evaluate(() => { window.__pad.b[7] = 0; window.__pad.b[6] = 1; }); await a.waitForTimeout(800);
  const r3 = await a.evaluate(() => window.__D.state.car.brk); if (!(r3 > .8)) fail.push('LT did not brake: ' + r3);
  console.log(JSON.stringify({ st0, r1, r2, r3 }));
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
