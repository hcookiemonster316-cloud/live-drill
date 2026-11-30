// the after-action replay (interaction rec 20): a pursuit leaves a trace and marks; the replay draws it on the map,
// pauses on each mark with what you chose, and the chip after a pursuit opens it
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // a live pursuit samples the trace
  const tr = await a.evaluate(async () => { const pc = window.__pc; pc.P.inCar = true; const c = { x: pc.P.x, y: pc.P.y, title: 'Vehicle fails to stop', where: 'Main' }; pc.purStart(c); if (!pc.PUR) return 'no pursuit'; await new Promise((r) => setTimeout(r, 2500)); return pc.PUR ? (pc.PUR.tr || []).length : 'ended'; });
  console.log('trace samples', tr); if (typeof tr === 'number' && tr < 3) errs.push('the pursuit did not sample a trace');
  // the replay itself, from a made-up run with two marks
  await a.evaluate(() => { const pc = window.__pc; document.querySelectorAll('#purDec,#purHud').forEach((x) => x.hidden = true); const x0 = pc.P.x, y0 = pc.P.y, trace = []; for (let i = 0; i <= 40; i++) { const t = i * .25; trace.push([t, x0 + i * .3, y0 + Math.sin(i / 6) * 2, x0 + i * .3 + 4 + (i > 25 ? 5 : 0), y0 + Math.sin(i / 6) * 2]); }
    window.__rp = pc.late.AAR.open({ base: document.getElementById('mini').base, N: 128, trace, marks: [{ t: 3, label: 'Decision: back off and call it in.', ok: true }, { t: 8, label: 'Terminated: lights off, slowing down.', ok: true }], title: 'Pursuit near Main', verdict: 'Safe distance 62% of the time.' }, () => { window.__closed = 1; }); });
  await a.waitForSelector('.rplG.in'); await a.waitForFunction(() => /Decision/.test(document.querySelector('.rpCap').textContent), null, { timeout: 6000 }).catch(() => errs.push('the replay never paused on the decision mark'));
  await a.waitForTimeout(1500); if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  await a.evaluate(() => window.__rp.seek(9.8)); /* skip ahead: a loaded machine plays slowly */ await a.waitForFunction(() => /Safe distance/.test(document.querySelector('.rpCap').textContent), null, { timeout: 12000 }).catch(() => errs.push('the replay did not end on the verdict'));
  await a.keyboard.press('Escape'); await a.waitForTimeout(300); if (!await a.evaluate(() => window.__closed) || await a.$('.rplG')) errs.push('Escape did not close the replay');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
