// directing traffic, a timeline, missed facts coming back (interaction recs 47, 37, 97): stopping before every switch
// moves traffic with no near misses; waving the cross street with a car in the box is a near miss; a fact missed on an
// earlier day makes the next call a review from that lesson
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&take');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // the rule: a near miss when the cross street is waved with a car in the box
  await a.evaluate(() => { window.__r = 'unset'; window.__td = window.__pc.late.TDIR.open({ where: 'Main and 4th' }, (r) => { window.__r = r; }); }); await a.waitForSelector('.tdirG.in');
  await a.evaluate(() => window.__td.signal('ew')); await a.waitForFunction(() => window.__td.state.box > 0, null, { timeout: 5000 }).catch(() => errs.push('no car entered the box on a go'));
  await a.evaluate(() => window.__td.signal('ns')); const n1 = await a.evaluate(() => window.__td.state.near); if (n1 !== 1) errs.push('waving the cross street with a car in the box was not a near miss (' + n1 + ')');
  await a.keyboard.press('Escape'); await a.waitForTimeout(300); if (await a.evaluate(() => window.__r) !== null) errs.push('Escape did not walk away');
  // by the book: stop, wait for the box to clear, switch; alternate every few seconds
  await a.evaluate(() => { window.__r = 'unset'; window.__td = window.__pc.late.TDIR.open({}, (r) => { window.__r = r; }); }); await a.waitForSelector('.tdirG.in');
  let m = 'ew'; for (let i = 0; i < 9; i++) { await a.evaluate((m) => window.__td.signal(m), m); await a.waitForTimeout(3200); await a.evaluate(() => window.__td.signal('stop')); await a.waitForFunction(() => window.__td.state.box === 0, null, { timeout: 5000 }); m = m === 'ew' ? 'ns' : 'ew'; if (await a.evaluate(() => window.__td.state.t) >= 40) break; }
  await a.evaluate(() => window.__td.skip(0)); await a.waitForSelector('.tdDone', { timeout: 5000 }); if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT }); await a.evaluate(() => document.querySelector('.tdDone').click()); await a.waitForTimeout(300);
  const r = await a.evaluate(() => window.__r); console.log('directing', JSON.stringify(r)); if (!r || r.near !== 0 || r.through < 15) errs.push('stopping before every switch did not run clean: ' + JSON.stringify(r));
  // the first time, the whistle works itself, then hands over with the clock reset (rec 96)
  await a.evaluate(() => { window.__r = 'unset'; window.__td = window.__pc.late.TDIR.open({ demo: true }, (r) => { window.__r = r; }); }); await a.waitForSelector('.tdirG.demo');
  await a.waitForTimeout(1500); const dm = await a.evaluate(() => window.__td.state.mode); if (dm !== 'ew') errs.push('the staged run did not wave traffic on its own (' + dm + ')');
  await a.waitForSelector('.tdirG.yours', { timeout: 12000 }).catch(() => errs.push('the staged run never handed over')); const st = await a.evaluate(() => window.__td.state); if (st.t > 2 || st.near) errs.push('the hand-over did not reset the clock: ' + JSON.stringify(st));
  await a.keyboard.press('Escape'); await a.waitForTimeout(300);
  await a.evaluate(() => { window.__fr = 'unset'; window.__pc.late.FLARES.open({ demo: true }, (q) => { window.__fr = q; }); }); await a.waitForSelector('.flareG.demo');
  await a.waitForSelector('.flareG.yours', { timeout: 15000 }).catch(() => errs.push('the staged flare run never handed over')); if (process.env.SHOT2) await a.screenshot({ path: process.env.SHOT2 });
  await a.keyboard.press('Escape'); await a.waitForTimeout(300); if (await a.evaluate(() => window.__fr) !== null) errs.push('Escape after the staged flare run did not walk away');
  // the call-taking seat: location first, then a safety question
  const ct = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); pc.late.DSEAT.open(); await new Promise((r) => setTimeout(r, 300)); const q = (k) => document.querySelector('.ctQs [data-q="' + k + '"]').click(); q('where'); await new Promise((r) => setTimeout(r, 100)); q('weap'); await new Promise((r) => setTimeout(r, 100)); q('what'); await new Promise((r) => setTimeout(r, 100)); const card = document.querySelector('.ctCard').textContent; document.getElementById('ctSend').click(); await new Promise((r) => setTimeout(r, 200)); return [card, !!document.querySelector('.dsUnits'), (pc.S.stat || {}).callTakeGood]; });
  console.log('call taking', JSON.stringify(ct).slice(0, 200)); if (!/LOCATION/.test(ct[0]) || !ct[1] || ct[2] !== 1) errs.push('the call-taking seat did not fill the card and hand to routing');
  await a.evaluate(() => window.__pc.closeModal());
  // a fact missed yesterday comes back as a review call
  const rv = await a.evaluate(() => { const pc = window.__pc, S = pc.S, les = pc.W.D.lessons[0], f = pc.L.factList([les])[0]; if (!f) return 'no fact'; S.fmiss = { [f.id]: Date.now() - 3 * 3600e3 }; for (let i = 0; i < 40; i++) { S.fback = {}; const m = pc.PACE.mood(); if (m.k === 'review' && m.late) return [m.les === les, !!S.fback[f.id]]; } return 'never'; });
  console.log('review', JSON.stringify(rv)); if (!Array.isArray(rv) || !rv[0] || !rv[1]) errs.push('a fact missed earlier did not come back as a review call');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
