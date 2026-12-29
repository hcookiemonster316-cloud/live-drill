// covers academy/coop3.js, academy/marks24.js, academy/net.js (Mech-AI, the co-op mural's host side): two players,
// each in their own page with their own uid on the shared mock database (two tabs of one browser: the mock syncs
// through BroadcastChannel and localStorage, like two devices on the live database). The host takes a call for real
// (the call card's accept, presence st 'call'); the squadmate on the same block gets the join chip, joins as the
// second officer (net.assist points at the host). When the host's call clears with them there, the host's world puts
// both names on that block's mural (coop3 hostTick -> marks24 together). Shot of the host's mural on desktop and phone.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'desk', width: 1100, height: 760 }, { tag: 'phone', width: 390, height: 780 }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } }); const pe = [];
    const mk = async (uid, save) => { const a = await ctx.newPage(); a.on('pageerror', (e) => pe.push(uid + ': ' + e.message)); await a.goto(C.BASE('&calm&seed=83')); await a.evaluate((u) => { sessionStorage.setItem('liveMockUid', u); }, uid);
      await C.boot(a, Object.assign({ xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 }, sqCsTold: 1, cfg: { sound: false, callCine: false } }, save), '&calm&seed=83&shown');
      await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
      let ok = false; for (let i = 0; i < 200 && !ok; i++) { ok = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return !!(MB.coop3 && window.__pc.CMH && window.__pc.CMH.net && globalThis.__pcMarks24); }); if (!ok) await a.waitForTimeout(250); }
      if (!ok) errs.push(vp.tag + ' ' + uid + ': co-op or the murals did not load'); return a; };
    await (async () => { const a0 = await ctx.newPage(); await a0.goto(C.BASE('&calm')); await a0.evaluate(() => localStorage.removeItem('liveMockDB')); await a0.close(); })();
    const A = await mk('uhostai', { cs: '1-Alpha-12', lname: 'Reyes' }), B = await mk('ujoinai', { cs: '1-Bravo-7', lname: 'Pike' });
    await A.evaluate(() => window.__pc.CMH.squadCreate('Night Owls'));
    const code = await A.waitForFunction(() => { const s = window.__pc.CMH.COMMS.squad; return s && s.code; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
    if (!code) { errs.push(vp.tag + ': no squad'); await ctx.close(); continue; }
    await B.evaluate((c) => window.__pc.CMH.squadJoin(c), code);
    await B.waitForFunction((c) => { const s = window.__pc.CMH.COMMS.squad; return s && s.code === c; }, code, { timeout: 15000 }).catch(() => errs.push(vp.tag + ': the squadmate could not join the squad'));
    // the host takes a call for real: the call card's accept
    const call = await A.evaluate(async () => { const pc = window.__pc; pc.P.inCar = false; for (let k = 0; k < 40; k++) { pc.dispatchCall(); const c = pc.curCall; if (c && !c.ops && !c.deesc && !c.pursuit) break; if (c) pc.dropCall(); } const c = pc.curCall; if (!c) return null; const go = document.getElementById('ccGo'); if (go) go.click(); await new Promise((r) => setTimeout(r, 400)); return { x: pc.P.x, y: pc.P.y, acc: !!c.accepted, t: c.title }; }); /* the host stays where it took the call; the squadmate walks up to the host */
    if (!call || !call.acc) { errs.push(vp.tag + ': the host could not take a call ' + JSON.stringify(call)); await ctx.close(); continue; }
    await B.evaluate((c) => { const pc = window.__pc; pc.P.inCar = false; pc.P.path = []; pc.P.x = c.x + 2.5; pc.P.y = c.y + 1.5; }, call); await A.evaluate(() => { window.__pc.P.path = []; });
    // the squadmate sees the host on a call nearby and gets the one chip to join
    let chip = false; for (let i = 0; i < 900 && !chip; i++) { if (i % 40 === 39) await C.clear(B); /* a card or toast holding the one chip slot on a slow runner */ if (i % 10 === 0) { const hp = await A.evaluate(() => { const pc = window.__pc; pc.P.path = []; const me = ((pc.CMH.others || {})[pc.CMH.myUid] || {}).st; if (pc.curCall && pc.curCall.accepted && window.__stWas == null) window.__stWas = me || ''; pc.CMH.net.beat(); return { x: pc.P.x, y: pc.P.y, on: !!(pc.curCall && pc.curCall.accepted) }; }); if (!hp.on) { errs.push(vp.tag + ': the host\'s call dropped while the squadmate walked up'); break; } await B.evaluate((h) => { const pc = window.__pc; if (Math.hypot(pc.P.x - h.x, pc.P.y - h.y) > 4) { pc.P.path = []; pc.P.x = h.x + 2.5; pc.P.y = h.y + 1.5; } }, hp); } /* the host stands by its call (a walk toward it would hold the record's place); the squadmate stays beside the host */ chip = await B.evaluate(() => { const rv = document.querySelector('.rv [data-a="keep"]'); if (rv) rv.click(); const c = [...document.querySelectorAll('.ackChip:not(.sent)')].find((x) => /is on a call\. Join/.test(x.textContent)); if (c) { c.click(); return true; } return false; }); if (!chip) await B.waitForTimeout(250); }
    if (!chip) { errs.push(vp.tag + ': no join chip for the squadmate ' + await B.evaluate(async () => { const MB = (await import('./mechb.js')).MB, o = window.__pc.CMH.others || {}; return JSON.stringify({ near: MB.coop3.nearCalls(), others: Object.keys(o).map((k) => [k, o[k].st, o[k].g, o[k].rx, o[k].ry]), P: [window.__pc.P.x, window.__pc.P.y], sq: (window.__pc.CMH.COMMS.squad || {}).code }); })); await ctx.close(); continue; }
    await B.waitForFunction(() => { const bt = [...document.querySelectorAll('#dlg button')].find((x) => /side they can't watch/.test(x.textContent)); if (bt) { bt.click(); return true; } const d = document.getElementById('dlg'); if (d && !d.hidden) d.click(); return false; }, null, { timeout: 40000, polling: 300 }).catch(async () => errs.push(vp.tag + ': the join scene did not open ' + await B.evaluate(async () => { const MB = (await import('./mechb.js')).MB, o = window.__pc.CMH.others || {}; return JSON.stringify({ J: MB.coop3.JOIN || null, toast: (document.getElementById('toast') || {}).textContent, dlg: document.getElementById('dlg').hidden, dtx: (document.querySelector('#dlg') || {}).innerText.slice(0, 80), others: Object.keys(o).map((k) => [k, o[k].st]), cc: !!window.__pc.curCall }); })));
    for (let i = 0; i < 30; i++) { const open = await B.evaluate(() => { const d = document.getElementById('dlg'); if (d && !d.hidden) { d.click(); return true; } return false; }); if (!open) break; await B.waitForTimeout(200); }
    // the host's world sees the squadmate on its call (net.assist) and holds who it was
    const seen = await A.waitForFunction(() => { const o = window.__pc.CMH.others || {}, me = window.__pc.CMH.myUid; return Object.keys(o).some((k) => o[k] && o[k].a === me); }, null, { timeout: 40000 }).then(() => true).catch(() => false);
    if (!seen) { errs.push(vp.tag + ': the host never saw the squadmate on its call'); await ctx.close(); continue; }
    { const t0 = await A.evaluate(() => performance.now()); await A.waitForFunction((t) => performance.now() > t, t0 + 4500, { timeout: 15000 }); } /* coop3 hostTick runs every 2 s: two ticks by the page's own clock (fast.js halves fixed pauses) */
    const before = await A.evaluate(() => Object.keys(globalThis.__pcMarks24.list() || {}).length);
    await A.evaluate(() => window.__pc.dropCall()); /* the call clears */
    const m = await A.waitForFunction(() => { const L = globalThis.__pcMarks24.list() || {}; const k = Object.keys(L).find((x) => L[x] && L[x].two); return k ? { k, two: L[k].two } : null; }, null, { timeout: 30000 }).then((h) => h.jsonValue()).catch(() => null);
    if (!m) errs.push(vp.tag + ': the host\'s block took no names after the call cleared (' + before + ' murals before)'); else if (m.two[0] !== 'Reyes' || !/Bravo-7|Pike/.test(m.two[1])) errs.push(vp.tag + ': the mural has the wrong names ' + JSON.stringify(m.two));
    if (m) { await A.evaluate((id) => { const pc = window.__pc, [x, y] = id.split(':')[1].split(',').map(Number); pc.P.x = x + 2.2; pc.P.y = y + 1.6; pc.P.path = []; try { pc.cineF(x, y, 2.2); } catch (e) {} }, m.k); await A.waitForTimeout(1600); await A.screenshot({ path: SHOTS + 'tmechai_coopmural_host_' + vp.tag + '.png' }); await A.evaluate(() => { try { window.__pc.cineF(null); } catch (e) {} }); }
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 3).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
