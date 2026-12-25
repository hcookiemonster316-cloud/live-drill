// a clean stop ends friendly (mechanics item 34): run both, stamp VERIFIED on a clean stop and a green check sweeps the
// desk, the driver thanks you, the small answer plays and the block's trust rises; a stop where you skipped a run, or a
// flagged one, gets none of it
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.STOPC, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); window.__bt = 0; const bt = pc.blockTrust; pc.blockTrust = (n) => { window.__bt += n; return bt(n); }; });
  const run = async (variant, runs, pick) => { await a.evaluate((v) => { window.__answerLog = []; window.__res = null; window.__bt = 0; window.__pc.late.STOPC.open({ tag: 'Florida tag GHT-418', who: 'Dale Mercer' }, v, (r) => { window.__res = r; }); }, variant);
    await a.waitForSelector('.scBox'); for (const r of runs) { await a.click('[data-run="' + r + '"]'); await a.waitForTimeout(500); }
    await a.click('[data-v="' + pick + '"]'); await a.waitForTimeout(1300); await a.screenshot({ path: 'tcleanstop_' + variant + runs.length + '.png' });
    const s = await a.evaluate(() => ({ sweep: !!document.querySelector('.scSweep'), thanks: (document.querySelector('.scThanks') || {}).textContent || '', ans: (window.__answerLog || []).join(), bt: window.__bt }));
    await a.waitForFunction(() => window.__res, null, { timeout: 5000 }).catch(() => errs.push(variant + ': the stop never finished')); s.res = await a.evaluate(() => window.__res); return s; };
  const c = await run('clean', ['tag', 'lic'], 'ok'); console.log('clean', JSON.stringify(c));
  if (!c.sweep) errs.push('no green check sweep on a clean stop'); if (!/Dale Mercer: "/.test(c.thanks)) errs.push('the driver did not thank you: ' + c.thanks);
  if (!/small/.test(c.ans)) errs.push('no small answer on a clean stop: ' + c.ans); if (c.bt !== 1) errs.push('block trust did not rise by one: ' + c.bt); if (!c.res || !c.res.clean) errs.push('the result does not say clean');
  const fed = await a.evaluate(() => ({ n: (window.__pc.S.stat || {}).cleanStop || 0, t: window.__pc.S.cleanStop })); if (fed.n !== 1 || !fed.t) errs.push('the clean stop did not feed the Community rows: ' + JSON.stringify(fed));
  await a.waitForTimeout(400);
  const h = await run('clean', ['tag'], 'ok'); console.log('half', JSON.stringify(h)); if (h.sweep || h.thanks || h.bt) errs.push('a stop with one run skipped still got the clean ending');
  await a.waitForTimeout(400);
  const f = await run('suspended', ['tag', 'lic'], 'lic'); console.log('flag', JSON.stringify(f)); if (f.sweep || f.thanks || f.bt) errs.push('a flagged stop got the clean ending');
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
