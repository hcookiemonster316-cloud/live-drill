// knock and announce, where you park, plain-language radio (interaction recs 60, 49, 54): a warrant arrest starts at the
// door with three ways to knock; a traffic stop starts with where you park, and the pick is kept on the stop; the
// pursuit radio offers a code tile that gets corrected
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  const k = await a.evaluate(() => { const pc = window.__pc, w = pc.late.arrestLines({ title: 'Arrest warrant at the motel' }), n = pc.late.arrestLines({ title: 'Shoplifting at the market' }); return { w: w.length, first: w[0][2], opts: w[0][1].length, n: n.length }; });
  console.log('knock', JSON.stringify(k)); if (k.first !== 'At the door' || k.opts !== 3) errs.push('a warrant arrest does not start at the door'); if (k.n !== k.w - 1) errs.push('a plain arrest got a door step');
  await a.evaluate(() => { window.__c = { title: 'Traffic stop' }; window.__went = 0; window.__pc.late.parkPick(window.__c, () => { window.__went = 1; }); });
  for (let i = 0; i < 10 && !(await a.$('.dlgOpts [data-k]')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); }
  const best = await a.evaluate(() => [...document.querySelectorAll('.dlgOpts [data-k]')].findIndex((b) => /car length back/.test(b.innerText))); if (best < 0) errs.push('no good parking option'); else await a.click('.dlgOpts [data-k="' + best + '"]');
  for (let i = 0; i < 10 && await a.evaluate(() => document.getElementById('dlg').classList.contains('on')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); }
  const pk = await a.evaluate(() => [window.__c.park, window.__went]); console.log('park', JSON.stringify(pk)); if (pk[0] !== 2) errs.push('the good spot was not kept'); if (pk[1] !== 1) errs.push('the stop did not go on after parking');
  const code = await a.evaluate(async () => { const src = await (await fetch('/academy/handson.js')).text(); return /k: 'code'/.test(src) && /10-80/.test(src); }); if (!code) errs.push('the pursuit radio has no code tile');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
