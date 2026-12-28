// covers academy/city29.js, academy/moment.js (satisfaction 78, Mech-AE): the community meeting happens on a stage, and
// its crowd is your standing: a district that doubts you sends a handful of people with their arms folded, a middling
// one about twenty, one that trusts you fills the room (two wave as you come in). The narration says the same.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cfg: { sound: false } }, '&calm&seed=78');
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    let ok = false; for (let i = 0; i < 160 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.c29); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push(vp.tag + ': city29.js did not load'); break; }
    const seen = {};
    for (const [mood, tr] of [['cold', 15], ['warm', 92], ['mid', 50]]) {
      await a.evaluate(async (tr) => { const pc = window.__pc, S = pc.S, did = pc.W.did; if (pc.curCall) pc.dropCall(); pc.closeModal(); S.trust[did] = tr; S.grp = S.grp || {}; S.grp[did] = { v: [tr, tr] }; const M = (await import('./mechb.js')).MB.c29; self.__pcMeet && self.__pcMeet(did); M.X().mt = M.X().mt || {}; M.X().mt.sh = -1; M.meeting(did); }, tr);
      let st = null; for (let i = 0; i < 60; i++) { st = await a.evaluate(() => { const s = window.__pc.SC && window.__pc.SC.stageOn, d = document.getElementById('dlg'); return { on: !!s, crowd: !!(s && s.crowd), mt: window.__pc.S.c29 ? null : null, txt: d && !d.hidden ? d.innerText.replace(/\s+/g, ' ').slice(0, 220) : '' }; }); if (st.on && st.crowd && /folding chair/i.test(st.txt)) break; await a.waitForTimeout(150); }
      await a.waitForTimeout(vp.tag === 'phone' ? 900 : 700); await a.screenshot({ path: SHOTS + 'tmechag_meet_' + mood + '_' + vp.tag + '.png' });
      const z = await a.evaluate(async () => (await import('./mechb.js')).MB.c29.X().mt.crowd); seen[mood] = z;
      { const fr = await a.evaluate(() => { const st = window.__pc.SC.stageOn, c = document.querySelector('.bfCv'), r = c.getBoundingClientRect(), k = Math.max(r.width / c.width, r.height / c.height), px = parseFloat(getComputedStyle(c).objectPosition) / 100 || .5, off = (r.width - c.width * k) * px, lo = Math.max(0, -r.left - off) / k, hi = (Math.min(innerWidth, r.right) - r.left - off) / k, L = st.crowdLay && st.crowdLay(); if (!L) return { none: 1 }; const all = L.seats.map((o) => [o.x, !!o.p]).concat(L.stand.map((o) => [o.x, 1])); return { lo, hi, out: all.filter((q) => q[0] - 14 < lo || q[0] + 14 > hi).map((q) => Math.round(q[0])), sat: L.seats.filter((o) => o.p).length, empty: L.seats.filter((o) => !o.p).length, stand: L.stand.length, sign: [240 - 52 >= lo, 240 + 52 <= hi] }; }); /* what the screen actually shows of the 480-wide stage (object-fit: cover) */
        console.log(vp.tag, mood, JSON.stringify(fr)); if (fr.none) errs.push(vp.tag + ' ' + mood + ': no crowd layout'); else { if (fr.out.length) errs.push(vp.tag + ' ' + mood + ': part of the crowd is off the screen ' + JSON.stringify(fr)); if (!fr.sign[0] || !fr.sign[1]) errs.push(vp.tag + ' ' + mood + ': the COMMUNITY ROOM sign is cut off ' + JSON.stringify(fr));
          if (mood === 'cold' && fr.empty < fr.sat) errs.push(vp.tag + ': a doubting room did not show its empty chairs ' + JSON.stringify(fr)); if (mood === 'warm' && (fr.empty || !fr.stand)) errs.push(vp.tag + ': a trusting room had empty chairs or nobody standing at the back ' + JSON.stringify(fr)); } }
      const want = { cold: /handful/, warm: /Every folding chair taken/, mid: /about twenty/ }[mood];
      if (!st.on || !st.crowd) errs.push(vp.tag + ' ' + mood + ': the meeting had no stage or no crowd ' + JSON.stringify(st)); if (!want.test(st.txt)) errs.push(vp.tag + ' ' + mood + ': the narration did not match the room: ' + st.txt);
      if (!z || z[0] !== mood) errs.push(vp.tag + ': standing ' + tr + ' gave the wrong room ' + JSON.stringify(z));
      for (let i = 0; i < 40; i++) { const h = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return true; const bs = [...d.querySelectorAll('.dlgOpts [data-k], .dlgOpts button')]; if (bs.length) bs[bs.length - 1].click(); else d.click(); return false; }); if (h) break; await a.waitForTimeout(150); }
      await a.waitForTimeout(600); }
    if (seen.cold && seen.warm && !(seen.warm[1] > seen.cold[1] * 2)) errs.push(vp.tag + ': a trusting room was not fuller than a doubting one ' + JSON.stringify(seen));
    console.log(vp.tag, JSON.stringify(seen));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();
