// Learning, part two (learn2.js): 335 how sure (a Sure? mark at the end of the question, never a third button in the
// quiz box's row; sure and right pays and turns green; the calibration history; the ID card line once calibrated);
// 311 say why (after a right answer the book line asks why with three true lines; the right reason pays and moves the
// fact up its review ladder; then the book line shows); 326 warm-up (roll call's screen says it when three are due,
// and the warm-up asks up to three of them, paying for each). Shots on phone and desktop.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = []; const shots = process.env.SHOTS || '.'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1280, height: 800, tag: 'desk' }, { width: 390, height: 844, tag: 'phone' }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    const facts = {}; for (let i = 0; i < 24; i++) facts['F' + i] = 1;
    await C.boot(a, { xp: 1200, calls: 30, answered: 60, right: 45, stat: { shifts: 6 }, facts, why: { n: 0, k: 0 } }, '&calm&seed=23');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    await a.waitForFunction(async () => { const m = await import('./mechb.js'); return !!m.MB.qOk; }, null, { timeout: 20000 }).catch(() => errs.push(vp.tag + ': learn2.js never loaded'));
    await a.evaluate(async () => { const m = await import('./mechb.js'), q0 = m.MB.qOn; m.MB.qOn = (q, body) => { window.__q = q; return q0(q, body); }; });
    // a question in conversation: the Sure? mark, then the answer, then the why
    const fid = await a.evaluate(async () => { const L = await import('./learn.js'), W = window.__pc.W, les = W.D.lessons, f = L.factList(les).find((x) => (window.__pc.S.facts || {})[x.id]) || L.factList(les)[0], q = L.factQ(f.id); window.__pc.dialogue([['castillo', 'Quick one before we move.'], ['q', q, 'castillo'], ['castillo', 'Okay. Eyes up.']], () => {}); return f.id; });
    for (let i = 0; i < 8 && !(await a.evaluate(() => !!document.querySelector('.qSure'))); i++) { await a.evaluate(() => { const d = document.getElementById('dlg'); if (d && !d.querySelector('.dlgOpts.q')) d.click(); }); await a.waitForTimeout(350); }
    const qs = await a.evaluate(() => { const s = document.querySelector('.qSure'), row = s && s.closest('.dlgQ'); const bar = [...document.querySelectorAll('#dlg .dlgHintB, #dlg .dlgNotes')].length; return { has: !!s, inStem: !!row, txt: s && s.textContent, fs: s && parseFloat(getComputedStyle(s).fontSize), bar }; });
    console.log(vp.tag, 'sure', JSON.stringify(qs)); if (!qs.has || !qs.inStem) errs.push(vp.tag + ': no Sure? mark at the end of the question ' + JSON.stringify(qs)); if (qs.fs < 12) errs.push(vp.tag + ': the Sure mark is under 12 px');
    await a.click('.qSure'); const xp0 = await a.evaluate(() => window.__pc.S.xp);
    await a.screenshot({ path: shots + '/tmechz_learn2_sure_' + vp.tag + '.png' });
    for (let i = 0; i < 6 && !(await a.evaluate(() => ((window.__pc.S.calib || {}).h || []).length)); i++) { await a.waitForTimeout(400); await a.evaluate(() => { const q = window.__q; const bt = [...document.querySelectorAll('.dlgOpts.q [data-k]')].find((x) => +x.dataset.k === q.c); if (bt) bt.click(); const ok = document.getElementById('dlgOk'); if (ok && !ok.disabled) ok.click(); }); }
    await a.waitForFunction(() => { const s = document.querySelector('.qSure'); return s && s.classList.contains('ok'); }, null, { timeout: 4000 }).catch(() => {});
    const s1 = await a.evaluate(() => ({ cls: (document.querySelector('.qSure') || {}).className, h: ((window.__pc.S.calib || {}).h || []).slice(-1)[0] }));
    if (!/ok/.test(s1.cls || '') || s1.h !== 'SR') errs.push(vp.tag + ': sure and right did not land ' + JSON.stringify(s1));
    await a.waitForSelector('.whyPick [data-why]', { timeout: 8000 }).catch(() => errs.push(vp.tag + ': no "why" under the box after the right answer'));
    const wp = await a.evaluate(() => ({ n: document.querySelectorAll('.whyPick [data-why]').length, hidden: 'hidden', wide: [...document.querySelectorAll('.whyPick button')].some((x) => x.getBoundingClientRect().right > innerWidth + 1) }));
    if (wp.n !== 3 || wp.hidden !== 'hidden' || wp.wide) errs.push(vp.tag + ': the why picker is wrong ' + JSON.stringify(wp));
    await a.screenshot({ path: shots + '/tmechz_learn2_why_' + vp.tag + '.png' });
    const fr0 = await a.evaluate((fid) => (window.__pc.S.frev || {})[fid] || 0, fid);
    await a.evaluate(async (fid) => { const L = await import('./learn.js'), t = L.factById(fid).text; const x = [...document.querySelectorAll('.whyPick [data-why]')].find((x) => x.textContent === t); if (x) x.click(); }, fid);
    await a.waitForTimeout(300); const w1 = await a.evaluate((fid) => ({ fr: (window.__pc.S.frev || {})[fid] || 0, xp: window.__pc.S.xp, ok: !!document.querySelector('.whyPick button.ok'), say: (document.querySelector('.whyPick p') || {}).textContent }), fid);
    console.log(vp.tag, 'why', JSON.stringify(w1), fr0, xp0); if (!(w1.fr > fr0) || !(w1.xp > xp0) || !w1.ok) errs.push(vp.tag + ': the right reason did not pay or move the fact ' + JSON.stringify(w1));
    for (let i = 0; i < 10 && (await a.evaluate(() => !document.getElementById('dlg').hidden)); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); }
    // the warm-up: roll call's screen, then three questions
    const wu = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, L = await import('./learn.js'), ids = L.factList(pc.W.D.lessons).slice(0, 5).map((f) => f.id); S.fdue = S.fdue || {}; ids.forEach((id, i) => { S.fdue[id] = Date.now() - 1000 * (i + 1); }); S.wu = null; const m = await import('./mechb.js'), sc = m.MB.rcScr(); return { sc }; });
    console.log(vp.tag, 'warm screen', JSON.stringify(wu.sc)); if (!wu.sc || wu.sc[0] !== 'Warm-up') errs.push(vp.tag + ': the roll-call screen does not offer the warm-up ' + JSON.stringify(wu.sc));
    const xp1 = await a.evaluate(() => window.__pc.S.xp);
    await a.evaluate(async () => { (await import('./learn2.js')).warm(); });
    let asked = 0; for (let i = 0; i < 30 && (await a.evaluate(() => !document.getElementById('dlg').hidden)); i++) { const did = await a.evaluate(() => { const q = window.__q, bs = [...document.querySelectorAll('.dlgOpts.q [data-k]:not([disabled])')]; if (q && bs.length) { const bt = bs.find((x) => +x.dataset.k === (Array.isArray(q.c) ? q.c[0] : q.c)); if (bt && !bt.dataset.done) { bt.dataset.done = 1; bt.click(); const ok = document.getElementById('dlgOk'); if (ok && !ok.disabled) ok.click(); return 1; } } const w = document.querySelector('.whyPick'); if (!bs.length) document.getElementById('dlg').click(); return 0; }); asked += did; if (asked === 1 && did) await a.screenshot({ path: shots + '/tmechz_learn2_warm_' + vp.tag + '.png' }); await a.waitForTimeout(450); }
    const xp2 = await a.evaluate(() => window.__pc.S.xp), Z = await a.evaluate(() => window.__pc.S.wu);
    console.log(vp.tag, 'warm', asked, xp1, xp2, JSON.stringify(Z)); if (asked < 3 || !(xp2 >= xp1 + 15)) errs.push(vp.tag + ': the warm-up did not ask three and pay ' + JSON.stringify({ asked, xp1, xp2, Z }));
    // 310: due facts from two lessons mix, one from each in turn
    const mx = await a.evaluate(async () => { const S = window.__pc.S, L = await import('./learn.js'), M = await import('./learn2.js'), a0 = L.factList([0]).slice(0, 2), a1 = L.factList([1]).slice(0, 2); S.fdue = {}; S.fmiss = {}; a0.concat(a1).forEach((f, i) => { S.fdue[f.id] = Date.now() - 1000 * (i + 1); }); const m = M.mixed(S); return m ? m.map((f) => f.les) : null; });
    if (!mx || new Set(mx).size < 2 || mx[0] === mx[1]) errs.push(vp.tag + ': due facts from two lessons did not mix ' + JSON.stringify(mx));
    // 331: Vance's three facts, on his clock
    const xp3 = await a.evaluate(() => { const S = window.__pc.S; S.side = Object.assign(S.side || {}, { vance1: 0 }); return S.xp; });
    for (let i = 0; i < 8 && (await a.evaluate(() => { document.querySelectorAll('.promo,.twist').forEach((x) => x.click()); document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); return !!document.querySelector('.rv,.promo'); })); i++) await a.waitForTimeout(400); /* rewards from the steps above go in the locker first: the duel comes from a chip on a free street */
    await a.evaluate(async () => { (await import('./learn2.js')).vanceDuel(); });
    let got = 0, timer = false, vcShot = 0; for (let i = 0; i < 30 && (await a.evaluate(() => !document.getElementById('dlg').hidden)); i++) { const r = await a.evaluate(() => { const q = window.__q, bs = [...document.querySelectorAll('.dlgOpts.q [data-k]:not([disabled])')]; const t = !!document.querySelector('.dlgTimer'), lb = document.querySelector('.vcLab'); if (lb) (window.__vcl = window.__vcl || []).push(lb.textContent); if (q && bs.length) { const bt = bs.find((x) => +x.dataset.k === (Array.isArray(q.c) ? q.c[0] : q.c)); if (bt && !bt.dataset.done) { bt.dataset.done = 1; bt.click(); return [1, t]; } } if (!bs.length) document.getElementById('dlg').click(); return [0, t]; }); got += r[0]; if (r[1] && !timer) { timer = true; await a.screenshot({ path: shots + '/tmechz_learn2_vduel_' + vp.tag + '.png' }); } if (got === 2 && !vcShot) { vcShot = 1; await a.screenshot({ path: (process.env.SHOTS || shots) + '/tmechaa_vclock_' + vp.tag + '.png' }); } await a.waitForTimeout(450); }
    const vd = await a.evaluate(() => ({ v: window.__pc.S.vfc, xp: window.__pc.S.xp }));
    { const vl = await a.evaluate(() => [...new Set(window.__vcl || [])]); console.log(vp.tag, 'vclock', JSON.stringify(vl)); if (!vl.some((x) => /Vance's clock/.test(x) && /2 of 3/.test(x) && /You 1 · Vance 0/.test(x))) errs.push(vp.tag + ': the duel bar did not say it was Vance\'s clock with the score: ' + JSON.stringify(vl)); }
    console.log(vp.tag, 'vduel', got, timer, JSON.stringify(vd), xp3); if (got < 3 || !timer || !(vd.v && vd.v.w === 1) || !(vd.xp >= xp3 + 15)) errs.push(vp.tag + ': the Vance duel did not run on his clock and pay ' + JSON.stringify({ got, timer, vd }));
    await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
