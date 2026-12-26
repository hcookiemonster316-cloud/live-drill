// Career, part nine (career21.js): 162 coach Cadet Pike through two calls (the way that fits the person; the Field
// Instructor ribbon; a fact reviewed); 164 the tier's capstone call at its tenth rank (every question right passes;
// a miss brings it back); 165 a career track from Guide that leans the call mix and can be switched.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { xp: 1300, calls: 60, cash: 100, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=21');
  await a.evaluate(async () => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; const MB = (await import('./mechb.js')).MB; await MB.c14(); });
  let ok = false; for (let i = 0; i < 80 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.trackPick); if (!ok) await a.waitForTimeout(250); } if (!ok) errs.push('career21.js did not load');
  // ---------- 162 ----------
  const ft = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, MB = (await import('./mechb.js')).MB; S.fto2 = { sh: pc.MEM.shiftNo, n: 0, ok: 0 };
    const mk = () => ['choice', [{ t: 'a', wayName: 'Talk it through', eff: 'quiet' }, { t: 'b', wayName: 'Look it over first', eff: 'observe' }, { t: 'c', wayName: 'By the book', eff: 'direct' }]];
    const out = []; for (let i = 0; i < 2; i++) { const c = { title: 'Man refusing to leave a bus shelter', rules: { intent: 'nervous' }, les: 0 }, lines = [['narr', 'x'], mk()]; MB.c18gen(c, lines, 'caller');
      const ch = lines.find((l) => l[0] === 'choice' && /Coach him/.test(l[2] || '')); if (!ch) { out.push('no coach choice'); continue; } const right = ch[1].find((o) => /Talk it through/.test(o.t)); right.fx(); pc.WV().emit('call', c, { n: 1, right: 1, choices: [] }); out.push(c.ftoMate ? 'ok' : 'unmarked'); }
    const MBc = (await import('./career14.js')); return { out, done: !!S.fto2.done, ok: S.fto2.ok, st: (S.stat || {}).ftoMate || 0, rib: MBc.RIB.some((r) => r[0] === 'teach' && r[3](S.stat || {}, S)) }; });
  console.log('fto', JSON.stringify(ft)); if (ft.out.join() !== 'ok,ok' || !ft.done || ft.ok !== 2 || !ft.rib) errs.push('coaching Pike did not run two calls to the ribbon: ' + JSON.stringify(ft));
  // ---------- 164 ----------
  const cap = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, L = pc.L; let xp = 1300; while (L.rankFull(xp).sub < 10 && xp < 20000) xp += 10; S.xp = xp; const m = await import('./career21.js'); const due = m.capDue();
    S.followCalls = []; m.capTick && 0; return { xp, due, tier: L.rankFull(xp).tier }; });
  if (!cap.due) errs.push('no capstone due at the tenth rank: ' + JSON.stringify(cap));
  for (let i = 0; i < 30; i++) { if (await a.evaluate(() => (window.__pc.S.followCalls || []).some((f) => f.cap))) break; await a.waitForTimeout(250); }
  const cp = await a.evaluate(() => { const pc = window.__pc, S = pc.S, f = (S.followCalls || []).find((x) => x.cap); if (!f) return null; pc.WV().emit('call', { title: f.title, prio: f.prio }, { n: 2, right: 1, choices: [] }); const miss = !S.cap.done[S.cap.t] && !S.cap.title;
    S.cap.title = f.title; pc.WV().emit('call', { title: f.title, prio: f.prio }, { n: 2, right: 2, choices: [] }); return { miss, done: !!S.cap.done[S.cap.t], log: (S.carLog || []).some((x) => x[0] === 'capstone') }; });
  console.log('capstone', JSON.stringify(cp)); if (!cp) errs.push('the capstone call was never sent'); else if (!cp.miss || !cp.done || !cp.log) errs.push('the capstone did not wait on a miss and pass on a clean run');
  // ---------- 165 ----------
  const tk = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, L = pc.L, MB = (await import('./mechb.js')).MB; let xp = 1300; while (L.rankFull(xp).tier < 5 && xp < 40000) xp += 100; S.xp = xp; S.vpart = null; S.cfg.rideWith = 'any';
    const row = MB.mentorRow(); MB.trackPick(); return { row: /YOUR TRACK/.test(row), modal: !!document.querySelector('.c21T') }; });
  if (!tk.row || !tk.modal) errs.push('no track row or picker at Guide');
  await a.screenshot({ path: shots + '/tmechp_track_desk.png' });
  await a.click('[data-trk="inv"]'); await a.waitForTimeout(300);
  const tl = await a.evaluate(async () => { const S = window.__pc.S, MB = (await import('./mechb.js')).MB; return { k: S.track2, theft: MB.ptLean(['Phone stolen at the bus stop', 2, 'any', 'x']), noise: MB.ptLean(['Noise complaint upstairs', 2, 'any', 'x']) }; });
  console.log('track', JSON.stringify(tl)); if (tl.k !== 'inv' || !(tl.theft > tl.noise)) errs.push('the investigations track did not lean the call mix');
  const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['ftomate', 'capstone', 'track'].filter((k) => !all.some((e) => e[0] === k) || !H.MECHANICS[k]); });
  if (ht.length) errs.push('no How to Play page for ' + ht.join(', '));
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
