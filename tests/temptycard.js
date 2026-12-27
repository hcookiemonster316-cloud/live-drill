// a card with nothing to read or press never strands you (polish20): openModal with no words and no control closes
// itself after 1.5 s and leaves its html in __emptyCard; a card filled in after it opens, or one with only a picture
// or a button, stays. (Polish19 saw an empty card after a story scene hold an arrival until the 60 s drop.)
// covers academy/game.js
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 390, height: 664 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, {}, '&seed=3&calm');
  const vis = () => a.evaluate(() => !document.getElementById('modal').hidden);
  await a.evaluate(() => window.__pc.openModal('<div class="x"></div>')); await a.waitForTimeout(300); if (!(await vis())) fail.push('the empty card never opened');
  for (let i = 0; i < 30 && (await vis()); i++) await a.waitForTimeout(100);
  if (await vis()) fail.push('an empty card stayed open'); const log = await a.evaluate(() => globalThis.__emptyCard || []); if (!log.length) fail.push('the empty card was not logged');
  await a.evaluate(() => { window.__pc.openModal('<div id="fillMe"></div>'); setTimeout(() => { document.getElementById('fillMe').textContent = 'Filled in late'; }, 600); }); await a.waitForTimeout(2200); if (!(await vis())) fail.push('a card filled in after it opened was closed');
  await a.evaluate(() => window.__pc.closeModal()); await a.waitForTimeout(200);
  await a.evaluate(() => window.__pc.openModal('<canvas width="40" height="40"></canvas>')); await a.waitForTimeout(2000); if (!(await vis())) fail.push('a picture-only card was closed');
  await a.evaluate(() => window.__pc.closeModal());
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
