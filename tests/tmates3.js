// Partners part three (mates3.js, mech-v): 265 on a call with a person who has something going on, a button beside
// the first choice asks the partner for a read (their line, in place of the pause); taking it pays +1 trust once a
// shift; 263 ignoring it on a call that goes wrong sends them quiet (-2 trust, no save, a short debrief line), and a
// talk over coffee at the diner brings them back (+3, $3); 269 between midnight and five the diner offers a coffee
// for them (+2).
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
async function talk(a, pickRe) { for (let i = 0; i < 80; i++) { const r = await a.evaluate((re) => { const d = document.getElementById('dlg'); if (!d || d.hidden) return 'done'; const bs = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')]; if (bs.length) { const b = bs.find((x) => new RegExp(re).test(x.innerText)) || bs[0]; b.click(); return 'pick'; } d.click(); return 'adv'; }, pickRe); if (r === 'done') return true; await a.waitForTimeout(200); } return false; }
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, cash: 40, stat: { shifts: 15 }, cal: { day: 6 }, vpart: 'walsh', pmem: { walsh: { t: 72, log: [] } } }, '&calm&seed=47');
    await a.evaluate(() => { const pc = window.__pc; pc.S.vpart = 'walsh'; pc.S.pmem.walsh = { t: 72, log: [] }; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 240 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.mates3); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push(vp.tag + ': mates3.js did not load'); break; }
    await a.evaluate(() => { const m = document.getElementById('modal'); if (m && !m.hidden) window.__pc.closeModal(); });
    // ---------- 265: ask for a read on a real call ----------
    await a.evaluate(() => { const pc = window.__pc, W = pc.W, l = W.lots.find((x) => x.kind === 'houses' && x.door) || W.lots.find((x) => x.door);
      const c = { title: 'Neighbor dispute over a fence line', text: 'Caller says the neighbor is yelling at her. Respond and handle.', prio: 2, x: l.door[0] + .5, y: l.door[1] + .5, where: l.name || 'the address', kind: l.kind, les: 4, t0: 0, accepted: true, pre: null, rep: null, cons: null, cover: 'Ofc. Diaz' }; window.__lastCall = c; pc.P.x = c.x; pc.P.y = c.y + 1; pc.openCallScene(c); });
    let btn = null; for (let i = 0; i < 160 && !btn; i++) { btn = await a.evaluate(async () => { const c = window.__lastCall, d = document.getElementById('dlg'); if (!d || d.hidden) return null; if (c.rules && !c.rules.intent) c.rules.intent = 'nervous'; c.ptRead = 0; const M = (await import('./mechb.js')).MB.mates3; M.scan(); const b = d.querySelector('.pt3Ask'); if (b) return b.textContent; if (!d.querySelector('.dlgOpts [data-k]')) d.click(); return null; }); if (!btn) await a.waitForTimeout(200); }
    if (!btn) errs.push(vp.tag + ': no ask-for-a-read button on the call'); else {
      await a.evaluate(() => document.querySelector('#dlg .pt3Ask').click()); await a.waitForTimeout(250);
      const rd = await a.evaluate(() => { const r = document.querySelector('#dlg .pt3Read'); return { read: r && r.textContent, quiet: !!document.querySelector('#dlg .dlgQuiet'), btn: !!document.querySelector('#dlg .pt3Ask'), intent: window.__lastCall.rules.intent }; });
      await a.screenshot({ path: shots + '/tmechv_ptread_' + vp.tag + '.png' });
      console.log(vp.tag, 'read', JSON.stringify(rd));
      if (!rd.read || !/Walsh/.test(rd.read) || rd.quiet || rd.btn) errs.push(vp.tag + ': the read did not show in place of the pause ' + JSON.stringify(rd));
      const took = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates3, S = window.__pc.S, t0 = S.pmem.walsh.t; M.onChoice({ t: 'x', good: 1 }); return { d: S.pmem.walsh.t - t0, row: (window.__lastCall.mbRows || []).map((r) => r[1]).join('|') }; });
      if (took.d !== 1 || !/took Walsh's read/.test(took.row)) errs.push(vp.tag + ': taking the read did not pay ' + JSON.stringify(took));
      await talk(a, '.'); for (let i = 0; i < 6; i++) { await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} }); await a.waitForTimeout(300); await talk(a, '.'); } }
    // ---------- 263: ignored, it goes wrong, they go quiet ----------
    const q = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, M = MB.mates3, S = window.__pc.S, t0 = S.pmem.walsh.t, c = { _pt3ask: window.__pc.MEM.shiftNo, _pt3k: 'walsh', _pt3ign: 1 }; MB.mates.TALLY.set(c, { g: 0, b: 2 }); M.afterCall(c);
      const o = { t: 'x', bad: 1 }; MB.mates.X().save = -1; S.pmem.walsh.t = 80; const saved = MB.mates.save(o, [o, { t: 'y' }, { t: 'z' }], 'q', 'miss'); S.pmem.walsh.t = t0 - 2; const qq = {}; MB.mates.TALLY.set(qq, { g: 3, b: 0 });
      return { d: (S.pmem.walsh.t - t0), quiet: !!M.quiet('walsh'), row: (c.mbRows || []).map((r) => r[1]).join('|'), saved, tier: MB.mates.quoteFor(qq).tier, ask: M.canAsk({ rules: { intent: 'calm' } }, { k: 'walsh' }) }; });
    console.log(vp.tag, 'quarrel', JSON.stringify(q));
    if (q.d !== -2 || !q.quiet || !/went quiet/.test(q.row) || q.saved || q.tier !== 'quiet' || q.ask) errs.push(vp.tag + ': the quarrel is wrong ' + JSON.stringify(q));
    // ---------- 263: the talk at the diner ----------
    const at = await a.evaluate(() => { const pc = window.__pc, l = pc.W.lots.find((x) => x.kind === 'diner' && x.door); if (!l) return null; pc.P.x = l.door[0] + .5; pc.P.y = l.door[1] + 1.2; pc.P.path = []; return l.name; });
    if (!at) errs.push(vp.tag + ': no diner in the district'); else {
      const before = await a.evaluate(() => ({ cash: window.__pc.S.cash, t: window.__pc.S.pmem.walsh.t }));
      let chip = null; for (let i = 0; i < 200 && !chip; i++) { chip = await a.evaluate(async () => { try { if (window.__pc.curCall) window.__pc.dropCall(); } catch (e) {} (await import('./mechb.js')).MB.mates3.walkUp(); const c = [...document.querySelectorAll('.ackChip')].find((x) => /Talk it out/.test(x.textContent)); if (!c) { const rv = document.querySelector('.rv [data-a="keep"]'); if (rv) rv.click(); } /* another chip in the one slot (a partner offer) holds ours up to its 10 s; a reveal pauses the game (CI 52106924562) */ if (c) { const t = c.textContent, m0 = window.__pc.S.cash; c.click(); window.__paid = m0 - window.__pc.S.cash; return t; } return null; }); if (!chip) await a.waitForTimeout(250); }
      if (!chip) errs.push(vp.tag + ': no talk chip at the diner'); else {
        await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmechv_ptrepair_' + vp.tag + '.png' });
        await talk(a, 'should have listened|right about');
        const aft = await a.evaluate(async () => ({ paid: window.__paid, t: window.__pc.S.pmem.walsh.t, quiet: !!(await import('./mechb.js')).MB.mates3.quiet('walsh') }));
        console.log(vp.tag, 'repair', chip, JSON.stringify(before), JSON.stringify(aft));
        if (aft.quiet || aft.t !== before.t + 3 || aft.paid !== 3) errs.push(vp.tag + ': the talk did not repair it ' + JSON.stringify(aft)); }
      // ---------- 269: coffee on a long night ----------
      const c0 = await a.evaluate(() => { const pc = window.__pc; pc.hourNow = () => 2; return pc.S.pmem.walsh.t; });
      let cof = null; for (let i = 0; i < 200 && !cof; i++) { cof = await a.evaluate(async () => { try { if (window.__pc.curCall) window.__pc.dropCall(); } catch (e) {} (await import('./mechb.js')).MB.mates3.walkUp(); const c = [...document.querySelectorAll('.ackChip')].find((x) => /a coffee/.test(x.textContent)); if (!c) { const rv = document.querySelector('.rv [data-a="keep"]'); if (rv) rv.click(); } /* another chip in the one slot (a partner offer) holds ours up to its 10 s; a reveal pauses the game (CI 52106924562) */ if (c) { const t = c.textContent; c.click(); return t; } return null; }); if (!cof) await a.waitForTimeout(250); }
      if (!cof) errs.push(vp.tag + ': no coffee chip late at night'); else { await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmechv_ptcoffee_' + vp.tag + '.png' }); await talk(a, '.'); const c1 = await a.evaluate(() => window.__pc.S.pmem.walsh.t); if (c1 !== c0 + 2) errs.push(vp.tag + ': the coffee did not pay ' + c0 + ' -> ' + c1); }
      const again = await a.evaluate(async () => (await import('./mechb.js')).MB.mates3.walkUp()); if (again) errs.push(vp.tag + ': a second coffee chip in one shift'); }
    await a.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
