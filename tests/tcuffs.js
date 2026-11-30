// cuffs checked, salute and cheers (interaction recs 50, 86, 94): the cuffing game takes two taps and reports how many
// landed; Escape walks away from it; an acknowledgment chip sends a radio line and leaves; another unit clearing a call
// on the air offers "Good work"
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  // cuffs: tap when the marker is in the zone, twice
  await a.evaluate(() => { window.__cq = null; window.__pc.late.cuffGame((q) => { window.__cq = q; }, .12); }); await a.waitForSelector('.cuffG.in'); /* slowed down: a loaded test machine can't time a full-speed tap */
  const tapIn = async () => { for (let i = 0; i < 900; i++) { const inZ = await a.evaluate(() => { const z = document.querySelector('.cgZ').getBoundingClientRect(), m = document.querySelector('.cgM').getBoundingClientRect(), mx = m.left + m.width / 2; return mx > z.left + 3 && mx < z.right - 3; }); if (inZ) { await a.keyboard.press('Space'); return true; } await a.waitForTimeout(10); } return false; };
  if (!await tapIn()) errs.push('the marker never reached the fit zone'); await a.waitForTimeout(150);
  const t2 = await a.evaluate(() => document.querySelector('.cgBox b').textContent); if (t2 !== 'Double-lock') errs.push('the second step did not come up: ' + t2);
  if (!await tapIn()) errs.push('the marker never reached the pin'); await a.waitForTimeout(400);
  const cq = await a.evaluate(() => [window.__cq, !!document.querySelector('.cuffG')]); console.log('cuffs', JSON.stringify(cq)); if (cq[0] !== 2) errs.push('two clean taps did not score two (' + cq[0] + ')'); if (cq[1]) errs.push('the cuffing panel stayed up');
  // Escape walks away
  await a.evaluate(() => { window.__cq = null; window.__pc.late.cuffGame((q) => { window.__cq = q; }); }); await a.waitForSelector('.cuffG.in'); await a.keyboard.press('Escape'); await a.waitForTimeout(400);
  if (await a.evaluate(() => window.__cq) !== 0 || await a.$('.cuffG')) errs.push('Escape did not leave the cuffing panel');
  // salute chip
  const fd0 = await a.evaluate(() => window.__pc.late.feed.length); await a.evaluate(() => { document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.closeModal(); window.__pc.late.ackChip('Salute 2-Baker-14', () => { window.__sal = 1; }); }); await a.waitForSelector('.ackChip.in', { timeout: 5000 }).then(() => a.evaluate(() => document.querySelector('.ackChip').click())).catch(async () => errs.push('salute chip not clickable: ' + await a.evaluate(() => document.body.className + ' ' + !!document.querySelector('.ackChip')))); await a.waitForTimeout(1200);
  await a.waitForFunction(() => !document.querySelector('.ackChip'), null, { timeout: 5000 }).catch(() => {});
  const sal = await a.evaluate(() => [window.__sal, !!document.querySelector('.ackChip')]); if (sal[0] !== 1) errs.push('the salute chip did nothing'); if (sal[1]) errs.push('the salute chip stayed');
  // another unit clears a call on the air: a "Good work" chip, and tapping it answers on the radio
  for (let i = 0; i < 10 && !(await a.$('.ackChip.in:not(.sent)')); i++) { await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.dropCall(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.late.cheerNow(); }); await a.waitForTimeout(500); } /* the air has to be quiet: no call, no scene */ await a.waitForSelector('.ackChip.in:not(.sent)', { timeout: 5000 }).catch(async () => errs.push('no "Good work" chip after a unit cleared ' + await a.evaluate(() => JSON.stringify([window.__pc.free, window.__pc.dbg(), [...document.querySelectorAll('.ackChip')].map((x) => x.className + ':' + x.textContent)]))));
  if (await a.$('.ackChip.in:not(.sent)')) { await a.evaluate(() => document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove())); await a.click('.ackChip.in:not(.sent)'); await a.waitForTimeout(1300); const f1 = await a.evaluate(() => window.__pc.late.feed.slice(-8).map((x) => x.join(': '))); console.log('radio', JSON.stringify(f1), await a.evaluate(() => window.__pc.late.feed.slice(-5).map((x) => x.join(': ')))); if (!f1.some((x) => /Good work/.test(x))) errs.push('"Good work" was not said on the radio'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
