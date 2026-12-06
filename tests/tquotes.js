// dialogue plan items 104, 106 and 113 (Miranda timing reaches court): what you said comes back. In court the prosecutor plays your words from the body
// camera; at an Internal Affairs interview Lt. Croft reads you what you said on that call
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, mem: { d: [], shift: 4, pr: [] } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(2500); await a.evaluate(() => document.querySelectorAll('#modal:not([hidden]) #mDone, #modal:not([hidden]) #mClose').forEach((x) => x.click()));
  // read through a scene until a line shows up (or the choices come)
  const readFor = async (re) => { for (let i = 0; i < 40; i++) { const t = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? '' : d.innerText; }); if (re.test(t)) return t; const ob = await a.$('#dlg .dlgOpts button'); if (ob) { await ob.click().catch(() => {}); await a.waitForTimeout(450); continue; } await a.click('#dlg .dlgBody', { timeout: 800 }).catch(() => {}); await a.waitForTimeout(450); } return ''; };
  const finish = async () => { console.log('finishing'); for (let i = 0; i < 60; i++) { const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return 'gone'; const o = d.querySelector('.dlgOpts button'); if (o) { o.click(); return 'opt'; } d.querySelector('.dlgBody') && d.querySelector('.dlgBody').click(); return 'line'; }); if (st === 'gone') break; await a.waitForTimeout(350); } await a.waitForTimeout(600); await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); }); await a.waitForTimeout(400); };
  await a.evaluate(() => { const pc = window.__pc, sh = pc.MEM.shiftNo; pc.S.saidAll = []; pc.COURT.testify({ how: 'arrest', mir: 0, sh: sh - 2, where: 'Elm Court', miss: [], filed: true, bwc: true, title: 'the warrant arrest' }); });
  const mir = await readFor(/move to suppress/); console.log('mir found', !!mir);
  await finish();
  await a.evaluate(() => { const pc = window.__pc, sh = pc.MEM.shiftNo; pc.S.saidAll = [{ t: 'Step out of the car, please. Keep your hands where I can see them.', sh: sh - 2 }]; pc.COURT.testify({ how: 'arrest', sh: sh - 2, where: 'Palm Street', miss: [], filed: true, bwc: true, title: '' }); });
  const court = await readFor(/your body camera has you saying/i); console.log('court found', !!court);
  await finish();
  await a.evaluate(() => { const pc = window.__pc, sh = pc.MEM.shiftNo; pc.S.saidAll = [{ t: 'Nobody needs to know about this.', sh: sh - 1, bad: true }]; pc.COND.hearing({ id: 'scrapdeal', sh: sh - 1, seen: 1, at: 'the scrap yard', title: '' }, () => {}); });
  const ia = await readFor(/Your camera was running/);
  await finish();

  console.log(JSON.stringify({ court: court.slice(0, 160), ia: ia.slice(0, 160) })); const bad = [];
  if (!/Step out of the car/.test(court)) bad.push('court did not quote your words');
  if (!/move to suppress/.test(mir)) errs.push('questioning in custody without Miranda was not suppressed in court (item 113)');
  if (!/Nobody needs to know about this/.test(ia)) bad.push('IA did not quote your words');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
