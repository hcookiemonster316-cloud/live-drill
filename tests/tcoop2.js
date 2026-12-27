// Co-op boards and commendations (coop2.js, mech-w; items 290, 299, 291): the Leaderboards page counts clean calls,
// de-escalations and perfect reports, says arrests never count and how far the next name up is; Squad and partners
// keeps only your squad; a clean call counts; commendations show on the ID card.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await a.goto(C.BASE('&calm&seed=67')); await a.evaluate(() => { localStorage.removeItem('liveMockDB'); sessionStorage.setItem('liveMockUid', 'umechw2'); });
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15, deescWin: 2 }, cal: { day: 6 }, comms2: { 1: 2, 3: 1 }, sqCsTold: 1 }, '&calm&seed=67');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    let ok = false; for (let i = 0; i < 320 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.coop2); if (!ok) await a.waitForTimeout(250); }
    if (!ok) { errs.push(vp.tag + ': coop2.js did not load'); await ctx.close(); continue; }
    await a.evaluate(() => window.__pc.CMH.squadCreate('Night Owls'));
    const code = await a.waitForFunction(() => { const s = window.__pc.CMH.COMMS.squad; return s && s.code; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
    const wk = await a.evaluate(() => { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)), w = Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7); return d.getUTCFullYear() + 'w' + String(w).padStart(2, '0'); });
    const clean = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, c = {}; MB.mates.TALLY.set(c, { g: 3, b: 0 }); MB.coop2.afterCall(c); const d = {}; MB.mates.TALLY.set(d, { g: 2, b: 1 }); MB.coop2.afterCall(d); return window.__pc.S.stat.cleanCall || 0; });
    if (clean !== 1) errs.push(vp.tag + ': a clean call did not count once ' + clean);
    await a.evaluate(async ({ code, wk }) => { const n = window.__pc.CMH.net; await n.gset('mmo/sq/' + code + '/m/umate', { c: '1-Bravo-7', u: 'patrol', t: Date.now() });
      await n.gset('mmo/ev/' + wk + '/lb_clean/umate', 4); await n.gset('mmo/ev/' + wk + '/lb_clean/ustranger', 9); await n.gset('mmo/lb/' + wk + '/umate', { c: '1-Bravo-7', rp: 10, t: Date.now() }); await n.gset('mmo/lb/' + wk + '/ustranger', { c: '2-Delta-3', rp: 10, t: Date.now() }); }, { code, wk });
    await a.waitForFunction(() => !!(window.__pc.CMH.COMMS.squad.m || {}).umate, null, { timeout: 8000 }).catch(() => errs.push(vp.tag + ': the squadmate did not show'));
    await a.evaluate(() => { window.__pc.closeModal(); window.__pc.EP.boards('clean'); }); await a.waitForSelector('#modal .lbNear', { timeout: 6000 }).catch(() => errs.push(vp.tag + ': no boards page'));
    const all = await a.evaluate(() => ({ head: document.querySelector('#modal .sceneHead').innerText, near: document.querySelector('#modal .lbNear').innerText, rows: [...document.querySelectorAll('#modal .mgRow b')].map((x) => x.textContent), tabs: [...document.querySelectorAll('#modal [data-lc]')].map((x) => x.dataset.lc) }));
    await a.waitForTimeout(600); await a.screenshot({ path: shots + '/tmechw_boards_' + vp.tag + '.png' });
    console.log(vp.tag, 'all', JSON.stringify(all));
    if (!/never count/.test(all.head) || all.rows.length !== 3 || all.rows[0] !== '2-Delta-3' || !/passes 1-Bravo-7/.test(all.near) || ['clean', 'deesc', 'rep'].some((k) => all.tabs.indexOf(k) < 0) || all.tabs.some((k) => /arrest|cit|pursuit/.test(k))) errs.push(vp.tag + ': the boards are wrong ' + JSON.stringify(all));
    await a.evaluate(() => document.querySelector('#modal [data-lv="fr"]').click()); await a.waitForFunction(() => { const b0 = document.querySelector('#modal [data-lv="fr"]'); return b0 && b0.classList.contains('on'); }, null, { timeout: 5000 }).catch(() => {});
    const fr = await a.evaluate(() => [...document.querySelectorAll('#modal .mgRow b')].map((x) => x.textContent));
    console.log(vp.tag, 'friends', JSON.stringify(fr)); if (fr.length !== 2 || fr.indexOf('2-Delta-3') >= 0 || fr.indexOf('1-Bravo-7') < 0) errs.push(vp.tag + ': the squad view kept a stranger ' + JSON.stringify(fr));
    await a.waitForTimeout(600); /* the page fades in */ await a.screenshot({ path: shots + '/tmechw_friendboards_' + vp.tag + '.png' });
    const id = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); pc.idCard(); await new Promise((r) => setTimeout(r, 400)); const t = (document.querySelector('#modal .idCard') || {}).innerText || ''; return t; });
    console.log(vp.tag, 'id', /3 commendations from cadets \(most: Calm under pressure\)/.test(id)); if (!/3 commendations from cadets \(most: Calm under pressure\)/.test(id)) errs.push(vp.tag + ': the ID card has no commendation row');
    await ctx.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
