// dialogue engine, first batch (dialogue recs D3, D16, D37, D38, D10): a long talk moves the clock; the body cam log
// can be searched across shifts; greetings don't repeat until the pool runs out; voices type at their own pace
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  const tapThrough = () => a.evaluate(async () => { const d = document.getElementById('dlg'); for (let i = 0; i < 40 && !d.hidden; i++) { const ch = d.querySelector('.dlgOpts [data-k]'); if (ch) ch.click(); else d.click(); await new Promise((r) => setTimeout(r, 120)); } return d.hidden; });
  // a six-line talk about a pelican
  const c0 = await a.evaluate(() => { const pc = window.__pc; window.__c0 = pc.clock; pc.dialogue([['castillo', 'The pelican is back on the pier.'], ['@you', 'The same pelican?'], ['castillo', 'Same pelican. He has a name now.'], ['@you', 'What is it?'], ['castillo', 'Gerald. Do not feed Gerald.'], ['@you', 'Copy. No feeding Gerald.']], () => { window.__dd = 1; }); return pc.clock; });
  await tapThrough(); const dc = await a.evaluate(() => window.__pc.clock - window.__c0); console.log('clock moved', dc.toFixed(2)); if (dc < 2) errs.push('a long talk did not move the clock');
  // search the log for a word said earlier
  await a.evaluate(() => { const pc = window.__pc; pc.dialogue([['castillo', 'Short one.'], ['@you', 'Copy.']], () => {}); }); await a.waitForTimeout(300);
  await a.evaluate(() => document.querySelector('#dlg [data-c="log"]').click()); await a.waitForSelector('.dlgFind'); await a.fill('.dlgFind', 'gerald'); await a.waitForTimeout(200);
  const hits = await a.evaluate(() => [document.querySelectorAll('.dlgLogRow mark').length, document.querySelector('.dlgFindN') && document.querySelector('.dlgFindN').textContent]); console.log('search', JSON.stringify(hits)); if (hits[0] < 2) errs.push('searching the log for a word did not find it');
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  await a.evaluate(() => document.querySelector('.dlgLogHead [data-c="close"]').click()); await tapThrough();
  // greetings: the pool doesn't repeat
  const g = await a.evaluate(async () => { const pc = window.__pc, out = []; for (let k = 0; k < 4; k++) { pc.late.pedVerbs(pc.peds[k % pc.peds.length]); await new Promise((r) => setTimeout(r, 250)); const d = document.getElementById('dlg'); out.push((d.querySelector('#dlgP') || d).textContent.slice(0, 40)); pc.closeModal(); const dl = document.getElementById('dlg'); for (let i = 0; i < 20 && !dl.hidden; i++) { const ch = dl.querySelector('.dlgOpts [data-k]'); if (ch) ch.click(); else dl.click(); await new Promise((r) => setTimeout(r, 80)); } } return out; });
  console.log('greetings', JSON.stringify(g)); if (new Set(g).size < 3) errs.push('greetings repeated: ' + g.join(' | '));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
