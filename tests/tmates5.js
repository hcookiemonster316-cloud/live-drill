// The week's goal (mates5.js, mech-v, item 261): the squad room board (MB.mail) offers three goals; picking one holds
// it; twelve clean calls reach it (a cup, 25 RP); the next shift's roll-call screen (MB.rcScr) says so once; a new week
// clears the goal without taking the cup.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 }, vpart: 'walsh' }, '&calm&seed=59');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    let ok = false; for (let i = 0; i < 280 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.wkGoal); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push(vp.tag + ': mates5.js did not load'); break; }
    await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, pc = window.__pc; const m = document.getElementById('modal'); if (m && !m.hidden) pc.closeModal(); pc.openModal('<div class="sceneHead"><b>PATROL HQ · CLASS ROOM</b><h2>Class 26-10</h2></div>' + MB.mail((x) => String(x)) + '<div class="qAct"><button type="button" id="mClose">Close</button></div>'); });
    await a.waitForTimeout(300); const picks = await a.evaluate(() => [...document.querySelectorAll('#modal [data-wkg]')].map((x) => x.textContent));
    if (picks.length !== 3) errs.push(vp.tag + ': the board does not offer three goals ' + JSON.stringify(picks));
    await a.evaluate(() => { const b0 = document.querySelector('#modal [data-wkg="clean"]'); if (b0) b0.click(); }); await a.waitForTimeout(200);
    await a.screenshot({ path: shots + '/tmechv_wkgoal_' + vp.tag + '.png' });
    const r = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, G = MB.wkGoal, pc = window.__pc, S = pc.S; const bar = !!document.querySelector('#modal .wkBar'); pc.closeModal(); const again = G.choose('tips'); const x0 = S.xp;
      for (let i = 0; i < 13; i++) { const c = {}; MB.mates.TALLY.set(c, i === 5 ? { g: 1, b: 1 } : { g: 2, b: 0 }); G.afterCall(c); } return { bar, again, n: G.progress(), cups: G.X().cups.length, done: G.X().done, x0 }; });
    let paid = 0; for (let i = 0; i < 80 && !paid; i++) { paid = await a.evaluate((x0) => (window.__pc.S.xp - x0 >= 25 ? window.__pc.S.xp - x0 : 0), r.x0); if (!paid) await a.waitForTimeout(250); }
    console.log(vp.tag, 'goal', JSON.stringify(r), paid);
    if (!r.bar || r.again || r.n !== 12 || r.cups !== 1 || !r.done || !paid) errs.push(vp.tag + ': the goal did not hold or pay ' + JSON.stringify(r));
    const rc = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, pc = window.__pc; const s0 = MB.rcScr(); pc.S.mem.shift++; const s1 = MB.rcScr(), s2 = MB.rcScr(); pc.S.cal.day += 5; const p = MB.wkGoal.progress(); return { s0, s1, s2: s2 && s2[0], p, cups: MB.wkGoal.X().cups.length, g: MB.wkGoal.X().g }; });
    console.log(vp.tag, 'roll', JSON.stringify(rc));
    if ((rc.s0 && rc.s0[0] === 'SQUAD GOAL') || !rc.s1 || rc.s1[0] !== 'SQUAD GOAL' || rc.s2 === 'SQUAD GOAL' || rc.p !== 0 || rc.cups !== 1 || rc.g) errs.push(vp.tag + ': the roll call line or the new week is wrong ' + JSON.stringify(rc));
    await a.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
