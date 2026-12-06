// dialogue plan item 1: an option you say yourself carries its exact words (hover title), a long-press on a phone shows
// them without choosing, and the next tap chooses
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 400, height: 800 }, hasTouch: true, isMobile: true }); const a = await ctx.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); window.__chose = null; pc.dialogue([['choice', [{ t: 'Reassure her', reply: [['@you', 'You did the right thing calling us, ma\'am.']], fx: () => { window.__chose = 'a'; } }, { t: 'Ask what happened', reply: [['@you', 'Walk me through it from the start.']], fx: () => { window.__chose = 'b'; } }], 'What do you say?']]); });
  await a.waitForSelector('.dlgOpts [data-k="0"]', { timeout: 8000 }); await a.waitForTimeout(500);
  const say = await a.getAttribute('.dlgOpts [data-k="0"]', 'data-say');
  const box = await a.locator('.dlgOpts [data-k="0"]').boundingBox(); const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await a.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y).closest('button'); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); }, [x, y]);
  await a.waitForTimeout(650); const prev = await a.evaluate(() => (document.querySelector('.dlgPrev') || {}).textContent || '');
  await a.evaluate(() => { const el = document.querySelector('.dlgOpts [data-k="0"]'); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })); el.click(); });
  await a.waitForTimeout(300); const after1 = await a.evaluate(() => window.__chose);
  await a.evaluate(() => { const el = document.querySelector('.dlgOpts [data-k="0"]'); if (el) el.click(); }); await a.waitForTimeout(400); const after2 = await a.evaluate(() => window.__chose);
  console.log(JSON.stringify({ say, prev, after1, after2 })); const bad = [];
  if (!/right thing calling us/.test(say || '')) bad.push('option has no exact words'); if (!/right thing calling us/.test(prev)) bad.push('long-press showed no preview'); if (after1) bad.push('the release after a preview chose'); if (after2 !== 'a') bad.push('the next tap did not choose');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
