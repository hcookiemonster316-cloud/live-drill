// ending a pursuit lands as a win (mechanics item 6): terminating plays the calm "stand" sting and a buzz, the
// sergeant says "Good call" on the air, the debrief gets the risk you avoided as a number (a row that informs, not
// scores) and the career file a commendation with a point of standing (the first three); a termination the sergeant
// had to order gets the risk row and no praise. Terminated with the T key (desktop rec 439).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=9');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.VAR.wantPair = () => false; });
  for (let k = 0; k < 60 && !(await a.evaluate(async () => !!(await import('./mechb.js')).MB.ju)); k++) await a.waitForTimeout(500); /* juice.js (Caught it) installs after boot */
  const run = (how) => a.evaluate(async (how) => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)), m = pc.music, stings = []; const s0 = m.sting, on0 = m.isOn; m.sting = (k) => stings.push(k); m.isOn = () => true; pc.S.sound = true;
    const buzz = []; const b0 = pc.PREM.buzz; pc.PREM.buzz = (k) => { buzz.push(k); };
    const st0 = pc.COND.state.standing; let c = null; for (let k = 0; k < 30 && !pc.PUR; k++) { const l = pc.W.lots[(k * 7) % pc.W.lots.length]; c = { x: l.door[0] + .5, y: l.door[1] + .5, where: 'Main and 3rd', title: 'Red light runner', pursuit: true, accepted: true }; pc.P.x = c.x; pc.P.y = c.y; pc.P.inCar = true; pc.purStart(c); }
    if (!pc.PUR) return 'no pursuit'; c = pc.PUR.c; await w(300); { const s = pc.PUR.sus; pc.P.x = s.x + 1; pc.P.y = s.y; } await w(600); document.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true })); /* Terminate, from inside the risk line (polish16: Caught it), on its key (desktop rec 439: T ends a pursuit, as in the drill) */
    await w(1300); const radio = document.getElementById('radio').innerText; m.sting = s0; m.isOn = on0; pc.PREM.buzz = b0; pc.S.sound = false;
    return { caught: (c.mbRows || []).some((r) => r[1] === 'Caught it'), rows: (c.purRows || []).map((r) => r[1] + ':' + r[2] + '/' + r[3] + ':' + r[4]), radio, stings, buzz, wins: pc.S.purWins, dStand: pc.COND.state.standing - st0, file: pc.COND.state.file.filter((f) => f.id === 'purwin').length }; }, how);
  const t = await run('term'); console.log(JSON.stringify(t));
  if (typeof t === 'string') errs.push(t); else {
    const rk = t.rows.find((r) => /^Risk you avoided/.test(r)); if (!rk || !/:\d+\/100:/.test(rk) || !/in 100/.test(rk)) errs.push('no risk-avoided number on the debrief rows: ' + t.rows);
    if (!/Good call/.test(t.radio)) errs.push('the sergeant did not say "Good call" on the air'); if (!t.caught) errs.push('terminating from inside the risk line did not earn Caught it');
    if (t.stings.indexOf('stand') < 0) errs.push('no calm resolve sting: ' + t.stings); if (t.buzz.indexOf('ok') < 0) errs.push('no buzz on the safe call: ' + t.buzz);
    if (t.wins !== 1 || t.file !== 1 || t.dStand < 1) errs.push('the commendation or standing did not land: ' + [t.wins, t.file, t.dStand]); }
  // a bad call the sergeant had to end: the risk row, no praise, no commendation
  await a.waitForTimeout(2500); await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const d = document.getElementById('dlg'); if (!d.hidden) d.hidden = true; });
  const sw = await a.evaluate(() => { const SW = window.__pc.SW; if (!SW) return null; const rows = []; SW.pur({ c: {}, t: 12, mk: [], dec: 1 }, 'term', true, rows); return { rows: rows.map((r) => r[1] + ':' + r[4]), wins: window.__pc.S.purWins }; });
  console.log('ordered', JSON.stringify(sw)); if (!sw) errs.push('SW not on __pc'); else { if (!sw.rows.length || /avoided/.test(sw.rows[0]) || !/next time, you end it first/.test(sw.rows[0])) errs.push('an ordered termination is scored as a win: ' + sw.rows); if (sw.wins !== 1) errs.push('an ordered termination counted as a win'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
