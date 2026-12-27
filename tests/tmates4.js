// Partners part four (mates4.js, mech-v): 258 a partner who suits your style (Walsh and the Talker) pays +5 RP on a
// clean call, not on a call with a wrong choice, not for a style they don't suit; 259 six calls one way with a partner
// and they pick it up (a radio line in their voice), and calls handled that way then count as in step; 271 on a shift
// alone the most trusted partner leaves a note read when you get in the car, pinging an unfound spot; finding it
// pays 10 RP and next ride they ask about it (+1 trust); 275 a partner points at locker gear that fits your style, and
// wearing it pays +2 trust.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 }, vpart: 'walsh', pmem: { walsh: { t: 70, log: [] }, park: { t: 62, log: [] } }, pcase: { walsh: { rides: 5, stage: 1, out: null, last: -1 }, park: { rides: 4, stage: 1, out: null, last: -1 } } }, '&calm&seed=53');
    await a.evaluate(() => { const pc = window.__pc; pc.S.vpart = 'walsh'; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    let ok = false; for (let i = 0; i < 260 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.mates4); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push(vp.tag + ': mates4.js did not load'); break; }
    // ---------- 258 ----------
    const s = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, M = MB.mates4, T = MB.mates.TALLY, pc = window.__pc, B = pc.BLD, s0 = B.style; const run = (st, tal, way) => { B.style = () => st; const c = { way }; T.set(c, tal); const x0 = pc.S.xp; M.afterCall(c); B.style = s0; return { rp: pc.S.xp - x0, row: (c.mbRows || []).map((r) => r[1]).join('|') }; };
      return { talker: run('talker', { g: 2, b: 0 }, 'enforce'), wrong: run('talker', { g: 2, b: 1 }, 'enforce'), other: run('observer', { g: 2, b: 0 }, 'enforce'), line: (B.style = () => 'talker', M.suitLine('walsh')) }; });
    console.log(vp.tag, 'suit', JSON.stringify(s));
    if (!(s.talker.rp >= 5) || !/In step with Walsh/.test(s.talker.row) || s.wrong.row || s.other.row || !/that's you/.test(s.line)) errs.push(vp.tag + ': the style pairing is wrong ' + JSON.stringify(s));
    // ---------- 259 ----------
    const l = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, M = MB.mates4, pc = window.__pc, r0 = pc.radio; window.__rad = []; pc.radio = (w, m) => { window.__rad.push([w, m]); return r0(w, m); }; const B = pc.BLD, s0 = B.style; B.style = () => null; M.X().hab.walsh = {};
      for (let i = 0; i < 6; i++) M.habit({ way: 'talk' }, { k: 'walsh' }); const c = { way: 'talk' }; MB.mates.TALLY.set(c, { g: 2, b: 0 }); const x0 = pc.S.xp; M.afterCall(c); B.style = s0; return { learned: M.X().learned.walsh, rp: pc.S.xp - x0, row: (c.mbRows || []).map((r) => r[4]).join('|') }; });
    let heard = null; for (let i = 0; i < 160 && !heard; i++) { heard = await a.evaluate(() => { const f = (window.__rad || []).find((x) => x[0] === 'Walsh' && /learned it|talked a guy/i.test(x[1])); return f ? f[1] : null; }); if (!heard) await a.waitForTimeout(250); }
    console.log(vp.tag, 'learn', JSON.stringify(l), JSON.stringify(heard));
    if (l.learned !== 'talk' || !(l.rp >= 5) || !/picked up talking/.test(l.row)) errs.push(vp.tag + ': the partner did not pick up the habit ' + JSON.stringify(l)); if (!heard) errs.push(vp.tag + ': no radio line when Walsh picked it up');
    // ---------- 271 ----------
    const n = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates4, pc = window.__pc, S = pc.S; S.vpart = null; M.X().note = null; pc.MEM.shiftNo; M.onShift(); const no = M.X().note; if (!no) return { none: 1, secrets: (pc.W.secrets || []).length };
      pc.P.inCar = true; return { k: no.k, id: no.id, where: no.where }; });
    if (n.none) errs.push(vp.tag + ': no note on a shift alone ' + JSON.stringify(n)); else {
      let rd = null; for (let i = 0; i < 120 && !rd; i++) { rd = await a.evaluate(() => { const t = document.getElementById('toast'), J = (window.__pc.S.jot || []).find((x) => /note on the dash/.test(x[1])); return t && /note on the dash/.test(t.textContent) ? t.textContent : J ? J[1] : null; }); if (!rd) await a.waitForTimeout(250); }
      await a.screenshot({ path: shots + '/tmechv_ptnote_' + vp.tag + '.png' });
      console.log(vp.tag, 'note', JSON.stringify(n), JSON.stringify(rd));
      if (!rd || !/Walsh|-W/.test(rd)) errs.push(vp.tag + ': the note was not read from the most trusted partner ' + JSON.stringify(rd));
      const x0 = await a.evaluate((id) => { const S = window.__pc.S; S.found = S.found || {}; S.found[id] = 1; return S.xp; }, n.id);
      let paid = null; for (let i = 0; i < 120 && !paid; i++) { paid = await a.evaluate((x0) => (window.__pc.S.xp - x0 >= 10 ? window.__pc.S.xp - x0 : null), x0); if (!paid) await a.waitForTimeout(250); }
      if (!paid) errs.push(vp.tag + ': finding the tip did not pay');
      const ask = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, M = MB.mates4, S = window.__pc.S; S.vpart = 'walsh'; const t0 = S.pmem.walsh.t; const c = { way: 'observe' }; MB.mates.TALLY.set(c, { g: 0, b: 1 }); M.afterCall(c); return S.pmem.walsh.t - t0; });
      if (ask !== 1) errs.push(vp.tag + ': the partner did not ask about the tip ' + ask); }
    // ---------- 275: a gear tip ----------
    const g = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.mates4, I = await import('./items.js'), pc = window.__pc, S = pc.S, B = pc.BLD, s0 = B.style; S.vpart = 'park'; B.style = () => 'observer';
      const it = I.ITEMS.find((x) => x.slot && x.perk && x.perk.per > 0); S.items = Object.assign({}, S.items, { [it.id]: 1 }); S.gear = Object.assign({}, S.gear); delete S.gear[it.slot]; M.X().gt = null; M.X().tip = null; window.__rad = []; M.gearShift(); B.style = s0; const t = M.X().tip; return { id: it.id, slot: it.slot, name: it.name, tip: t && t.id }; });
    let tipped = null; for (let i = 0; i < 200 && !tipped; i++) { tipped = await a.evaluate((n) => { const f = (window.__rad || []).find((x) => x[0] === 'Park' && x[1].indexOf(n) >= 0); return f ? f[1] : null; }, g.name); if (!tipped) await a.waitForTimeout(400); }
    console.log(vp.tag, 'gear', JSON.stringify(g), JSON.stringify(tipped));
    if (!g.tip || !tipped) errs.push(vp.tag + ': no gear tip from Park ' + JSON.stringify(g));
    else { const t0 = await a.evaluate((g) => { const S = window.__pc.S; S.gear[g.slot] = g.id; return S.pmem.park.t; }, g); let t1 = t0; for (let i = 0; i < 40 && t1 === t0; i++) { await a.waitForTimeout(250); t1 = await a.evaluate(() => window.__pc.S.pmem.park.t); } if (t1 !== t0 + 2) errs.push(vp.tag + ': wearing the tip did not pay ' + t0 + ' -> ' + t1); }
    await a.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
