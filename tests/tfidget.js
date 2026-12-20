// the cadet idles and the car has things to touch (interaction recs 72, 74): standing still for seven seconds the cadet
// takes an idle pose (a different sprite from standing); in the car the wipers sweep, the dial finds a station and the
// dome light toggles; the car bars still fill
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const clear = () => a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  await clear();
  await a.evaluate(() => { const pc = window.__pc; pc.P.path = []; pc.P.moving = false; });
  const poses = new Set(); for (let i = 0; i < 80 && poses.size < 3; i++) { /* the city's own cards and radio reset the idle clock now and then: watch until three poses show (40 s at most) */ await clear(); poses.add(await a.evaluate(() => window.__pc.late.meGest)); await a.waitForTimeout(500); }
  console.log('poses while standing still:', JSON.stringify([...poses])); if (poses.size < 3) errs.push('the cadet showed no idle actions while standing still');
  // the car: get in, use the fidgets
  await a.evaluate(() => { const pc = window.__pc; pc.P.inCar = true; }); for (let i = 0; i < 10 && !(await a.$('#carHud:not([hidden]) [data-fid="wipe"]')); i++) { await clear(); await a.waitForTimeout(400); } /* a title card the city raised pauses the HUD: put it away, as a player would */ await a.waitForSelector('#carHud:not([hidden]) [data-fid="wipe"]', { timeout: 5000 }).catch(async () => errs.push('no fidget buttons in the car ' + JSON.stringify(await a.evaluate(() => [document.getElementById('carHud').hidden, window.__pc.P.inCar, window.__pc.dbg()]))));
  if (await a.$('#carHud [data-fid]')) { await clear(); /* a card the city raised while the car came up would take the click */
    await a.click('#carHud [data-fid="wipe"]'); const wiped = await a.evaluate(() => !!document.querySelector('.wipeFx')); if (!wiped) errs.push('the wipers did not sweep');
    await a.click('#carHud [data-fid="dial"]'); await a.waitForTimeout(800); const st = await a.evaluate(() => { const l = document.querySelector('#carHud .fidLcd'); return l && !l.hidden ? l.textContent : ''; }); console.log('dial:', st); if (!/1140|88\.1|91\.3|static/.test(st)) errs.push('the dial found no station');
    await a.click('#carHud [data-fid="dome"]'); const dome = await a.evaluate(() => document.body.classList.contains('domeOn')); await a.click('#carHud [data-fid="dome"]'); const off = await a.evaluate(() => !document.body.classList.contains('domeOn')); if (!dome || !off) errs.push('the dome light did not toggle');
    const bars = await a.evaluate(() => [...document.querySelectorAll('#carHud span i:not(.pcIco)')].map((i) => i.style.getPropertyValue('--v'))); console.log('bars', JSON.stringify(bars)); if (bars.length !== 3 || bars.some((v) => v === '')) errs.push('the car bars lost their values'); }
  const fe = await a.evaluate(() => window.__pc.FRAME_ERR.length); if (fe) errs.push(fe + ' frame errors');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
