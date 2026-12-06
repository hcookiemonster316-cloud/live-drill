// dialogue plan items 104 and 106: what you said comes back. In court the prosecutor plays your words from the body
// camera; at an Internal Affairs interview Lt. Croft reads you what you said on that call
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, mem: { d: [], shift: 4, pr: [] } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(2500); await a.evaluate(() => document.querySelectorAll('#modal:not([hidden]) #mDone, #modal:not([hidden]) #mClose').forEach((x) => x.click()));
  // read through a scene until a line shows up (or the choices come)
  const readFor = async (re) => { for (let i = 0; i < 40; i++) { const t = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? '' : d.innerText; }); if (re.test(t)) return t; const ob = await a.$('#dlg .dlgOpts button'); if (ob) { await ob.click().catch(() => {}); await a.waitForTimeout(450); continue; } await a.click('#dlg .dlgBody').catch(() => {}); await a.waitForTimeout(450); } return ''; };
  await a.evaluate(() => { const pc = window.__pc, sh = pc.MEM.shiftNo; pc.S.saidAll = [{ t: 'Step out of the car, please. Keep your hands where I can see them.', sh: sh - 2 }]; pc.COURT.testify({ how: 'arrest', sh: sh - 2, where: 'Palm Street', miss: [], filed: true, bwc: true, title: '' }); });
  const court = await readFor(/your body camera has you saying/i);
  await a.evaluate(() => { const d = document.getElementById('dlg'); if (d) d.hidden = true; });
  await a.evaluate(() => { const pc = window.__pc, sh = pc.MEM.shiftNo; pc.S.saidAll = [{ t: 'Nobody needs to know about this.', sh: sh - 1, bad: true }]; pc.COND.hearing({ id: 'scrapdeal', sh: sh - 1, seen: 1, at: 'the scrap yard', title: '' }, () => {}); });
  const ia = await readFor(/Your camera was running/);
  console.log(JSON.stringify({ court: court.slice(0, 160), ia: ia.slice(0, 160) })); const bad = [];
  if (!/Step out of the car/.test(court)) bad.push('court did not quote your words');
  if (!/Nobody needs to know about this/.test(ia)) bad.push('IA did not quote your words');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
