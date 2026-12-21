// body camera and the BOLO (interaction recs 51, 53): arriving at a call with the camera off gets a reminder and a
// debrief row; turning it on records; a BOLO goes out on the radio, a car in traffic takes its colour, and only that
// car's plate matches
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message)); a.on('console', (m) => { if (/^dbg/.test(m.text())) console.log(m.text()); });
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const clear = () => a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  await clear();
  // camera
  const off = await a.evaluate(() => { const pc = window.__pc, c = { les: 0, title: 'Noise complaint', text: '', prio: 3, x: pc.P.x, y: pc.P.y, where: 'Main St', kind: 'street', t0: 0, accepted: true }; window.__c = c; pc.openCallScene(c); return c.bwcOff; }); if (off !== 1) errs.push('a call with the camera off was not marked');
  const nag = await a.waitForFunction(() => window.__pc.late.feed.slice(-8).some((x) => /camera/i.test(x[1])), null, { timeout: 9000 }).then(() => true, () => false); if (!nag) errs.push('nobody said the camera was dark');
  await a.evaluate(() => document.getElementById('hBwc').click()); const on = await a.evaluate(() => [window.__pc.S.bwc, document.getElementById('hBwc').textContent, window.__c.bwcOff]); console.log('camera', JSON.stringify(on)); if (!on[0] || on[1] !== 'REC') errs.push('the camera did not turn on');
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.evaluate(() => window.__pc.holdCalls(600)); await a.waitForTimeout(1500); /* a fresh shift for the BOLO; dispatch holds its calls (a call or "two calls holding" outranks a BOLO, and with no lore card pausing the first seconds any more, dispatch gets there first) */
  // BOLO
  await clear(); await a.evaluate(() => { const pc = window.__pc; pc.dropCall(); pc.late.boloNow(); }); await a.waitForTimeout(800);
  const bo = await a.evaluate(() => { const pc = window.__pc; pc.late.boloOn(); return pc.late.BOLO && { name: pc.late.BOLO.name, radio: pc.late.feed.slice(-5).some((x) => /BOLO/.test(x[1])) }; }); console.log('bolo', JSON.stringify(bo)); if (!bo || !bo.radio) errs.push('no BOLO on the radio');
  let car = null; for (let i = 0; i < 20 && !car; i++) { await a.waitForTimeout(400); car = await a.evaluate(() => { const pc = window.__pc, c = pc.traffic.find((x) => x.bolo); return c ? 1 : null; }); if (!car) await a.evaluate(() => { const pc = window.__pc; pc.traffic.forEach((c, k) => { if (k < 4) { c.x = pc.P.x + 7 + k; c.y = pc.P.y + 3; } }); }); }
  if (!car) errs.push('no car took the BOLO look'); else {
    await a.evaluate(() => { const pc = window.__pc, o = pc.traffic.find((x) => !x.bolo); o.color = pc.late.BOLO.color; pc.late.boloCheck(o); }); await a.waitForTimeout(300); const t = await a.evaluate(() => (window.__pc.S.stat || {}).boloMiss || 0); console.log('wrong-plate runs:', t); if (!t) errs.push('a look-alike car did not run as the wrong plate');
    await a.evaluate(() => { const pc = window.__pc; pc.late.boloCheck(pc.traffic.find((x) => x.bolo)); }); for (let i = 0; i < 10 && !(await a.$('.dlgOpts [data-k]')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); }
    const opts = await a.evaluate(() => [...document.querySelectorAll('.dlgOpts [data-k]')].map((x) => x.innerText)); if (!opts.some((t) => /call it in/i.test(t))) errs.push('the BOLO car gave no choice'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
