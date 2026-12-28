// Partners (mates.js, mech-u): 252 a partner at 70+ trust catches one mistake a shift on a typed call (approach.js):
// the wrong move never lands, the choice comes back without it, +2 trust, a debrief row, and only once a shift; a
// temptation save is refused while a conduct matter is open; 256 every debrief gets one line from the partner, praise
// only when clean and rare; 268 a clean call of three right choices ends on a fist bump that pays a point of trust.
// Satisfaction 53/54 (Mech-AC, moment.js): the save and the bump play on the two officers on the stage; shots tmechac_*.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1280, height: 800, tag: 'desk' }, { width: 390, height: 844, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 }, vpart: 'walsh', pmem: { walsh: { t: 80, log: [] } } }, '&calm&seed=41');
    await a.evaluate(() => { const pc = window.__pc; pc.S.vpart = 'walsh'; pc.S.pmem = pc.S.pmem || {}; pc.S.pmem.walsh = { t: 80, log: [] }; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 200 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.mates && !!(await import('./mechb.js')).MB.apx); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push(vp.tag + ': mates.js did not load'); break; }
    // ---------- 252 on a real call ----------
    await a.evaluate(() => { const pc = window.__pc, W = pc.W, l = W.lots.find((x) => x.kind === 'shop' && x.door) || W.lots.find((x) => x.door); if (pc.curCall) pc.dropCall();
      const c = { title: 'Shoplifting at a corner store, suspect left', text: 'Caller reports it. Respond and handle.', prio: 2, x: l.door[0] + .5, y: l.door[1] + .5, where: l.name || 'the address', kind: l.kind, les: 4, t0: 0, accepted: true, pre: null, rep: null, cons: null, cover: 'Ofc. Diaz' }; window.__lastCall = c; pc.P.x = c.x; pc.P.y = c.y + 1; pc.openCallScene(c); });
    let got = null; for (let i = 0; i < 200 && !got; i++) { got = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.apx, c = window.__lastCall, d = document.getElementById('dlg'); if (!d || d.hidden) return null; const T = M.TYPES.find((x) => x.id === c.apx);
        const bs = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]:not([disabled])')]; if (!T || !bs.length) { if (!bs.length) d.click(); return null; } const bad = bs.find((x) => T.bad.some((o) => x.innerText.indexOf(o[1]) >= 0)); if (!bad) { if (!bs.some((x) => T.ok.some((o) => x.innerText.indexOf(o[1]) >= 0))) { bs[0].click(); return null; } return { none: 1 }; } /* a choice before the approach (the cover unit): take the first */
        const n = bs.length, t = bad.innerText; bad.click(); return { n, t }; }); if (!got) await a.waitForTimeout(150); }
    if (!got || got.none) errs.push(vp.tag + ': no typed choice with a mistake to pick ' + JSON.stringify(got)); else {
      let back = null; for (let i = 0; i < 120 && !back; i++) { back = await a.evaluate(async (t) => { const M = (await import('./mechb.js')).MB.apx, T = M.TYPES.find((x) => x.id === window.__lastCall.apx), d = document.getElementById('dlg'); const bs = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]:not([disabled])')]; if (bs.length) { if (bs.some((x) => T.ok.concat(T.bad).some((o) => x.innerText.indexOf(o[1]) >= 0))) return bs.map((x) => x.innerText.replace(/\s+/g, ' ').trim()); bs[0].click(); return null; } d.click(); return null; }, got.t); /* past any interruption, to the approach choice again */ if (!back) await a.waitForTimeout(150); }
      await a.screenshot({ path: shots + '/tmechu_ptsave_' + vp.tag + '.png' });
      const st = await a.evaluate(() => { const pc = window.__pc, S = pc.S; return { save: (S.stat || {}).ptSave || 0, t: S.pmem.walsh.t, rows: (window.__lastCall.mbRows || []).map((r) => r[1]), miss: (S.stat || {}).apprMiss || 0 }; });
      console.log(vp.tag, 'save', JSON.stringify(st), 'back', JSON.stringify(back));
      if (st.save !== 1) errs.push(vp.tag + ': the partner did not catch the mistake'); if (st.miss) errs.push(vp.tag + ': the caught mistake still counted'); if (!(st.t >= 82)) errs.push(vp.tag + ': the save did not build trust ' + st.t);
      if (!back || back.length !== got.n - 1 || back.some((x) => x.indexOf(got.t.replace(/\s+/g, ' ').slice(0, 20)) >= 0)) errs.push(vp.tag + ': the choice did not come back without the mistake ' + JSON.stringify(back));
      if (!st.rows.some((r) => /caught one/.test(r))) errs.push(vp.tag + ': no debrief row for the save');
      // play it out picking the right moves, then read the debrief
      await C.play(a, { choose: (ch) => 0, right: () => true });
      let qr = null; for (let i = 0; i < 80 && !qr; i++) { qr = await a.evaluate(() => (window.__lastCall.mbRows || []).find((r) => /says$/.test(r[1])) || null); if (!qr) await a.waitForTimeout(250); } /* the row rides into the debrief with the others (epic.js afterCall, c.mbRows) */
      console.log(vp.tag, 'quote', JSON.stringify(qr)); if (!qr || qr[1] !== 'Walsh says' || !/^".+"$/.test(qr[4])) errs.push(vp.tag + ': no line from the partner for the debrief ' + JSON.stringify(qr));
      await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} }); }
    // ---------- once a shift, and conduct ----------
    const once = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates, pc = window.__pc; const o = { t: 'x', bad: 1 }, L = [o, { t: 'y' }, { t: 'z' }]; const again = M.save(o, L, 'q', 'miss');
      pc.S.mem.shift++; const C0 = pc.COND && pc.COND.state; if (C0) { C0.pending = C0.pending || []; C0.pending.push({ id: 'test', sh: 0 }); } const o2 = { t: 'x', bad: 1 }, tempt = M.save(o2, [o2, { t: 'y' }], 'q', 'tempt'); if (C0) C0.pending.pop();
      const o3 = { t: 'x', bad: 1 }, miss = M.save(o3, [o3, { t: 'y' }, { t: 'z' }], 'q', 'miss'); return { again, tempt, cond: !!C0, miss, reply: o3.reply && o3.reply[2] && o3.reply[2][1].length }; });
    console.log(vp.tag, 'once', JSON.stringify(once)); if (once.again) errs.push(vp.tag + ': a second save in the same shift'); if (once.cond && once.tempt) errs.push(vp.tag + ': a temptation was covered while on notice'); if (!once.miss || once.reply !== 2) errs.push(vp.tag + ': no save on a new shift ' + JSON.stringify(once));
    // ---------- 256 praise is rare; 268 the fist bump ----------
    const q = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates, out = []; for (let i = 0; i < 4; i++) { const c = {}; M.TALLY.set(c, { g: 3, b: 0 }); out.push(M.quoteFor(c).tier); } const r = {}; M.TALLY.set(r, { g: 0, b: 2 }); out.push(M.quoteFor(r).tier); return out; });
    console.log(vp.tag, 'tiers', q.join(',')); if (q[0] !== 'clean' || q[1] === 'clean' || q[2] === 'clean' || q[4] !== 'rough') errs.push(vp.tag + ': praise is not rare or a rough call was not frank ' + q);
    const t0 = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates, c = {}; M.TALLY.set(c, { g: 3, b: 0 }); M.onCall(c, { n: 3, right: 3 }); return window.__pc.S.pmem.walsh.t; });
    // 54: the bump plays on the two officers (moment.js): a staged two-shot through the pacing director, not a chip
    let bump = null; for (let i = 0; i < 240 && !bump; i++) { bump = await a.evaluate(() => { const S = window.__pc.S; if ((S.stat || {}).ptBumpStaged) return 1; const d = document.getElementById('dlg'); if (d && !d.hidden) { const o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); } else if (!document.getElementById('modal').hidden) window.__pc.closeModal(); return null; }); /* past whatever conversation the city opened meanwhile, as a player would */ if (!bump) await a.waitForTimeout(250); }
    const shotsB = []; for (const ms of [250, 700, 1150, 1700]) { await a.waitForTimeout(ms === 250 ? 250 : ms - shotsB[shotsB.length - 1]); shotsB.push(ms); await a.screenshot({ path: shots + '/tmechac_bump_' + vp.tag + '_' + ms + '.png' }); }
    const chip = await a.evaluate(() => [...document.querySelectorAll('.ackChip')].some((x) => /fist/i.test(x.textContent)));
    let said = null; for (let i = 0; i < 60 && !said; i++) { said = await a.evaluate(() => { const d = document.getElementById('dlg'), t = d && !d.hidden ? d.innerText : ''; return /Don't make it weird|That one was good/.test(t) ? t : null; }); if (!said) await a.waitForTimeout(150); }
    await a.waitForTimeout(1200); await a.screenshot({ path: shots + '/tmechac_bump_' + vp.tag + '_line.png' });
    const t1 = await a.evaluate(() => window.__pc.S.pmem.walsh.t); console.log(vp.tag, 'bump', JSON.stringify({ bump, chip, t0, t1, said: said && said.slice(0, 120) }));
    if (!bump || t1 !== t0 + 1) errs.push(vp.tag + ': no staged fist bump or it did not pay ' + JSON.stringify({ bump, t0, t1, dbg: await a.evaluate(() => { const p = window.__pc; return { beats: p.PACE.beats, pace: p.PACE.dbg, busy: p.busy(), onCall: !!p.curCall, cls: document.body.className }; }) })); if (chip) errs.push(vp.tag + ': the bump is still a chip');
    if (!said || !/(Don't make it weird\.|Yeah\. That one was good\.)/.test(said)) errs.push(vp.tag + ': the partner\'s line after the bump did not print in full ' + JSON.stringify(said));
    await a.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
