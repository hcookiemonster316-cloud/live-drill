// work you choose from the street counts like a call (mechanics item 41): running a plate that comes back stolen pays,
// lands in the map's recent-calls history, and pushes back the district front that feeds on that kind of trouble
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=8');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, cfg: { timers: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.UC && window.__pc.LIFE.all.length, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const s0 = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.VAR.wantPair = () => false; pc.holdCalls(9999);
    const F = pc.UC.FR, st = F.state(pc.W.did); st.n = 3; const a0 = pc.LIFE.all.find((x) => x.kind === 'plate'); if (!a0) return null; a0.st = 'stolen'; window.__act = a0; return { n: st.n, xp: pc.S.xp, spots: ((pc.S.callSpots || {})[pc.W.did] || []).length, feeds: F.FRONTS[pc.W.did].feeds }; });
  if (!s0) { errs.push('no plate to run'); } else {
    await a.evaluate(() => window.__pc.LIFE.run(window.__act));
    for (let k = 0; k < 60; k++) { await a.waitForTimeout(250); const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return 'done'; const q = window.__curQ; if (q && d.querySelector('.dlgOpts.q [data-k]:not([disabled])')) { (Array.isArray(q.c) ? q.c : [q.c]).forEach((k) => { const x = d.querySelector('.dlgOpts.q [data-k="' + k + '"]'); if (x) x.click(); }); const ok = document.getElementById('dlgOk'); if (ok && !ok.disabled) ok.click(); return 'q'; } const bs = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]')]; if (bs.length) { (bs.find((x) => /Hold the scene/.test(x.innerText)) || bs[0]).click(); return 'c'; } d.click(); return 'n'; }); if (st === 'done') break; }
    await a.waitForTimeout(2200); /* the front checks once a second */
    const s1 = await a.evaluate(() => { const pc = window.__pc; return { n: pc.UC.FR.state(pc.W.did).n, xp: pc.S.xp, spots: ((pc.S.callSpots || {})[pc.W.did] || []).slice(-1)[0], done: (pc.S.doneCalls || []).slice(-1)[0] }; });
    console.log(JSON.stringify(s0), JSON.stringify(s1));
    if (!(s1.xp > s0.xp)) errs.push('the plate run did not pay');
    if (!s1.spots || !/Self-initiated/.test(s1.spots[3]) || /Run this plate/.test(s1.spots[4])) errs.push('the plate run is not in the call history: ' + JSON.stringify(s1.spots));
    if (!s1.done || s1.done.sc !== 'suspect' || !s1.done.self) errs.push('the plate run did not count as a cleared call: ' + JSON.stringify(s1.done));
    if (s0.feeds.indexOf('suspect') >= 0 && s1.n !== s0.n - 1) errs.push('the front did not ease back: ' + s0.n + ' -> ' + s1.n); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
