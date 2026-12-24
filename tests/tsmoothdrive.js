// covers academy/smoothdrive.js academy/keydrive.js academy/life.js
// the Driving score (desktop rec 438, smoothdrive.js): on the keys, a stop made by easing off counts as a smooth stop
// (+1), braking hard from speed is a hard stop (-5), the cruiser panel's Driving row shows the shift's score as it moves,
// a point ping flies to it, and the shift report (weave 'end') reads it back with one tip. The click route earns nothing.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=34&calm');
  await a.evaluate(() => { const pc = window.__pc, c = pc.late.pcar; pc.P.x = c.x; pc.P.y = c.y; pc.P.path.length = 0; pc.dropCall(); pc.holdCalls(9999); }); await a.evaluate(() => document.getElementById('bCar').click()); await a.waitForFunction(() => window.__pc.P.inCar, null, { timeout: 6000 }).catch(() => errs.push('could not get in the car')); await C.clear(a);
  const road = await a.evaluate(() => { const pc = window.__pc, W = pc.W; for (let y = 1; y < 150; y += 11) for (let x = 2; x < 120; x++) { let ok = true; for (let k = 0; k < 24; k++) if (W.at(x + k, y) !== 1 || !W.drivable(x + k, y)) { ok = false; break; } if (ok) return [x + .5, y + .5]; } return null; });
  if (!road) { errs.push('no straight road'); } else {
    const at0 = () => a.evaluate((r) => { const P = window.__pc.P; P.x = r[0]; P.y = r[1]; P.dir = 0; P.path.length = 0; window.__pc.KD.h = 0; window.__pc.KD.v = 0; const T = window.__pc.traffic, pd = window.__pc.peds; for (let i = T.length - 1; i >= 0; i--) if (Math.abs(T[i].y - r[1]) < 2 && T[i].x > r[0] - 2 && T[i].x < r[0] + 26) T.splice(i, 1); for (const q of pd) if (Math.abs(q.y - r[1]) < 1.5 && q.x > r[0] - 1 && q.x < r[0] + 26) { q.y = r[1] + 3; if (q.path) q.path.length = 0; } }, road); /* an open road: no car ahead or walker to stop for */
    const st = () => a.evaluate(() => Object.assign({}, window.__pc.S.drv || {}));
    // a click route first: no score
    await at0(); await a.evaluate((r) => window.__pc.goTo(r[0] + 10, r[1]), road); await a.waitForTimeout(2500); const s0 = await st(); console.log('click route: ' + JSON.stringify(s0)); if (s0.d > 0.5) errs.push('the click route earned driving distance');
    // ease off, then a light brake at low speed: a smooth stop
    await at0(); await a.keyboard.down('w'); await a.waitForFunction(() => window.__pc.KD.v > window.__pc.KD.top * .7, null, { timeout: 6000 }).catch(() => errs.push('never got up to speed')); await a.waitForTimeout(700); await a.keyboard.up('w'); await a.waitForFunction(() => window.__pc.KD.v < 1.6, null, { timeout: 6000 }).catch(() => {}); await a.keyboard.down('s'); await a.waitForFunction(() => window.__pc.KD.v < .05, null, { timeout: 4000 }).catch(() => {}); await a.keyboard.up('s'); await a.waitForTimeout(400);
    const s1 = await st(); console.log('eased stop: ' + JSON.stringify(s1)); if (s1.stops !== 1) errs.push('easing off was not a smooth stop'); if (s1.hard) errs.push('easing off counted as hard');
    await a.waitForTimeout(300); await a.screenshot({ path: 'w_smooth_up.png' });
    // brake mashed from speed: a hard stop
    await at0(); await a.waitForTimeout(200); await a.keyboard.down('w'); await a.waitForFunction(() => window.__pc.KD.v > window.__pc.KD.top * .7, null, { timeout: 6000 }).catch(() => errs.push('never got up to speed again')); await a.waitForTimeout(700); await a.keyboard.up('w'); await a.keyboard.down('s'); await a.waitForSelector('.drvPing.dn', { timeout: 2000 }).catch(() => errs.push('no ping for the hard stop')); await a.waitForTimeout(250); await a.screenshot({ path: 'w_smooth_ping.png' }); await a.waitForTimeout(1000); await a.keyboard.up('s'); await a.waitForTimeout(400);
    const s2 = await st(); console.log('hard stop: ' + JSON.stringify(s2) + ' top ' + (await a.evaluate(() => window.__pc.KD.top))); if (s2.hard !== 1) errs.push('a mashed brake from speed was not a hard stop'); if (!(s2.s <= s1.s - 4)) errs.push('the score did not drop for a hard stop');
    const row = await a.evaluate(() => { const e = document.querySelector('#carHud .chDrv'); return e && !e.hidden && e.offsetParent ? e.innerText : null; }); console.log('panel: ' + row); if (!row || !row.includes(String(s2.s))) errs.push('the cruiser panel does not show the score');
    await a.screenshot({ path: 'w_smooth_panel.png' });
    const rep = await a.evaluate(() => { const W = window.__pc.WV(); return W ? W.emit('end').join('') : ''; }); console.log('report has drv: ' + rep.includes('drvRow') + ' ' + rep.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 200)); if (!rep.includes('drvRow')) errs.push('the shift report has no Driving line'); if (!/Ease off the gas earlier/.test(rep)) errs.push('no tip for the hard stop');
    // a smooth, safe shift: the report says so, a commendation goes in the career file, and standing does not move (owner's call, 2026-12-24: the Driving score counts toward no unit bar)
    const cm = await a.evaluate(() => { const pc = window.__pc, S = pc.S, c0 = (S.cond && S.cond.standing) || 70, f0 = ((S.cond && S.cond.file) || []).length; Object.assign(S.drv, { s: 94, d: 80, hard: 0, curbs: 0, cm: 0 }); const rep = pc.WV().emit('end').join(''); return { rep: rep.includes('commendation in your file'), st: S.cond.standing - c0, file: S.cond.file.length - f0, last: (S.cond.file[S.cond.file.length - 1] || {}).what }; });
    console.log('commendation: ' + JSON.stringify(cm)); if (!cm.rep || cm.st !== 0 || cm.file !== 1) errs.push('a smooth, safe shift was not commended (' + JSON.stringify(cm) + ')');
  }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
