// the debrief's Approach row explains itself (mechanics item 38): a workable way in names what you chose, the way that
// fits and why; a way in nobody chose says so instead of "a different opening"; the best way names itself right, and
// after a miss on the same question it says the lesson stuck
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=3');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.POL, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  const row = (o) => a.evaluate(async (o) => { const pc = window.__pc; pc.closeModal(); const apx = { q: 'The car sat all shift. Before you roll?', why: 'A car that sat all shift can have a soft tire or a leak. Thirty seconds finds it first.', opts: [{ t: 'Quick walk-around: tires, leaks, lights', eff: 'smart' }, { t: 'Jump in and go, it was fine this morning', eff: 'direct' }] };
    await new Promise((r) => pc.POL.debrief(Object.assign({ title: 'Test call', where: 'Main', prio: 3, right: 2, n: 2, fast: true, resp: 30, qs: [], xp: 40, apx }, o), r) || setTimeout(r, 400)); await new Promise((r) => setTimeout(r, 300));
    const r = [...document.querySelectorAll('.dbfRow')].find((x) => /Approach/.test(x.innerText)); return r ? r.innerText.replace(/\n+/g, ' | ') : null; }, o);
  const ok = await row({ approach: 'ok', eff: 'direct', pick0: 'Jump in and go, it was fine this morning' }); console.log('workable:', ok);
  if (!ok || !/5\/10/.test(ok) || !/you chose “Jump in and go/.test(ok) || !/What fits here: “Quick walk-around/.test(ok) || !/soft tire/.test(ok)) errs.push('a workable way in does not name the way that fits and why: ' + ok);
  // the next time the same question comes up, the way that fits wears the notebook mark (and only that one)
  const marks = () => a.evaluate(async () => { const m = await import('./callplay.js'), T = m.approachTable({ isNight: () => false, hourNow: () => 12, FX: {} }), r = T.find((x) => /^The car sat/.test(x.q)); return r.opts.map((o) => o.t); });
  let mk = await marks(); console.log('marked:', mk); if (!/^📓 Quick walk-around/.test(mk[0] || '') || mk.slice(1).some((t) => /📓/.test(t))) errs.push('the way that fits is not marked on the next call: ' + mk);
  if (process.env.SHOT) { await a.waitForTimeout(1600); await a.screenshot({ path: process.env.SHOT }); }
  const none = await row({ approach: null, eff: undefined, pick0: '"Hi, I\'m Officer Reyes."' }); console.log('none:', none);
  if (!none || !/0\/10/.test(none) || !/No way in was chosen/.test(none) || /you chose/.test(none) || !/Quick walk-around/.test(none)) errs.push('a way in nobody chose is not said plainly: ' + none);
  const good = await row({ approach: 'good', eff: 'smart', pick0: 'Quick walk-around: tires, leaks, lights' }); console.log('good:', good);
  if (!good || !/10\/10/.test(good) || !/Right for this call/.test(good) || !/this one stuck/.test(good)) errs.push('the right way after a miss does not say it stuck: ' + good);
  mk = await marks(); if (mk.some((t) => /📓/.test(t))) errs.push('the mark stays after the right way stuck: ' + mk);
  const again = await row({ approach: 'good', eff: 'smart', pick0: 'Quick walk-around: tires, leaks, lights' }); if (!again || /stuck/.test(again)) errs.push('"it stuck" repeats: ' + again);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
