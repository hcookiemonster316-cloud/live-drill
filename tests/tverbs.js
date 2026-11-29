// check on and move along (interaction rec 31): a person nearby can be checked on (block trust once a shift) or moved
// along; by day that costs trust and Castillo explains why; they remember you next time
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const clear = () => a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  const talk = async (k) => { await clear(); await a.evaluate(() => { const pc = window.__pc; window.__p = window.__p || pc.peds.find((p) => !p.bike); pc.late.pedVerbs(window.__p); });
    for (let i = 0; i < 10 && !(await a.$('.dlgOpts [data-k]')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); }
    const hi = await a.evaluate(() => document.getElementById('dlg').innerText.replace(/\s+/g, ' ').slice(0, 120)); await a.click('.dlgOpts [data-k="' + k + '"]');
    for (let i = 0; i < 10 && await a.evaluate(() => document.getElementById('dlg').classList.contains('on')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); } return hi; };
  const bt = () => a.evaluate(() => JSON.stringify(window.__pc.S.btrust || {}));
  const t0 = await bt(); await talk(0); const t1 = await bt(); console.log('check on', t0, '->', t1); if (t0 === t1) errs.push('checking on someone did not help the block');
  const hi2 = await talk(1); console.log('second meeting:', hi2);
  const mem = await a.evaluate(() => { const pc = window.__pc; return Object.values(pc.S.pedMem || {})[0]; }); console.log('memory', JSON.stringify(mem)); if (!mem || mem.c !== 1 || mem.m !== 1) errs.push('the person did not remember both meetings');
  const said = await a.evaluate(() => window.__pc.DLG_LOG ? window.__pc.DLG_LOG.slice(-4).map((x) => (Array.isArray(x) ? x.join(': ') : String(x))) : []); console.log('log', JSON.stringify(said));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
