// (tbacknav: Android Back; tback is the smooth-pass back-to-tab test)
// Android's Back closes the top layer (mobile rec 243): on a Pixel-sized phone, Back closes the full map, then from the
// street opens the pause menu, then asks "Press back again to leave", and the game page never goes away
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  const cx = await b.newContext({ viewport: { width: 412, height: 839 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }); const a = await cx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  const url = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7';
  await a.goto(url);
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const clear = () => a.evaluate(() => { const pc = window.__pc; try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); try { pc.late.unpause(); } catch (e) {} });
  await a.waitForTimeout(2500); await clear(); await a.waitForFunction(() => history.state && history.state.pcTrap, null, { timeout: 4000 }).catch(() => errs.push('no back trap on the street'));
  const back = async () => { await a.evaluate(() => history.back()); await a.waitForTimeout(500); };
  // the map
  await a.click('#bMap').catch(() => {}); await a.waitForTimeout(600); console.log('map open:', await a.evaluate(() => [document.querySelector('.fmap') && document.querySelector('.fmap').className, JSON.stringify(history.state), history.length]));
  await back(); console.log('after back:', await a.evaluate(() => [document.querySelector('.fmap') && document.querySelector('.fmap').className, JSON.stringify(history.state)])); const mapGone = await a.evaluate(() => !document.querySelector('.fmap.in') && !document.querySelector('.fmap .fmBox')); if (!mapGone) errs.push('Back did not close the map');
  // the street: pause
  await clear(); await a.waitForFunction(() => history.state && history.state.pcTrap, null, { timeout: 3000 }).catch(() => {});
  await back(); const pause = await a.evaluate(() => { const f = document.getElementById('fe'); return !f.hidden && f.classList.contains('pauseBg'); }); if (!pause) errs.push('Back on the street did not open the pause menu');
  // pause: asks first
  await a.waitForFunction(() => history.state && history.state.pcTrap, null, { timeout: 3000 }).catch(() => {});
  await back(); const asked = await a.evaluate(() => ({ t: (document.querySelector('.backNote:not([hidden])') || {}).textContent || '', pause: !document.getElementById('fe').hidden, url: location.href }));
  console.log('map closed', mapGone, '| pause opened', pause, '| asked', JSON.stringify(asked.t));
  if (!/back again to leave/i.test(asked.t)) errs.push('no "Press back again to leave" from the pause menu');
  if (!asked.pause) errs.push('the pause menu closed on the first Back');
  if (!/academy/.test(asked.url)) errs.push('left the game page');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
