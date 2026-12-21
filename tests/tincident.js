// dispatch calls play out in the world (incident.js, owner 2026-12-20): a dispatched call is staged at its address with
// the call's own people (the same names the scene uses, rolled once by CPL.pre), a crash has two crumpled cars, the
// incident moves on while you drive (an argument starts, a crowd grows), the scene picks up where the street left it
// (the arrival line and the mood), the maps show it live, and when the call clears the people go back to their day.
// The frame floor holds with an incident on screen.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, { cfg: { sound: false } }, '&seed=17&calm&probe');
  // a dispatched call, turned into the call under test and staged again (the address stays where dispatch put it)
  const force = (title, text, deesc, truth) => a.evaluate(async ([title, text, deesc, truth]) => { const pc = window.__pc, dl = document.getElementById('dlg'); pc.holdCalls(9999); dl.hidden = false; let c = null; for (let k = 0; k < 60 && !c; k++) { pc.dropCall(); pc.dispatchCall(); c = pc.curCall; if (c && (c.pursuit || c.thread || c.ops)) c = null; } dl.hidden = true; if (!c) return null;
    Object.assign(c, { title, text, deesc: deesc || null, ops: null, rep: null, cons: null, follow: 0, tip: 0 }); pc.INC.restage(c); if (truth) { const p = pc.CPL.pre(c); if (p) p.truth = truth; }
    for (let i = 0; i < 40 && !pc.INC.cur; i++) await new Promise((r) => setTimeout(r, 50)); const I = pc.INC.cur; return I ? { type: I.type, people: I.people.map((p) => [p.id, p.name, p.anim]), cars: I.cars.map((v) => [v.crumple, v.steam, v.haz]), pre: c.cpPre } : { none: 1 }; }, [title, text, deesc, truth]);
  // 2 a smoky welfare check and a barricade: smoke at the window, a crowd that grows
  const r2 = await force('Space heater smoke', 'Neighbor smells smoke from an older resident\'s unit. No answer at the door.', null, 'heater');
  if (!r2 || r2.type !== 'welfare') fail.push('the welfare check was not staged'); else { const sm = await a.evaluate(() => window.__pc.INC.cur.fx.some((f) => f.k === 'smoke')); if (!sm) fail.push('no smoke at the smoky welfare check'); }
  const r3 = await force('Barricaded subject', 'A man with a rifle is barricaded in an apartment. Take a position of cover.');
  await C.clear(a); if (!r3 || r3.type !== 'barricade') fail.push('the barricade was not staged'); else { const n = await a.evaluate(() => { const pc = window.__pc; pc.setPaused(false); pc.P.x = pc.INC.cur.ax + 30; const n0 = pc.INC.cur.people.length; for (let i = 0; i < 600; i++) pc.INC.tick(.1); return [n0, pc.INC.cur.people.length, pc.INC.cur.changed, pc.INC.busy()]; }); console.log('crowd', n); if (!(n[1] > n[0]) || n[2] !== 'crowd') fail.push('the crowd did not grow ' + n); }
  // 3 a de-escalation encounter staged from its setup
  const r4 = await force('Man yelling at a landlord', 'Talk it down.', 'lockout');
  if (!r4 || r4.type !== 'de:lockout' || !r4.people.some((p) => p[1] === 'Ray Kessler' && p[2] === 'argue')) fail.push('the lockout is not staged as its setup says');
  // 1 a crash: two cars with crumpled fronts, the driver on the curb, the call's own two drivers
  const r1 = await force('Fender bender blocking Main at rush hour', 'Two cars touched bumpers in the right lane. Traffic is backing up.', null, 'phone');
  console.log('crash', JSON.stringify(r1 && { type: r1.type, people: r1.people, cars: r1.cars }));
  if (!r1 || r1.type !== 'road') fail.push('a crash was not staged'); else {
    if (r1.cars.length !== 2 || !r1.cars.every((v) => v[0])) fail.push('the crash has no two crumpled cars');
    const names = r1.people.map((p) => p[1]); if (names.indexOf(r1.pre.names.driver[0]) < 0 || names.indexOf(r1.pre.names.other[0]) < 0) fail.push('the drivers on the street are not the call\'s drivers');
    if (!r1.people.some((p) => p[2] === 'sit')) fail.push('nobody sits on the curb after the crash');
    // the map shows it live
    const lv = await a.evaluate(() => { const L = window.__pc.INC.live(); return L && { dots: L.dots.length, icon: L.icon }; }); if (!lv || lv.dots < 4) fail.push('the call is not live on the map ' + JSON.stringify(lv));
    // it moves on while you drive: 30 seconds later the other driver is arguing
    await C.clear(a); const ev = await a.evaluate(() => { const pc = window.__pc; pc.setPaused(false); window.__ib = [pc.INC.busy(), document.getElementById('modal').hidden, pc.INC.cur.t]; pc.P.x = pc.INC.cur.ax + 30; for (let i = 0; i < 360; i++) pc.INC.tick(.1); const I = pc.INC.cur; return { lvl: I.lvl, changed: I.changed, anim: I.people.map((p) => p.anim), ib: window.__ib, t: I.t, arr: I.arrived }; });
    console.log('after 36 s', JSON.stringify(ev)); if (ev.lvl < 2 || ev.changed !== 'argue' || ev.anim.indexOf('argue') < 0) fail.push('the crash did not escalate while you drove');
    // the scene picks up where the street left it: the drivers are arguing, and the mood says so
    await a.evaluate(() => { const pc = window.__pc, c = pc.curCall; c.accepted = true; pc.openCallScene(c); });
    const pl = await C.play(a);
    const cp = await a.evaluate(() => globalThis.__cpLast && { mood: globalThis.__cpLast.mood, lines: globalThis.__cpLast.lines.slice(0, 4) }) || { lines: [] };
    console.log('scene', JSON.stringify(cp)); if (!cp || cp.mood !== 'angry') fail.push('the scene did not pick up the argument (mood ' + (cp && cp.mood) + ')');
    if (!cp.lines.some((l) => /arguing|face to face/.test(String(l[1])))) fail.push('the arrival line about the argument was not in the scene');
    if (!pl.log.some((l) => l.who && l.who.indexOf(r1.pre.names.driver[0]) >= 0)) fail.push('the driver who speaks is not the one on the curb');
    // cleared: the people go back to their day
    await C.clear(a); const gone = await a.evaluate(async () => { const pc = window.__pc; pc.dropCall(); for (let i = 0; i < 90; i++) pc.INC.tick(.1); return !pc.INC.cur; }); if (!gone) fail.push('the incident stayed after the call cleared');
  }
  // 4 the frame floor with the incident on screen
  await force('Man yelling at a landlord', 'Talk it down.', 'lockout');
  await a.evaluate(() => { const pc = window.__pc, I = pc.INC.cur; pc.P.x = I.ax + 1.5; pc.P.y = I.ay + 2.5; pc.P.path = []; });
  // measured against the same spot with the incident cleared, alternating, so a busy machine slows both alike
  // the render cost (?probe: the frame's passes, in ms) with the incident and without it at the same spot, alternating
  // so a busy machine weighs on both alike; and the frame floor where the machine itself can hold it
  const cost = () => a.evaluate(async () => { const P = window.__pc.probe(), n0 = P.length, t0 = performance.now(), d = []; let l = t0; await new Promise((ok) => requestAnimationFrame(function f(n) { d.push(n - l); l = n; if (n - t0 < 1500) requestAnimationFrame(f); else ok(); })); const s = P.slice(n0).map((x) => x.tot).sort((x, y) => x - y); d.sort((x, y) => x - y); return [s[Math.floor(s.length / 2)] || 0, d[Math.floor(d.length * .9)]]; });
  const on = [], off = []; for (let k = 0; k < 10; k++) { const live = k % 2 === 0; await a.evaluate((live) => { const pc = window.__pc, c = pc.curCall; if (live) { pc.INC.restage(c); c._inc = 0; } else { pc.INC.clear(); c._inc = 1; } }, live); await a.waitForTimeout(live ? 4000 : 800); /* steady state: the poses warmed in the worker have come back */ (live ? on : off).push(await cost()); }
  const med = (x, i) => x.map((v) => v[i]).sort((p, q) => p - q)[Math.floor(x.length / 2)], rOn = med(on, 0), rOff = med(off, 0), fOn = med(on, 1), fOff = med(off, 1);
  console.log('render ' + rOn.toFixed(2) + ' ms a frame with the incident, ' + rOff.toFixed(2) + ' without; p90 frame ' + fOn.toFixed(1) + ' / ' + fOff.toFixed(1) + ' ms');
  const lim = Math.max(2.5, rOff * .4); /* a slow machine (a CI runner draws on the CPU) is slower at everything: the budget scales with the frame it draws without the incident */
  if (rOn - rOff > lim) fail.push('the incident costs ' + (rOn - rOff).toFixed(2) + ' ms a frame to draw (budget ' + lim.toFixed(2) + ' on this machine, ' + rOff.toFixed(2) + ' without it)');
  if (fOff < 20 && fOn > 34) fail.push('the frame floor slips with an incident on screen (p90 ' + fOn.toFixed(1) + ' ms)');
  await a.evaluate(() => { const pc = window.__pc, c = pc.curCall; pc.INC.restage(c); c._inc = 0; }); await a.waitForTimeout(800);
  await a.screenshot({ path: 'w_incident.png' });
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
