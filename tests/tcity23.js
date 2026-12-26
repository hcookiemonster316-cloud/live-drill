// The city remembers (city23.js): 174 regulars who count you a friend point the way and hold a gate in a foot chase;
// 187 a call handled well, with nothing from that place for three shifts, gets dispatch's word once.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=23');
  await a.evaluate(async () => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; await (await import('./mechb.js')).MB.c14(); });
  let ok = false; for (let i = 0; i < 80 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.fcHelp); if (!ok) await a.waitForTimeout(250); } if (!ok) errs.push('city23.js did not load');
  // ---------- 174 ----------
  const none = await a.evaluate(async () => (await import('./mechb.js')).MB.fcHelp().length);
  if (none) errs.push('helpers came with no friends on the beat');
  await a.evaluate(() => { const pc = window.__pc, S = pc.S, R = pc.regs.filter((r) => !r.n.cat); S.npc[R[0].n.id] = 4; S.npc[R[1].n.id] = 3; });
  await a.evaluate(() => { const F = window.__pc.FOOT || (window.__pc.late || {}).FOOT; window.__fr = null; F.open({ wet: false }, (r) => { window.__fr = r; }); });
  const seen = []; for (let i = 0; i < 90; i++) { const r = await a.evaluate(() => ({ t: (document.querySelector('.fcOut') || {}).textContent || '', n: ((window.__pc.S.c23 || {}).helped || []).length, done: !!document.querySelector('.fcDone') })); if (r.t && seen.indexOf(r.t) < 0) { seen.push(r.t); if (/That way/.test(r.t)) await a.screenshot({ path: shots + '/tmechp_chasehelp_desk.png' }); } if (r.n >= 2 || r.done) break; await a.waitForTimeout(250); }
  const hp = await a.evaluate(() => ((window.__pc.S.c23 || {}).helped || []).map((h) => h.k)); console.log('helpers', JSON.stringify(hp), seen.join(' | ').slice(0, 300));
  if (!hp.length || hp[0] !== 'point') errs.push('no friend pointed the way in the chase'); if (!seen.some((t) => /That way|gate/.test(t))) errs.push('the chase never showed a helper');
  await a.evaluate(() => { const d = document.querySelector('.fcDone'); if (d) d.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
  // ---------- 187 ----------
  const q = await a.evaluate(() => { const pc = window.__pc, S = pc.S; pc.WV().emit('call', { title: 'Noise complaint upstairs', where: 'Bay Street Lofts', did: pc.W.did }, { n: 2, right: 2, choices: [] }); const sh0 = pc.MEM.shiftNo;
    pc.WV().emit('shift'); const early = !!Object.values(S.c23.fix).find((f) => f.said); S.c23.fix[pc.W.did + ':Bay Street Lofts'].sh = sh0 - 3; const sh3 = sh0 - 3; /* MEM.shiftNo is read-only: age the entry instead */ pc.WV().emit('shift'); const f = S.c23.fix[pc.W.did + ':Bay Street Lofts']; return { early, said: f && f.said, st: (S.stat || {}).quietHeld || 0, keys: Object.keys(S.c23.fix), sh: [sh0, sh3] }; });
  console.log('quiet', JSON.stringify(q)); if (q.early || !q.said || !q.st) errs.push('a fix that lasted three shifts was not said once');
  const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['chasehelp', 'quietheld'].filter((k) => !all.some((e) => e[0] === k) || !H.MECHANICS[k]); });
  if (ht.length) errs.push('no How to Play page for ' + ht.join(', '));
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
