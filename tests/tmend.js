// the way back (PLAN100 item 28): after a discipline you're on notice for a few clean shifts in a row; a wrong starts
// the count over; finishing it signs the notice off (standing bonus, a line in the file, Castillo on the radio)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=14';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, stat: { shifts: 10 },
    cond: { standing: 50, file: [{ id: 'bribe', what: 'x', out: 'Written reprimand', sh: 9 }], debuffs: [], pending: [], mend: { need: 3, done: 1, sh: 9, what: 'Written reprimand' } } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, C = pc.COND; const f0 = C.fileHtml(); S.stat.shifts = 11; C.endWatch(); const d1 = S.cond.mend && S.cond.mend.done;
    S.stat.shifts = 12; S.cond.pending.push({ id: 'x', sh: 12 }); C.endWatch(); const reset = S.cond.mend && S.cond.mend.done; S.cond.pending = [];
    const st0 = S.cond.standing; for (let i = 13; i < 16; i++) { S.stat.shifts = i; C.endWatch(); } await new Promise((ok) => setTimeout(ok, 1600));
    return { f0: /On notice: 1 of 3/.test(f0), d1, reset, done: !S.cond.mend, gain: S.cond.standing - st0, file: S.cond.file.map((x) => x.out).join(','), radio: (document.getElementById('radio') || {}).textContent || '' }; });
  console.log(JSON.stringify(r).slice(0, 400));
  if (!r.f0) errs.push('the file does not show the notice'); if (r.d1 !== 2) errs.push('a clean shift did not count'); if (r.reset !== 0) errs.push('a wrong did not start the count over');
  if (!r.done || !/Back in good standing/.test(r.file)) errs.push('finishing did not sign the notice off'); if (!(r.gain >= 12)) errs.push('no standing bonus: ' + r.gain);
  if (!/signed/i.test(r.radio)) errs.push('Castillo did not say it on the radio');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
