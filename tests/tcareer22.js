// Career, part ten (career22.js): 156 the less-lethal course's scenario certifies on two of three; in a tense talk the
// Taser shows only once certified and running hot; within policy (active aggression, tension 80+, cover called) it ends
// the talk lawfully, otherwise it is excessive force and conduct.js files it.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { xp: 1300, calls: 60, cash: 900, stat: { shifts: 15 }, cal: { day: 6 }, courses: { cew: 1 }, courseEve: 'Less-Lethal: Conducted Energy Weapon' }, '&calm&seed=22');
  await a.evaluate(async () => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; await (await import('./mechb.js')).MB.c14(); });
  let ok = false; for (let i = 0; i < 80 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.cewClass); if (!ok) await a.waitForTimeout(250); } if (!ok) errs.push('career22.js did not load');
  // the scenario: pick the within-policy line each time
  await a.evaluate(async () => { window.__cd = 0; (await import('./mechb.js')).MB.cewClass(() => { window.__cd = 1; }); });
  for (let i = 0; i < 60; i++) { const d = await a.evaluate(() => { if (window.__cd) return true; document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click()); const d = document.getElementById('dlg'); if (d.hidden) return false; const os = [...d.querySelectorAll('.dlgOpts [data-k]')]; const good = os.find((o) => /holstered|Call "Taser|cuff him/.test(o.textContent)); if (good) good.click(); else if (os.length) os[0].click(); else d.click(); return false; }); if (d) break; await a.waitForTimeout(220); }
  const cert = await a.evaluate(() => ({ c: !!(window.__pc.S.certs || {}).cew, eve: window.__pc.S.courseEve, log: (window.__pc.S.carLog || []).some((x) => /Less-Lethal/.test(x[1])) })); console.log('cert', JSON.stringify(cert));
  if (!cert.c || cert.eve || !cert.log) errs.push('the scenario did not certify');
  // in the talk
  const t = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, C = await import('./career22.js'), P = { p: { who: 'Dale M.' }, T: 50, log: [], t0: performance.now() };
    const lowBtn = MB.cewBtn(P); P.T = 70; const hiBtn = MB.cewBtn(P);
    const run = (st) => { document.body.insertAdjacentHTML('beforeend', '<div id="cewT">' + MB.cewBtn(st) + '</div>'); let how = null; MB.cewWire(st, (h) => { how = h; }); document.getElementById('deCew').click(); document.getElementById('cewT').remove(); return how; };
    const pend0 = window.__pc.COND.state.pending.length;
    const bad = run({ p: { who: 'Dale M.' }, T: 70, log: [], t0: performance.now() }); const pend1 = window.__pc.COND.state.pending.length;
    const st2 = { p: { who: 'Dale M.' }, T: 88, tellMiss: 1, backup: 1, log: [], t0: performance.now() }; const good = run(st2);
    return { lowBtn, hi: /Taser/.test(hiBtn), bad, filed: pend1 - pend0, good, text: st2.cewT || '' }; });
  console.log('talk', JSON.stringify(t)); if (t.lowBtn) errs.push('the Taser showed in a calm talk'); if (!t.hi) errs.push('no Taser in a hot talk once certified');
  if (t.bad !== 'lose' || t.filed !== 1) errs.push('a Taser on someone only loud was not lost and filed'); if (t.good !== 'cew' || !/Within policy/.test(t.text)) errs.push('a within-policy Taser did not end the talk lawfully');
  const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return !all.some((e) => e[0] === 'lesslethal') || !H.MECHANICS.lesslethal; });
  if (ht) errs.push('no How to Play page for lesslethal');
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
