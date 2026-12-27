// covers academy/padglyph.js, academy/polish.js (desktop rec 145): after a pad press the act button wears the pad's A, the
// Menu button wears Start and the other action-bar key caps step aside; a key press switches back to the caps; a
// PlayStation pad (054c) gets its cross. In a talk, the focused choice wears A where its number was.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=3&calm');
  await a.evaluate(() => { const B = (v) => ({ pressed: v > .5, value: v }); window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)', b: Array.from({ length: 17 }, () => 0), ax: [0, 0, 0, 0] }; navigator.getGamepads = () => [{ connected: true, id: window.__pad.id, axes: window.__pad.ax, buttons: window.__pad.b.map(B) }]; window.dispatchEvent(new Event('gamepadconnected')); });
  await a.waitForFunction(() => document.querySelectorAll('style').length && [...document.querySelectorAll('style')].some((s) => s.textContent.includes('padOn')), null, { timeout: 10000 }).catch(() => errs.push('the pad glyphs never loaded'));
  const press = async (i) => { await a.evaluate((i) => { window.__pad.b[i] = 1; }, i); await a.waitForTimeout(250); await a.evaluate((i) => { window.__pad.b[i] = 0; }, i); await a.waitForTimeout(250); };
  await press(13); /* D-pad down: no action on the street, just the pad in use */
  const on = await a.waitForFunction(() => document.body.classList.contains('padOn'), null, { timeout: 3000 }).then(() => true, () => false); if (!on) errs.push('a pad press did not switch to pad glyphs');
  const look = await a.evaluate(() => { const cap = (id) => { const e = document.getElementById(id); if (!e) return null; const cs = getComputedStyle(e, '::after'); return cs.display === 'none' ? 'none' : cs.backgroundImage.slice(0, 40); }; const ab = document.getElementById('actBtn'); return { car: cap('bCar'), menu: cap('bPause'), act: ab ? getComputedStyle(ab, '::before').backgroundImage.slice(0, 40) : 'no act button', a: getComputedStyle(document.body).getPropertyValue('--padA').includes('3ddc84') }; });
  console.log('pad', JSON.stringify(look)); await a.screenshot({ path: (process.env.SHOTS || __dirname) + '/w_padglyph_1280.png' }).catch(() => {});
  if (look.car !== 'none') errs.push('the Car key cap still shows with a pad'); if (!/url/.test(look.menu || '')) errs.push('Menu does not wear the Start glyph'); if (!look.a) errs.push('not the Xbox A glyph');
  if (look.act !== 'no act button' && !/url/.test(look.act)) errs.push('the act button does not wear A');
  await a.keyboard.press('Shift'); const back = await a.evaluate(() => !document.body.classList.contains('padOn')); if (!back) errs.push('a key press did not switch back to key caps');
  const car2 = await a.evaluate(() => getComputedStyle(document.getElementById('bCar'), '::after').display); if (car2 === 'none') errs.push('the Car key cap did not come back');
  await a.evaluate(() => { window.__pad.id = 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)'; }); await press(13);
  const ps = await a.evaluate(() => document.body.classList.contains('padOn') && getComputedStyle(document.body).getPropertyValue('--padA').includes('7aa7ff')); if (!ps) errs.push('a PlayStation pad did not get its cross');
  // a talk: the focused choice wears A
  await a.evaluate(() => window.__pc.dlg([['narr', 'Test.'], ['choice', [{ t: 'First way' }, { t: 'Second way' }], 'Pick one.']]));
  await a.waitForSelector('#dlg .dlgOpts button', { timeout: 15000 }).catch(() => a.click('#dlg').then(() => a.waitForSelector('#dlg .dlgOpts button', { timeout: 10000 }))).catch(() => errs.push('no choice to look at'));
  await press(13); const kk = await a.evaluate(() => { const bs = [...document.querySelectorAll('#dlg .dlgOpts button')]; const f = bs.find((x) => x === document.activeElement) || bs[0]; if (f && document.activeElement !== f) f.focus(); const k = f && f.querySelector('.kk'); return k ? [getComputedStyle(k).backgroundImage.slice(0, 30), getComputedStyle(k).color] : null; });
  console.log('choice', JSON.stringify(kk)); if (!kk || !/url/.test(kk[0])) errs.push('the focused choice does not wear A: ' + JSON.stringify(kk));
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
