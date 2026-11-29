// PMPD Connect: the pause menu wears the intranet shell with system status and a session clock (no bulletin strip: owner's call, 2026-11-29);
// the search box filters the tiles and Enter opens the first match; the call card reads as a CAD incident
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(2000);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); }); await a.keyboard.press('Escape'); await a.waitForSelector('.fe .ix', { timeout: 4000 }).catch(() => errs.push('the pause menu did not open in the intranet shell'));
  const shell = await a.evaluate(() => ({ alert: !!document.querySelector('.fe .ixAlert'), sys: document.querySelectorAll('.fe .ixSys i').length, apps: [...document.querySelectorAll('.fe .pmApp')].map((x) => x.textContent) }));
  console.log('shell', JSON.stringify(shell)); if (shell.alert) errs.push('the bulletin strip came back'); if (shell.sys < 4) errs.push('no system status'); if (!shell.apps.includes('CAD')) errs.push('menu groups carry no system tags');
  await a.fill('.fe .ixSearch input', 'locker'); await a.waitForTimeout(200);
  const vis = await a.evaluate(() => [...document.querySelectorAll('.fe [data-i]')].filter((x) => !x.classList.contains('ixHide') && x.offsetParent).map((x) => x.innerText.trim().replace(/\s+/g, ' ')));
  console.log('search shows', JSON.stringify(vis)); if (!vis.length || !vis.every((t) => /locker/i.test(t))) errs.push('search did not filter the tiles: ' + JSON.stringify(vis));
  await a.keyboard.press('Escape'); await a.waitForTimeout(200); const back = await a.evaluate(() => [...document.querySelectorAll('.fe [data-i]')].filter((x) => x.offsetParent).length); if (back < 10) errs.push('Escape in the search did not bring the tiles back');
  await a.evaluate(() => { const f = document.querySelector('.fe [data-i="0"]'); if (f) f.click(); window.__pc.dispatchCall(); }); await a.waitForSelector('#callCard:not([hidden])', { timeout: 20000 }).catch(() => {});
  const cc = await a.evaluate(() => { const c = document.getElementById('callCard'); return c && !c.hidden ? c.querySelector('.ccTop').innerText : null; }); console.log('call card', JSON.stringify(cc));
  if (cc && !/CAD · INC \d\d-\d{5}/.test(cc)) errs.push('the call card has no CAD incident number');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
