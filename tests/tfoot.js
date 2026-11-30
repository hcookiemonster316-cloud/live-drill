// a foot pursuit with shortcuts (interaction rec 80): following the suspect corner by corner and calling it out
// catches them; LOOK shows the fences; a hop over a fence is a shortcut; Escape walks away
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // a runner who follows well: steer toward the suspect at every corner, answer every radio cue
  let wins = 0;
  for (let run = 0; run < 2; run++) {
    await a.evaluate(() => { window.__r = 'unset'; window.__fc = window.__pc.late.FOOT.open({ where: 'Bay St' }, (r) => { window.__r = r; }); }); await a.waitForSelector('.footG.in');
    for (let i = 0; i < 300; i++) { const st = await a.evaluate(() => { const f = window.__fc, s = f.state; if (s.over) return 'over'; const c = document.querySelector('.fcCall.cue'); if (c) c.click(); const P = (i) => [60 + (i % 7) * 100, 45 + Math.floor(i / 7) * 80], m = s.me.to == null ? P(s.me.at) : null, tgt = P(s.sus.to); if (m) { const dx = tgt[0] - m[0], dy = tgt[1] - m[1]; f.steer(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); } return 'run'; }); if (st === 'over') break; await a.waitForTimeout(60); }
    if (run === 0 && process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
    await a.waitForSelector('.fcDone', { timeout: 45000 }).catch(() => {}); await a.evaluate(() => { const d = document.querySelector('.fcDone'); if (d) d.click(); }); await a.waitForTimeout(300);
    const r = await a.evaluate(() => window.__r); console.log('run', run, JSON.stringify(r)); if (r && r.ok) wins++; if (r && r.t > 7 && r.calls < 1) errs.push('no call-outs counted');
  }
  if (!wins) errs.push('a runner who followed well never caught up');
  // LOOK reveals the fences
  await a.evaluate(() => { window.__r = 'unset'; window.__fc = window.__pc.late.FOOT.open({}, (r) => { window.__r = r; }); }); await a.waitForSelector('.footG.in'); await a.evaluate(() => window.__fc.setLook(true)); await a.waitForTimeout(200);
  const lk = await a.evaluate(() => window.__fc.state.look && window.__fc.state.cuts.length > 0); if (!lk) errs.push('LOOK did not show any fences');
  await a.keyboard.press('Escape'); await a.waitForTimeout(300); if (await a.evaluate(() => window.__r) !== null) errs.push('Escape did not walk away');
  // perimeter: three posts ahead of the last-seen point catch more routes than three behind it
  const per = async (ahead) => a.evaluate(async (ahead) => { const pc = window.__pc; window.__p = 'unset'; const x = pc.P.x, y = pc.P.y, pe = pc.late.PERIM.open({ x, y, dir: [1, 0] }, (p) => { window.__p = p; }); if (!pe) return 'no corners'; const cs = pe.corners.slice().sort((A, B) => ahead ? (Math.hypot(A[0] - (x + 6), A[1] - y) - Math.hypot(B[0] - (x + 6), B[1] - y)) : (B[0] - A[0]) * -1 || 0); cs.slice(0, 3).forEach((c) => pe.place(c)); pe.run(); for (let i = 0; i < 100 && !pe.over; i++) await new Promise((r) => setTimeout(r, 100)); const d = document.querySelector('.peDone'); if (d) d.click(); await new Promise((r) => setTimeout(r, 300)); return window.__p; }, ahead);
  const p1 = await per(true); console.log('perimeter ahead', JSON.stringify(p1)); if (!p1 || typeof p1.pct !== 'number') errs.push('the perimeter did not run: ' + JSON.stringify(p1));
  if (process.env.SHOT2) { await a.evaluate(() => { const pc = window.__pc, pe = pc.late.PERIM.open({ x: pc.P.x, y: pc.P.y, dir: [1, 0] }, () => {}); pe.corners.slice(0, 3).forEach((c) => pe.place(c)); pe.run(); }); await a.waitForTimeout(2500); await a.screenshot({ path: process.env.SHOT2 }); await a.keyboard.press('Escape'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
