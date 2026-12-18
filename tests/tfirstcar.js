// the first scene after the opening is a story, not a test (item 9, 2026-12-17): a fresh career's first staged car talk
// opens in the painted cruiser interior (a .brief.sc scene) with the partner saying what they want from you, then one
// decision with no lesson code on the plate and no hint ladder; the second question gets hints back.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, { calls: 0, xp: 0, cfg: { rideWith: 'castillo', sound: false } }, '&seed=4&calm&cuts');
  await a.evaluate(() => { const pc = window.__pc; pc.S.stage = { seen: {}, n: 0 }; pc.S.stat = Object.assign(pc.S.stat || {}, { shifts: 0 }); window.__k = pc.STAGE.tick(true); });
  const k = await a.evaluate(() => window.__k); if (k !== 'story') console.log('staged kind: ' + k);
  let sawCar = false, caps = ''; for (let i = 0; i < 80; i++) { const s = await a.evaluate(() => { const e = document.querySelector('.brief.sc'), c = document.querySelector('.brief.sc .bfCap'); return { car: !!e, cap: c ? c.textContent : '', dlg: !document.getElementById('dlg').hidden }; }); if (s.car) { sawCar = true; if (s.cap && caps.indexOf(s.cap) < 0) caps += ' | ' + s.cap; if (i === 6) await a.screenshot({ path: 'w_firstcar.png' }); } if (s.dlg && sawCar) break; await a.waitForTimeout(400); }
  if (k === 'story') { if (!sawCar) fail.push('no car scene before the first question'); if (!/range|hands|quiz/i.test(caps)) fail.push('the partner never said what they want: ' + caps.slice(0, 200)); }
  let qPlate = null, hint = null; for (let i = 0; i < 40; i++) { const s = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return { gone: 1 }; const q = d.querySelector('.dlgOpts.q [data-k]'); return { q: !!q, car: !!document.querySelector('.brief.sc'), plate: (d.querySelector('.dlgPlate small') || {}).textContent || '', hint: !!d.querySelector('.dlgHintB') }; }); if (s.gone) break; if (s.q) { qPlate = s.plate; hint = s.hint; if (!s.car) fail.push('the first question was not asked inside the car scene'); await a.screenshot({ path: 'w_firstcar_q.png' }); break; } await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(250); }
  if (qPlate == null) fail.push('never reached the first question'); else { if (/\d\.\d|Lesson|Unit/.test(qPlate)) fail.push('lesson code on the first question: ' + qPlate); if (hint) fail.push('hint ladder on the first question'); }
  console.log('plate: ' + qPlate + ' hint: ' + hint + ' caps:' + caps.slice(0, 200));
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
