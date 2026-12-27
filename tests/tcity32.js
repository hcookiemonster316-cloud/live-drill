// The city remembers, part seven (city32.js, mech-u): 183 restore a landmark. The fenced, worn landmark is drawn on the
// promenade; once the district's landmark is seen, the fence's chip starts it; both groups rally the next shift; one work
// day a shift with scaffolding drawn; the shift after the last one it reopens as an event in the district (events.js
// task markers) and the ribbon cutting pays: RP, both groups, district and block trust, the Gazette; drawn restored.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  const chip = async (a, re) => { for (let i = 0; i < 260; i++) { const c = await a.evaluate((s) => { const c = [...document.querySelectorAll('.ackChip')].find((x) => new RegExp(s).test(x.textContent)); if (c) { const t = c.textContent; c.click(); return t; } return null; }, re); if (c) return c; await a.waitForTimeout(250); } console.log('chips now:', JSON.stringify(await a.evaluate(() => [...document.querySelectorAll('.ackChip')].map((x) => x.textContent + (x.className))))); return null; };
  const opts = async (a) => { for (let i = 0; i < 200; i++) { const o = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return null; const bs = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]:not([disabled])')]; if (bs.length) return bs.map((x) => x.innerText.replace(/\s+/g, ' ').trim()); d.click(); return null; }); if (o) return o; await a.waitForTimeout(150); } return null; };
  const pick = async (a, re) => { const o = await opts(a); if (!o) return null; await a.evaluate((s) => { const bs = [...document.querySelectorAll('#dlg .dlgOpts:not(.q) [data-k]:not([disabled])')], m = bs.find((x) => new RegExp(s, 'i').test(x.innerText)); (m || bs[0]).click(); }, re); return o; };
  const finish = async (a) => { for (let i = 0; i < 120; i++) { const gone = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return true; const q = d.querySelector('.dlgOpts.q [data-k]:not([disabled]), .dlgOpts.q button:not([disabled])'); if (q) q.click(); else { const o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); } return false; }); if (gone) return true; await a.waitForTimeout(150); } return false; };
  const shift = (a) => a.evaluate(async () => { const pc = window.__pc; pc.S.mem.shift++; const M = (await import('./mechb.js')).MB.c32; M.onShift(); });
  const near = (a) => a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c32, sp = M.spot(); pc.P.x = sp.x + .3; pc.P.y = sp.y + 1.6; pc.P.path = []; M.tick(); return M.pending(pc.W.did); });
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 8 }, lmSeen: { 0: 1 }, cal: { day: 6 } }, '&calm&seed=32');
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 160 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.c32); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push(vp.tag + ': city32.js did not load'); break; }
    const g0 = await a.evaluate(() => { const pc = window.__pc, g = (pc.S.grp = pc.S.grp || {}); g[0] = { v: [55, 55], met: 99, last: [0, 0] }; return { trust: pc.S.trust ? pc.S.trust[0] : null }; });
    // the worn, fenced landmark on the promenade, and its chip
    let k = await near(a); if (k !== 'ask') errs.push(vp.tag + ': no first step at the fence (' + k + ')');
    await a.waitForTimeout(600); await a.screenshot({ path: shots + '/tmechu_restore_worn_' + vp.tag + '.png' }); await a.screenshot({ path: shots + '/tmechu_restore_worncrop_' + vp.tag + '.png', clip: { x: vp.width / 2 - 160, y: vp.height / 2 - 220, width: 320, height: 300 } });
    if (!(await chip(a, 'fenced off'))) errs.push(vp.tag + ': no chip at the fence');
    let o = await pick(a, 'both community groups'); if (!o || o.length !== 3) errs.push(vp.tag + ': the fence talk has no three options: ' + JSON.stringify(o)); await finish(a);
    let st = await a.evaluate(async () => (await import('./mechb.js')).MB.c32.R(0)); if (st.st !== 1) errs.push(vp.tag + ': bringing the groups in did not start it ' + JSON.stringify(st));
    if (await a.evaluate(async () => (await import('./mechb.js')).MB.c32.pending(0))) errs.push(vp.tag + ': the rally came the same shift');
    // the rally, next shift (the phone skips to the work days' end: the flow is checked on the desktop, the screens on both)
    if (vp.tag === 'phone') await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.c32, r = M.R(0); Object.assign(r, { st: 2, n: 2, need: 3, wsh: window.__pc.MEM.shiftNo, used: ['tag', 'paint'] }); });
    if (vp.tag === 'desk') {
    await shift(a); k = await near(a); if (k !== 'rally') errs.push(vp.tag + ': no rally next shift (' + k + ')');
    if (!(await chip(a, 'waiting at'))) errs.push(vp.tag + ': no rally chip'); o = await pick(a, 'Split it'); await finish(a);
    st = await a.evaluate(async () => (await import('./mechb.js')).MB.c32.R(0)); if (st.st !== 2 || st.need !== 3) errs.push(vp.tag + ': the split did not rally both groups ' + JSON.stringify(st));
    // work days: one a shift, the scaffold on the street
    }
    for (let d = vp.tag === 'phone' ? 2 : 0; d < 3; d++) { await shift(a); k = await near(a); if (k !== 'work') { errs.push(vp.tag + ': no work day ' + (d + 1) + ' (' + k + ')'); break; }
      if (!(await chip(a, 'Work day'))) errs.push(vp.tag + ': no work day chip'); const before = await a.evaluate(() => window.__pc.S.xp); o = await opts(a);
      const right = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.c32, r = M.R(0), K = M.WORK.find((w) => w.id === r.used[r.used.length - 1]); return K.o.find((x) => x[1] === 1)[0]; });
      const lens = (o || []).map((x) => x.length); if (lens.length !== 3 || Math.max(...lens) - Math.min(...lens) > 16) errs.push(vp.tag + ': work day options uneven ' + JSON.stringify(o));
      await pick(a, right.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 20)); await finish(a); let paid = 0; for (let i = 0; i < 40 && !paid; i++) { paid = (await a.evaluate(() => { return window.__pc.S.xp; })) - before; if (!paid) await a.waitForTimeout(200); } if (!(paid >= 10)) errs.push(vp.tag + ': a good work day did not pay');
      if (d === 1 || vp.tag === 'phone') { await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechu_restore_work_' + vp.tag + '.png' }); await a.screenshot({ path: shots + '/tmechu_restore_workcrop_' + vp.tag + '.png', clip: { x: vp.width / 2 - 160, y: vp.height / 2 - 220, width: 320, height: 300 } }); } }
    st = await a.evaluate(async () => (await import('./mechb.js')).MB.c32.R(0)); if (st.st !== 3) errs.push(vp.tag + ': three work days did not finish it ' + JSON.stringify(st));
    // the reopening: an event in the district with its own markers, then the ribbon
    await shift(a); const ev = await a.evaluate(async () => { const E = (await import('./events.js')).EVL; return E.filter((e) => e.id === 'c32').map((e) => ({ did: e.did, name: e.name, n: e.tasks.length })); });
    if (!ev.length || ev[0].did !== 0) errs.push(vp.tag + ': the reopening is not an event ' + JSON.stringify(ev));
    await a.evaluate(() => window.__pc.EVT.eventCard()); await a.waitForTimeout(300); const card = await a.evaluate(() => document.getElementById('modal').innerText); if (!/Also today: Reopening of/.test(card)) errs.push(vp.tag + ': the event card does not list the reopening'); await a.evaluate(() => window.__pc.closeModal());
    k = await near(a); if (k !== 'ribbon') errs.push(vp.tag + ': no ribbon (' + k + ')'); await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechu_restore_party_' + vp.tag + '.png' });
    if (!(await chip(a, 'reopens'))) errs.push(vp.tag + ': no ribbon chip'); const x0 = await a.evaluate(() => window.__pc.S.xp); await pick(a, 'never stopped asking'); await finish(a);
    let paid = 0; for (let i = 0; i < 60 && paid < 60; i++) { paid = (await a.evaluate(() => { return window.__pc.S.xp; })) - x0; if (paid < 60) await a.waitForTimeout(200); }
    const end = await a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c32, E = (await import('./events.js')).EVL; return { r: M.R(0), g: pc.S.grp[0].v, trust: pc.S.trust[0], gz: (pc.S.gzB || []).map((g) => g[0]), ev: E.filter((e) => e.id === 'c32').length, cur: M.X().cur }; });
    if (end.r.st !== 4) errs.push(vp.tag + ': the ribbon did not finish it'); if (!(paid >= 60)) errs.push(vp.tag + ': the ribbon paid ' + paid);
    if (!(end.g[0] > 55 && end.g[1] > 55)) errs.push(vp.tag + ': both groups did not rise ' + JSON.stringify(end.g)); if (!end.gz.some((g) => /Again$|Back/.test(g))) errs.push(vp.tag + ': no Gazette story');
    if (end.ev) errs.push(vp.tag + ': the reopening event stayed after the ribbon'); if (end.cur != null) errs.push(vp.tag + ': the project did not close');
    await a.waitForTimeout(800); await a.screenshot({ path: shots + '/tmechu_restore_done_' + vp.tag + '.png' }); await a.screenshot({ path: shots + '/tmechu_restore_donecrop_' + vp.tag + '.png', clip: { x: vp.width / 2 - 160, y: vp.height / 2 - 220, width: 320, height: 300 } });
    // tapping it says what it is now
    const cap = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.c32; let t = ''; const p = window.__pc, c0 = p.caption; p.caption = (x) => { t = x; }; M.act(0); p.caption = c0; return t; }); if (!/Below it/.test(cap)) errs.push(vp.tag + ': the tap does not read the plaque: ' + cap);
    console.log(vp.tag, JSON.stringify({ end: end.r.st, how: end.r.how, paid, g: end.g, gz: end.gz.slice(-1) }));
    await a.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
