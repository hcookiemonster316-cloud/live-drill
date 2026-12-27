// Partners part two (mates2.js, mech-v): 254 tap the partner's name for the partner card and ask for someone else
// before the first call (the ride moves to them, +1 trust once a shift, their voice on the radio; after a call the
// card has no buttons); a shift alone offers one chip that opens the card; 264 a story scene with the rides but not
// the trust holds and the partner almost says it; 266 clean calls build a pair streak (3 pays +1, every 5 pays +2)
// and a wrong choice ends it.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 }, vpart: 'walsh', pmem: { walsh: { t: 80, log: [] }, park: { t: 58, log: [] } }, pcase: { walsh: { rides: 4, stage: 2, out: null, last: -1 }, park: { rides: 1, stage: 1, out: null, last: -1 } } }, '&calm&seed=43');
    await a.evaluate(() => { const pc = window.__pc; pc.S.vpart = 'walsh'; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    let ok = false; for (let i = 0; i < 240 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.mates2); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push(vp.tag + ': mates2.js did not load'); break; }
    await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates2, Z = M.X(); Z.cs = { sh: window.__pc.MEM.shiftNo, n: 0 }; Z.paid = -1; window.__pc.ptnHud(true); const m = document.getElementById('modal'); if (m && !m.hidden) window.__pc.closeModal(); });
    // ---------- 254: the card from the partner's name ----------
    let card = null; for (let i = 0; i < 40 && !card; i++) { card = await a.evaluate(() => { const el = document.getElementById('hPtn'); if (!el || el.hidden) return null; el.click(); const m = document.getElementById('modal'); if (!m || m.hidden) return null; return { rows: m.querySelectorAll('.pt2Row').length, go: [...m.querySelectorAll('.pt2Go')].map((x) => x.textContent), txt: m.innerText }; }); if (!card) await a.waitForTimeout(250); }
    await a.waitForFunction(() => [...document.querySelectorAll('#modal canvas[data-face]')].every((c) => c._ok), null, { timeout: 5000 }).catch(() => errs.push(vp.tag + ': a partner face did not draw')); await a.screenshot({ path: shots + '/tmechv_ptcard_' + vp.tag + '.png' });
    console.log(vp.tag, 'card', JSON.stringify(card && { rows: card.rows, go: card.go }));
    if (!card || card.rows !== 3 || !card.go.some((t) => /Park/.test(t)) || card.go.some((t) => /Walsh/.test(t))) errs.push(vp.tag + ': the partner card is wrong ' + JSON.stringify(card && card.go));
    if (card && !/trust 60/.test(card.txt)) errs.push(vp.tag + ': the card does not show the next scene\'s trust bar');
    const before = await a.evaluate(() => { const S = window.__pc.S; return { wr: S.pcase.walsh.rides, pr: S.pcase.park.rides, pt: S.pmem.park.t }; });
    await a.evaluate(() => { const pc = window.__pc, r0 = pc.radio; window.__rad = []; pc.radio = (w, m) => { window.__rad.push([w, m]); return r0(w, m); }; });
    await a.evaluate(() => { const b0 = [...document.querySelectorAll('#modal .pt2Go')].find((x) => /Park/.test(x.textContent)); if (b0) b0.click(); });
    let rad = null; for (let i = 0; i < 160 && !rad; i++) { rad = await a.evaluate(() => { const f = (window.__rad || []).find((x) => x[0] === 'Park' && /picked|asked|Nobody asks/i.test(x[1])); return f ? f[1] : null; }); if (!rad) await a.waitForTimeout(250); }
    const after = await a.evaluate(() => { const S = window.__pc.S, el = document.getElementById('hPtn'); return { v: S.vpart, wr: S.pcase.walsh.rides, pr: S.pcase.park.rides, pt: S.pmem.park.t, hud: el && el.textContent }; });
    console.log(vp.tag, 'swap', JSON.stringify(before), JSON.stringify(after), JSON.stringify(rad));
    if (after.v !== 'park' || after.wr !== before.wr - 1 || after.pr !== before.pr + 1 || after.pt !== before.pt + 1) errs.push(vp.tag + ': asking for Park did not move the ride or pay ' + JSON.stringify(after));
    if (!rad) errs.push(vp.tag + ': Park did not answer on the radio ' + JSON.stringify(await a.evaluate(() => (window.__rad || [])))); if (!/Park/.test(after.hud || '')) errs.push(vp.tag + ': the shift card still names someone else');
    const back = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates2, S = window.__pc.S, t0 = S.pmem.walsh.t; M.swap('walsh'); const r = { v: S.vpart, wr: S.pcase.walsh.rides, pr: S.pcase.park.rides, paid: S.pmem.walsh.t - t0 }; M.swap('park'); return r; });
    if (back.v !== 'walsh' || back.wr !== before.wr || back.pr !== before.pr || back.paid !== 0) errs.push(vp.tag + ': swapping back did not give the ride back, or paid twice ' + JSON.stringify(back));
    const locked = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates2; M.cs().n = 1; const r = { can: M.canSwap(), sw: M.swap('castillo') }; M.openCard(); r.btn = document.querySelectorAll('#modal .pt2Go').length; window.__pc.closeModal(); return r; });
    if (locked.can || locked.sw || locked.btn) errs.push(vp.tag + ': a partner could be swapped after the first call ' + JSON.stringify(locked));
    // ---------- 264: the trust bar ----------
    const g = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates2, S = window.__pc.S; S.pcase.park = { rides: 3, stage: 1, out: null, last: -1 }; S.pmem.park.t = 40; const s0 = (S.stat || {}).ptGate || 0; const g1 = M.gated('park'); window.__pc.PART.afterCall(); const s1 = (S.stat || {}).ptGate || 0; S.pmem.park.t = 55; return { g1, g2: M.gated('park'), told: s1 - s0 }; });
    let alm = null; for (let i = 0; i < 120 && !alm; i++) { alm = await a.evaluate(() => { const t = document.getElementById('toast'), J = (window.__pc.S.jot || []).slice(-5).find((x) => /bumper/.test(x[1])); return t && /bumper/.test(t.textContent) ? t.textContent : J ? J[1] : null; }); if (!alm) await a.waitForTimeout(250); }
    console.log(vp.tag, 'gate', JSON.stringify(g), JSON.stringify(alm));
    if (!g.g1 || g.g2 || g.told !== 1) errs.push(vp.tag + ': the story scene did not wait for trust ' + JSON.stringify(g)); if (!alm) errs.push(vp.tag + ': Park did not almost say it');
    // ---------- 266: the pair streak ----------
    const st = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, M = MB.mates2, T = MB.mates.TALLY, S = window.__pc.S; M.PR('park').n = 0; const t0 = S.pmem.park.t, rows = [];
      for (let i = 0; i < 5; i++) { const c = {}; T.set(c, { g: 2, b: 0 }); M.streakRow(c); rows.push((c.mbRows || []).map((r) => r[1] + ': ' + r[4]).join('|')); }
      const t5 = S.pmem.park.t; const c = {}; T.set(c, { g: 1, b: 1 }); M.streakRow(c); return { rows, pay: t5 - t0, end: (c.mbRows || []).map((r) => r[1]), n: M.PR('park').n, best: M.PR('park').best }; });
    console.log(vp.tag, 'streak', JSON.stringify(st));
    if (st.pay !== 3 || st.n !== 0 || st.best !== 5 || st.rows[0] || !/Pair streak 3/.test(st.rows[2]) || !/\+2 trust/.test(st.rows[4]) || st.end[0] !== 'Pair streak ends') errs.push(vp.tag + ': the pair streak is wrong ' + JSON.stringify(st));
    // ---------- 254: a shift alone ----------
    await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates2, S = window.__pc.S; S.vpart = null; window.__pc.ptnHud(); M.cs().n = 0; M.X().solo = -1; M.soloLead(); });
    let chip = null; for (let i = 0; i < 200 && !chip; i++) { chip = await a.evaluate(() => { const c = [...document.querySelectorAll('.ackChip')].find((x) => /Riding alone/.test(x.textContent)); if (c) { const t = c.textContent; c.click(); return t; } return null; }); if (!chip) await a.waitForTimeout(250); }
    const solo = await a.evaluate(() => { const m = document.getElementById('modal'); return m && !m.hidden ? m.querySelectorAll('.pt2Go').length : -1; });
    if (!chip || solo !== 3) errs.push(vp.tag + ': the alone chip did not open the card with three choices ' + JSON.stringify({ chip, solo }));
    await a.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
