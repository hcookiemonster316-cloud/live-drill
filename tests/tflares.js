// crash scene setup (interaction rec 48): a crash call starts with lighting the approach; flares set too close let the
// car slide into the scene, far enough back stops it short; the result goes back into the call
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&flares');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  const tapAt = async (ftv) => { const bx = await (await a.$('.fgCv')).boundingBox(), x = 680 - ftv / 400 * 640; await a.mouse.click(bx.x + x * bx.width / 720, bx.y + 120 * bx.height / 190); await a.waitForTimeout(80); };
  await a.evaluate(() => { window.__q = 'unset'; window.__pc.late.FLARES.open({}, (q) => { window.__q = q; }); }); await a.waitForSelector('.flareG.in');
  await tapAt(120); await tapAt(80); await a.click('.fgRun'); await a.waitForSelector('.fgDone', { timeout: 15000 }); const r1 = await a.evaluate(() => document.querySelector('.fgOut').textContent); console.log('too close:', r1); if (!/slid into the scene/.test(r1)) errs.push('flares too close did not fail');
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  await a.evaluate(() => document.querySelector('.fgDone').click()); await tapAt(330); await tapAt(250); await tapAt(170); await tapAt(100); await a.click('.fgRun'); await a.waitForSelector('.fgDone', { timeout: 15000 }); const r2 = await a.evaluate(() => document.querySelector('.fgOut').textContent); console.log('far back:', r2); if (!/Stopped/.test(r2)) errs.push('flares far back did not stop the car');
  await a.evaluate(() => document.querySelector('.fgDone').click()); await a.waitForTimeout(400); const q = await a.evaluate(() => window.__q); console.log('result', q); if (q !== 2) errs.push('a good flare line did not score 2');
  // the crash call opens with it
  await a.evaluate(() => { const pc = window.__pc; pc.openCallScene({ les: 2, title: 'Two-car crash at the bridge', text: 'A fender bender, nobody hurt.', prio: 2, x: pc.P.x, y: pc.P.y, where: 'Main St', kind: 'street', t0: 0, accepted: true }); });
  let seen = false; for (let i = 0; i < 60 && !seen; i++) { seen = !!(await a.$('.flareG.in')); if (!seen) { await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.classList.contains('on')) { const x = d.querySelector('.dlgOpts [data-k="0"]'); if (x) x.click(); else d.click(); } }); await a.waitForTimeout(250); } }
  if (!seen) errs.push('a crash call did not ask for flares'); else { await a.keyboard.press('Escape'); await a.waitForTimeout(400); if (await a.$('.flareG')) errs.push('Escape did not walk away from the flares'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
