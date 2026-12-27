// Learning 309 and 312 (factnote.js, mech-x): a missed fact goes in the Missed-it notebook, two right reviews cross
// it out and pay, Your Path has the notebook row and the page lists it word for word; old saves cross out quietly;
// roll call's screen names a fact of the shift (one you owe first), and answering it right that shift pays double.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await a.goto(C.BASE('&calm&seed=79'));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 }, fmissEver: { F1: 1 }, frev: { F1: 3 } }, '&calm&seed=79');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    let ok = false; for (let i = 0; i < 320 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.fnote); if (!ok) await a.waitForTimeout(250); }
    if (!ok) { errs.push(vp.tag + ': factnote.js did not load'); await ctx.close(); continue; }
    const seeded = await a.evaluate(() => !!(window.__pc.S.nbX || {}).F1);
    if (!seeded) errs.push(vp.tag + ': an old save\'s climbed fact was not crossed out quietly');
    // miss two facts of this district (one was crossed out on the old save: missing it again reopens it), then review one right twice
    const ids = await a.evaluate(() => { const pc = window.__pc, L = pc.L, ls = pc.W.D.lessons, fs = L.allFacts().filter((f) => ls.indexOf(f.les) >= 0).slice(0, 2); fs.forEach((f) => L.record(pc.S, { id: 'q' + f.id, fid: f.id, les: f.les }, false)); return fs.map((f) => f.id); });
    const b1 = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return MB.fnote.book(); });
    if (b1.open.length !== 2 || b1.open.some((id) => ids.indexOf(id) < 0)) errs.push(vp.tag + ': the misses are not in the notebook ' + JSON.stringify(b1));
    // fact of the shift: roll call names one you owe
    const fos = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, pc = window.__pc; pc.S.fos = null; let sc = null; for (let i = 0; i < 12 && !(sc && sc[0] === 'Fact of the shift'); i++) sc = MB.rcScr(); /* the mailbox's letters go first */ return { sc, fos: pc.S.fos }; });
    console.log(vp.tag, 'fos', JSON.stringify(fos)); if (!fos.sc || fos.sc[0] !== 'Fact of the shift' || !fos.fos || ids.indexOf(fos.fos.id) < 0 || !/counts double/.test(fos.sc[2])) errs.push(vp.tag + ': roll call did not name a fact of the shift ' + JSON.stringify(fos));
    const x0 = await a.evaluate(() => window.__pc.S.xp);
    const id = fos.fos && fos.fos.id; if (!id) { await ctx.close(); continue; }
    await a.evaluate((id) => { const pc = window.__pc, L = pc.L, f = L.factById(id); pc.S.fos.t -= 1000; pc.S.fdue[id] = Date.now() - 1000; L.record(pc.S, { id: 'q' + id, fid: id, les: f.les }, true); }, id);
    await a.waitForFunction(() => window.__pc.S.fos && window.__pc.S.fos.used === 1, null, { timeout: 8000 }).catch(() => errs.push(vp.tag + ': the fact of the shift did not pay double'));
    await a.evaluate((id) => { const pc = window.__pc, L = pc.L, f = L.factById(id); pc.S.fdue[id] = Date.now() - 1000; L.record(pc.S, { id: 'q' + id, fid: id, les: f.les }, true); }, id);
    await a.waitForFunction((id) => !!(window.__pc.S.nbX || {})[id], id, { timeout: 8000 }).catch(() => errs.push(vp.tag + ': two right reviews did not cross it out'));
    let paid = 0; for (let i = 0; i < 100 && paid < 20; i++) { paid = await a.evaluate((x0) => { const rv = document.querySelector('.rv [data-a="keep"]'); if (rv) rv.click(); return window.__pc.S.xp - x0; }, x0); if (paid < 20) await a.waitForTimeout(250); }
    console.log(vp.tag, 'paid', paid); if (paid < 20) errs.push(vp.tag + ': the cross-out and the double did not both pay ' + paid);
    // Your Path row opens the page
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const t = [...document.querySelectorAll('button')].find((x) => /Your Path/.test(x.textContent)); pc.openPath ? pc.openPath() : null; });
    const opened = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; const r = MB.goalRow(); return /data-nb/.test(r) && /1 open/.test(r); });
    if (!opened) errs.push(vp.tag + ': Your Path has no notebook row');
    await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; MB.fnote.open(); }); await a.waitForSelector('#modal .nbE', { timeout: 5000 }).catch(() => errs.push(vp.tag + ': no notebook page'));
    const pg = await a.evaluate(() => ({ open: document.querySelectorAll('#modal .nbE:not(.x)').length, x: document.querySelectorAll('#modal .nbE.x s').length, fos: !!document.querySelector('#modal .nbFos') }));
    await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechx_notebook_' + vp.tag + '.png' });
    console.log(vp.tag, 'page', JSON.stringify(pg)); if (pg.open !== 1 || pg.x !== 1 || !pg.fos) errs.push(vp.tag + ': the notebook page is wrong ' + JSON.stringify(pg));
    await ctx.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
