// finding your way (PLANWORLD 63, 66, 72-74, 80): the district's main road gets its name the first time you drive it; all
// three secret spots open the last layer; at 90% explored the biggest patch you haven't walked is marked on the full map,
// at 100% the full map opens; on a call, heading away from it for ten seconds gets one line from dispatch and a ping;
// the four corners of your beat make a loop (PLANWORLD 65), and everything found is logged in the Field Journal (67)
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=31';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message)); a.on('console', (m) => { if (/^STEP/.test(m.text())) console.log(m.text()); });
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  for (let k = 0; k < 20; k++) { const open = await a.evaluate(() => !document.getElementById('modal').hidden || !document.getElementById('dlg').hidden); if (!open) break; await a.evaluate(() => { const m = document.getElementById('mDone') || document.getElementById('mClose'); if (m && !document.getElementById('modal').hidden) m.click(); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); }); await a.waitForTimeout(400); }
  const r = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, W = pc.W, P = pc.P; const o = {};
    for (let k = 0; k < 40 && pc.busy().cut; k++) await new Promise((res) => setTimeout(res, 250)); console.log('STEP spine'); P.x = 5.5; P.y = 66.5; o.road = W.at(5, 66) === 1; pc.spineTick(); o.spine = !!(S.disc || {})[W.did + ':spine']; o.spineMark = pc.mapMarks2().some((k) => k.k === 'spine');
    W.secrets.forEach((x) => { S.found[x.id] = 1; }); o.layer = pc.secretLayer() === true && !!S.secAll[W.did]; o.again = pc.secretLayer() === false;
    pc.unwalked(); const u = pc.UNW(); o.unw = !!u; o.unwMark = pc.mapMarks2().some((k) => k.k === 'unwalked');
    console.log('STEP map'); pc.exMoment(100); o.cleared = !pc.UNW(); for (let k = 0; k < 40 && !pc.FMAP.on; k++) { await new Promise((res) => setTimeout(res, 500)); const m = document.getElementById('modal'); if (!m.hidden) { const bt = m.querySelector('#mDone, button'); if (bt) bt.click(); } } o.mapOpen = !!pc.FMAP.on; try { pc.FMAP.close(); } catch (e) {} document.querySelectorAll('.fm, #fm').forEach((e) => { e.hidden = true; });
    console.log('STEP lost'); let c = null; for (let k = 0; k < 40 && !(c && !c.pursuit); k++) { pc.dropCall(); pc.dispatchCall(); c = pc.curCall; }
    if (c) { c.accepted = true; c.x = P.x + 3; c.y = P.y; const n0 = (S.stat || {}).lostTold || 0; for (let k = 0; k < 16; k++) { P.x -= 1.2; pc.lostTick(); } o.lost = ((S.stat || {}).lostTold || 0) === n0 + 1; for (let k = 0; k < 16; k++) { P.x -= 1.2; pc.lostTick(); } o.once = ((S.stat || {}).lostTold || 0) === n0 + 1; }
    { S.beat = { did: W.did, q: 0, trust: 50, week: null }; const pts = pc.loopPts(); const n0 = (S.stat || {}).beatLoops || 0; pts.forEach(([x, y]) => { P.x = x; P.y = y; pc.loopTick(); }); o.loop = ((S.stat || {}).beatLoops || 0) === n0 + 1; o.loopMarks = pc.mapMarks2().filter((k) => k.k === 'loop').length; }
    { const h = pc.discHTML(); o.found = /Found/.test(h) && /loop around your beat/.test(h) && /Founders Avenue/.test(h); }
    { S.units = Object.assign({ patrol: 1 }, S.units, { brt: 1 }); const u = pc.unitPlaces(); o.unit = u.length === 1 && pc.mapMarks2().some((k) => k.k === 'unit'); if (u[0]) { P.x = u[0].x; P.y = u[0].y; pc.unitPlaceTick(); o.unitSeen = !!S.disc[W.did + ':unit:brt']; } }
    return o; });
  console.log(JSON.stringify(r));
  if (!r.road) errs.push('the main road is not a road where expected');
  if (!r.spine || !r.spineMark) errs.push('the main road did not get its name or its map label');
  if (!r.layer || !r.again) errs.push('finding all three secret spots did not open the last layer (once)');
  if (!r.unw || !r.unwMark) errs.push('no "Not walked yet" mark at 90%');
  if (!r.cleared || !r.mapOpen) errs.push('the full map did not open at 100%');
  if (!r.lost || !r.once) errs.push('dispatch did not help (once) when you headed away from the call');
  if (!r.loop || r.loopMarks !== 4) errs.push('walking the four corners of your beat did not close the loop: ' + r.loopMarks);
  if (!r.found) errs.push('the Field Journal did not log what you found');
  if (!r.unit || !r.unitSeen) errs.push('your unit\'s place is not on the map or did not greet you');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
