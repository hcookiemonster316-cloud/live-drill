// covers academy/menus.js (the pause menu, promotion card, transfers and Leave for now; lazy)
// covers academy/game.js (leaveNow, resumeAt, the pause menu), academy/howto.js: mobile 409, stop anywhere, continue
// anywhere. Mid-shift with a call up, Menu > Leave for now saves the spot, the clock and the call and goes to the title;
// the next start of the same shift lands on the same spot with the "Picked up where you left off" card, the partner's (or
// dispatch's) line on the radio, and the call you left back as the next one. Polish22.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS ? process.env.SHOTS + '/' : '';
(async () => { const errs = []; const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { vpart: 'walsh', cfg: { callCine: false } }, '&seed=7&calm');
  await a.evaluate(() => { const pc = window.__pc; for (let k = 0; k < 30; k++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit) return; if (x) pc.dropCall(); } });
  const before = await a.evaluate(() => { const pc = window.__pc; return { x: pc.P.x, y: pc.P.y, did: pc.W.did, call: (pc.curCall || {}).title }; }); console.log('before', JSON.stringify(before));
  await a.evaluate(() => document.getElementById('bPause').click());
  await a.waitForFunction(() => [...document.querySelectorAll('.pmT')].some((x) => /Leave for now/.test(x.innerText)), null, { timeout: 8000 }).catch(() => errs.push('no Leave for now in the menu'));
  await Promise.all([a.waitForNavigation({ timeout: 15000 }).catch(() => errs.push('leaving did not go to the title')), a.evaluate(() => [...document.querySelectorAll('.pmT')].find((x) => /Leave for now/.test(x.innerText)).click())]);
  const saved = await a.evaluate(() => JSON.parse(localStorage.getItem('patrolcity:v1')));
  if (!saved.resume || !saved.resume.left) errs.push('no checkpoint marked as a chosen leave'); if (before.call && !(saved.followCalls || []).some((f) => f.left && f.title === before.call)) errs.push('the call was not kept');
  // a reload of a chosen leave doesn't skip the title: the start screen waits
  await a.waitForSelector('#start:not([hidden])', { timeout: 20000 }).catch(() => errs.push('no start screen after leaving'));
  await a.evaluate(() => { window.__seen = ''; new MutationObserver(() => { const bn = document.getElementById('banner'); if (bn && !bn.hidden) window.__seen += '|' + bn.innerText; }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); });
  await a.click('#stGo'); await a.waitForTimeout(300); await a.evaluate(() => { const d = document.getElementById('mDone'); if (d) d.click(); });
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.P, null, { timeout: 20000 });
  await a.waitForFunction(() => /Picked up where you left off/.test(window.__seen + ((document.getElementById('banner') || {}).innerText || '')), null, { timeout: 25000 }).catch(() => errs.push('no Picked up card'));
  await a.screenshot({ path: SHOTS + 'w_leave.png' });
  const after = await a.evaluate(() => { const pc = window.__pc; return { x: pc.P.x, y: pc.P.y, did: pc.W.did, resume: !!pc.S.resume }; }); console.log('after', JSON.stringify(after));
  if (after.did !== before.did || Math.hypot(after.x - before.x, after.y - before.y) > .2) errs.push('not back on the same spot');
  // the partner riding with you this shift (or dispatch) says something about the break
  await a.waitForFunction(() => /long lunch|didn't touch anything|Pick it up where you left it|back in service/.test(document.body.innerText + JSON.stringify((window.__pc.radioLog && window.__pc.radioLog()) || '')), null, { timeout: 15000 }).catch(() => errs.push('no partner line'));
  if (before.call) { await a.waitForFunction((t) => window.__pc.curCall && window.__pc.curCall.title === t, before.call, { timeout: 30000 }).catch(() => errs.push('the call did not come back')); }
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
