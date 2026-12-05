// the shift report in two screens at most (PLAN100 item 8): the first holds the grade, the one thing to work on, end
// of watch and the next-shift hook; everything else waits behind "The details", which opens and closes on a tap
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 420, height: 860 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=18';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.SS, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.SS.lows = [['Body camera', 'Off at contact']]; pc.closeModal(); pc.endOfWatch(); });
  await a.waitForSelector('#eNext', { timeout: 8000 });
  const r = await a.evaluate(() => { const m = document.querySelector('#rptMore'), b = document.querySelector('#rptMoreBtn'), rp = document.querySelector('.rpt');
    return { btn: !!b, hidden: m ? m.hidden : null, inner: m ? m.children.length : 0, h: rp ? rp.scrollHeight : 0, vh: innerHeight, work: !!document.querySelector('.rpt .rptWork'), grade: !!document.querySelector('.rptGrade') }; });
  console.log(JSON.stringify(r));
  if (!r.grade || !r.work) errs.push('the first screen lost the grade or the thing to work on');
  if (r.btn) { if (r.hidden !== true) errs.push('the details start open');
    if (r.h > r.vh * 2) errs.push('the first screen runs past two screens (' + r.h + ' px for a ' + r.vh + ' px window)');
    await a.click('#rptMoreBtn'); const o = await a.evaluate(() => [document.querySelector('#rptMore').hidden, document.querySelector('#rptMoreBtn').getAttribute('aria-expanded')]);
    if (o[0] !== false || o[1] !== 'true') errs.push('the details did not open on a tap');
    await a.click('#rptMoreBtn'); if (!(await a.evaluate(() => document.querySelector('#rptMore').hidden))) errs.push('the details did not close again'); }
  else if (r.h > r.vh * 2) errs.push('no details button and the report runs past two screens');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
