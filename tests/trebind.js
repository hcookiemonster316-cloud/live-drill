// rebind every key (desktop rec 78): Settings › Controls puts any street action on another key; a taken key swaps;
// the new key does the job, the old one goes quiet, held movement walks and stops, and Reset brings the defaults back
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = [], fail = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=3');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ ch: 'fa', cs: '1-Alpha-12', home: 0, unlocked: [0, 1], shift: 'day', unit: 'patrol', sound: false, seenIntro: 1, seenCine: 1, tutDone: 1, cfg: { autoQ: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 }); await a.waitForTimeout(2500);
  const clear = () => a.evaluate(() => { document.querySelectorAll('#modal:not([hidden]) #mClose,#modal:not([hidden]) #mDone').forEach((x) => x.click()); document.querySelectorAll('.tCard').forEach((x) => x.click()); });
  await clear();
  await a.evaluate(() => window.__pc.POL.controlsPanel(() => { const f = document.querySelector('.fe'); if (f) f.hidden = true; }));
  await a.waitForSelector('.kbCols [data-a="map"]');
  const n = await a.evaluate(() => document.querySelectorAll('.kbCols [data-a]').length); if (n < 18) fail.push('only ' + n + ' actions can be rebound');
  await a.click('.kbCols [data-a="map"]'); await a.keyboard.press('n');
  let k = await a.evaluate(() => window.__pc.S.cfg.keys || {}); if (k.map !== 'n') fail.push('map did not move to N: ' + JSON.stringify(k));
  // a taken key swaps: Talk goes to C, so the car takes E
  await a.click('.kbCols [data-a="use"]'); await a.keyboard.press('c');
  k = await a.evaluate(() => window.__pc.S.cfg.keys || {}); if (k.use !== 'c' || k.car !== 'e') fail.push('no swap: ' + JSON.stringify(k));
  const msg = await a.evaluate(() => (document.querySelector('.kbSwap') || {}).innerText || ''); if (!/moved to E/.test(msg)) fail.push('the swap was not said: ' + msg);
  // a number key stays where it is
  await a.click('.kbCols [data-a="look"]'); await a.keyboard.press('3'); k = await a.evaluate(() => window.__pc.S.cfg.keys || {}); if (k.look) fail.push('look took a number key');
  await a.click('.kbCols [data-a="up"]'); await a.keyboard.press('i');
  await a.screenshot({ path: 'trebind_panel.png' });
  await a.click('#kbBack'); await a.waitForTimeout(300); await clear();
  // the new map key opens the map; the old one does nothing
  await a.waitForFunction(() => document.getElementById('dlg').hidden && document.getElementById('modal').hidden, null, { timeout: 8000 }).catch(() => fail.push('the street never cleared'));
  await a.keyboard.press('m'); await a.waitForTimeout(600); if (await a.evaluate(() => !!document.querySelector('.fmap'))) { fail.push('M still opens the map'); await a.keyboard.press('Escape'); await a.waitForTimeout(400); }
  await a.keyboard.press('n'); await a.waitForSelector('.fmap', { timeout: 4000 }).catch(() => fail.push('N did not open the map'));
  await a.screenshot({ path: 'trebind_map.png' }); await a.keyboard.press('Escape'); await a.waitForFunction(() => !document.querySelector('.fmap'), null, { timeout: 4000 }).catch(() => {}); await a.waitForTimeout(500);
  // held movement on the new key walks, and the old one doesn't
  const pos = () => a.evaluate(() => [window.__pc.P.x, window.__pc.P.y]);
  let p0 = await pos(); await a.keyboard.down('w'); await a.waitForTimeout(700); await a.keyboard.up('w'); await a.waitForTimeout(400); let p1 = await pos(); if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > .3) fail.push('W still walks');
  p0 = await pos(); await a.keyboard.down('i'); await a.waitForTimeout(900); await a.keyboard.up('i'); await a.waitForTimeout(500); p1 = await pos(); if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < .3) fail.push('I does not walk');
  const p2 = await pos(); await a.waitForTimeout(600); const p3 = await pos(); if (Math.hypot(p3[0] - p2[0], p3[1] - p2[1]) > .2) fail.push('the walk did not stop when I came up');
  // the help sheet shows your keys
  for (let i = 0; i < 14 && !(await a.evaluate(() => !!document.querySelector('.keySheet'))); i++) { await clear(); await a.evaluate(() => { document.querySelectorAll('.lorePop [data-a="ok"], .promo .promoBox button, .rv [data-a="keep"]').forEach((x) => x.click()); const d = document.getElementById('dlg'); if (!d.hidden) { const l = d.querySelector('.dlgLeave'); if (l) { l.click(); l.click(); } } }); await a.keyboard.press('F1'); await a.waitForTimeout(600); } await a.waitForSelector('.keySheet', { timeout: 5000 }); const sheet = await a.evaluate(() => document.querySelector('.keySheet').innerText); if (!/N\s*City map/i.test(sheet.replace(/\n/g, ' ')) && !/City map\s*N/i.test(sheet.replace(/\n/g, ' '))) fail.push('the key sheet does not show N for the map');
  await a.click('#ksKeys'); await a.waitForSelector('#kbReset'); await a.click('#kbReset'); k = await a.evaluate(() => window.__pc.S.cfg.keys || {}); if (Object.keys(k).length) fail.push('reset left ' + JSON.stringify(k));
  const all = fail.concat(errs.slice(0, 3)); await b.close(); console.log(all.length ? 'ERRORS ' + all.join(' / ') : 'no errors'); })();
