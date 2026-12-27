// The city remembers, part four (city29.js, mech-t): 180 a crisis stop on a block that trusts you has a neighbor's word
// and one wrong option fewer (a real special shift, through special.js's hook), and one on a block that doubts you pays
// +1 trust when handled right; 186 the community meeting (a concern, then a promise; a kept one raises the district);
// 188 someone you helped waves you down, doing better.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  const dlgOpts = async (a, n) => { for (let i = 0; i < 80; i++) { const o = await a.evaluate((n) => { const d = document.getElementById('dlg'); if (!d || d.hidden) return null; const bs = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled]), .dlgOpts button:not([disabled])')]; if (bs.length >= n) return bs.map((x) => x.innerText.replace(/^\d+\s*/, '').replace(/\s+/g, ' ').trim()); d.click(); return null; }, n); if (o) return o; await a.waitForTimeout(150); } return null; };
  const click = (a, re) => a.evaluate((s) => { const r = new RegExp(s); const bs = [...document.querySelectorAll('#dlg .dlgOpts [data-k]:not([disabled]), #dlg .dlgOpts button:not([disabled])')]; const x = bs.find((q) => r.test(q.innerText)); if (x) x.click(); return !!x; }, re);
  const drain = (a) => a.evaluate(() => { for (let i = 0; i < 14; i++) { const d = document.getElementById('dlg'); if (!d || d.hidden) break; if (d.querySelector('.dlgOpts [data-k], .dlgOpts button')) break; d.click(); } });
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }]) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=29');
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 160 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.c29); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push('city29.js did not load'); break; }
    // ---------- 180: a low-trust stop pays +1 when handled right (unit) ----------
    const lo = await a.evaluate(() => { const pc = window.__pc, S = pc.S, did = pc.W.did; S.btrust = S.btrust || {}; S.btrust[did] = S.btrust[did] || {}; S.btrust[did]['9,9'] = -3; let r = 0;
      const L = [['narr', 'x'], ['choice', [{ t: 'a', okay: 1, fx: () => { r = 1; } }, { t: 'b', okay: 0 }, { t: 'c', okay: 0 }], 'ask']]; self.__pcSpec('blackout', { x: 9 * 11 + 7, y: 9 * 11 + 7 }, L); L.find((l) => l[0] === 'choice')[1][0].fx();
      return { n: L.length, cold: L[1][1], r, v: S.btrust[did]['9,9'] }; });
    if (lo.n !== 3 || lo.r !== 1 || lo.v !== -2) errs.push(vp.tag + ': a stop on a block that doubts you did not say so and pay +1 ' + JSON.stringify(lo));
    // ---------- 180: a real special shift, a stop on a block that trusts you ----------
    const sp = await a.evaluate(() => { const pc = window.__pc; try { pc.SPEC.start('blackout'); } catch (e) { return 'no start ' + e.message; } const c = pc.SPEC.cur; if (!c) return 'no cur'; const o = c.stops[0], k = Math.floor((o.x - 2) / 11) + ',' + Math.floor((o.y - 2) / 11); pc.S.btrust[pc.W.did][k] = 5; return 'ok'; });
    if (sp !== 'ok') errs.push(vp.tag + ': could not start a special shift: ' + sp); else {
      await a.waitForTimeout(800); await drain(a); for (let i = 0; i < 30; i++) { const h = await a.evaluate(() => document.getElementById('dlg').hidden); if (h) break; await a.evaluate(() => { const d = document.getElementById('dlg'); const bs = [...d.querySelectorAll('.dlgOpts [data-k], .dlgOpts button')]; if (bs.length) bs[0].click(); else d.click(); }); await a.waitForTimeout(150); } /* the briefing */
      await a.evaluate(() => { const pc = window.__pc, o = pc.SPEC.cur.stops[0]; pc.P.x = o.x + .5; pc.P.y = o.y; pc.P.path = []; });
      let seenHelp = false, opts = null; for (let i = 0; i < 90 && !opts; i++) { const r = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return null; const t = d.innerText; const bs = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled]), .dlgOpts button:not([disabled])')]; if (bs.length) return { t, o: bs.map((x) => x.innerText) }; d.click(); return { t }; }); if (r && /helped themselves|already|trusts you/.test(r.t)) seenHelp = true; if (r && r.o) opts = r.o; else await a.waitForTimeout(150); }
      await a.screenshot({ path: shots + '/tmecht_turnout_' + vp.tag + '.png' }); console.log(vp.tag, 'turnout', seenHelp, JSON.stringify(opts));
      if (!opts || opts.length !== 2) errs.push(vp.tag + ': a trusted crisis stop did not lose a wrong option (' + (opts || []).length + ')'); if (!seenHelp) errs.push(vp.tag + ': no neighbor\'s word at a trusted crisis stop');
      await a.evaluate(() => { const d = document.getElementById('dlg'); const bs = [...d.querySelectorAll('.dlgOpts [data-k], .dlgOpts button')]; if (bs[0]) bs[0].click(); }); await a.waitForTimeout(300);
      for (let i = 0; i < 20; i++) { const h = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return true; d.click(); return false; }); if (h) break; await a.waitForTimeout(120); }
      await a.evaluate(() => { const pc = window.__pc; pc.SPEC.cur.stops.forEach((o) => { o.done = true; }); pc.P.x += 30; }); }
    await a.waitForTimeout(1200); await a.evaluate(() => { const tw = document.querySelector('.twist'); if (tw) tw.click(); });
    // ---------- 186: the community meeting ----------
    await a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c29; self.__pcMeet(pc.W.did); M.X().mt.sh = -1; M.meeting(pc.W.did); });
    let o1 = await dlgOpts(a, 3); if (!o1) errs.push(vp.tag + ': the meeting never asked whose concern comes first'); else {
      await a.waitForTimeout(200); await a.screenshot({ path: shots + '/tmecht_meeting_' + vp.tag + '.png' }); const ln = o1.map((t) => t.length); console.log(vp.tag, 'meeting', JSON.stringify(o1)); if (Math.max(...ln) - Math.min(...ln) > 25) errs.push(vp.tag + ': concern options differ in length ' + ln);
      await click(a, 'the resident first'); const o2 = await dlgOpts(a, 3); console.log(vp.tag, 'promise', JSON.stringify(o2)); if (!o2) errs.push(vp.tag + ': no promise choice'); else { const l2 = o2.map((t) => t.length); if (Math.max(...l2) - Math.min(...l2) > 15) errs.push(vp.tag + ': promise options differ in length ' + l2); await click(a, 'each of my next two shifts'); }
      await a.waitForTimeout(300); for (let i = 0; i < 20; i++) { const h = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return true; d.click(); return false; }); if (h) break; await a.waitForTimeout(120); }
      const pr = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, did = pc.W.did, M = (await import('./mechb.js')).MB.c29, P = M.X().pr; if (!P) return { none: 1 }; const t0 = S.trust[did] == null ? 50 : S.trust[did];
        pc.P.x = P.x + 1; pc.P.y = P.y; M.tick(); const v1 = Object.keys(P.v).length; P.v[pc.MEM.shiftNo + 1] = 1; M.prCheck(); return { need: P.need, v1, end: P.end, dt: (S.trust[did]) - t0 }; });
      console.log(vp.tag, 'kept', JSON.stringify(pr)); if (pr.need !== 2 || pr.v1 !== 1 || pr.end !== 'kept' || pr.dt !== 4) errs.push(vp.tag + ': the meeting\'s promise was not tracked and kept ' + JSON.stringify(pr));
      const br = await a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c29, Z = M.X(); Z.pr = { did: pc.W.did, k: '0,0', name: 'Elm', who: 'x', x: 0, y: 0, need: 99, v: { 1: 1 }, sh: pc.MEM.shiftNo - 5, due: pc.MEM.shiftNo - 2 }; M.prCheck(); return Z.pr.end; });
      if (br !== 'broke') errs.push(vp.tag + ': an every-hour promise was not broken by its due shift (' + br + ')'); }
    // ---------- 188: a person changes ----------
    await a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c29; M.change({ who: 'Dana Ortiz', t: 'Shoplifting at the corner store', where: 'Corner Market', x: 4 * 11 + 7, y: 4 * 11 + 7, did: pc.W.did, sh: 1 }); });
    const o3 = await dlgOpts(a, 3); if (!o3) errs.push(vp.tag + ': the person who changed never got a reply'); else {
      const txt = await a.evaluate(() => document.getElementById('dlg').innerText); await a.waitForTimeout(200); await a.screenshot({ path: shots + '/tmecht_changed_' + vp.tag + '.png' }); console.log(vp.tag, 'changed', JSON.stringify(o3));
      const l3 = o3.map((t) => t.length); if (Math.max(...l3) - Math.min(...l3) > 15) errs.push(vp.tag + ': reply options differ in length ' + l3);
      const t0 = await a.evaluate(() => (window.__pc.S.btrust[window.__pc.W.did] || {})['4,4'] || 0); await click(a, 'That.s all you'); await a.waitForTimeout(300);
      const t1 = await a.evaluate(() => (window.__pc.S.btrust[window.__pc.W.did] || {})['4,4'] || 0); if (t1 !== t0 + 2) errs.push(vp.tag + ': remembering them did not add 2 trust (' + t0 + ' -> ' + t1 + ')'); }
    if (vp.tag === 'desk') { const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['turnout', 'meeting', 'changed'].filter((k) => !all.find((e) => e[0] === k) || !H.MECHANICS[k]); }); if (ht.length) errs.push('no How to Play page or registry row for ' + ht); }
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
