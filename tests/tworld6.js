// the world at the end and after (PLANWORLD 96, 97, 99): one line per district on the Districts board, the whole city on
// covers academy/journal.js (the field journal, lazy)
// one card at graduation; in New Game+ last run's good deeds stay on the full map marked "Last run", and Tran has heard
// about the first one you drive past; the drive in for the last shift remembers whose stories you started (88)
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=37';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message)); a.on('console', (m) => { if (/^STEP/.test(m.text())) console.log(m.text()); });
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  for (let k = 0; k < 20; k++) { const open = await a.evaluate(() => !document.getElementById('modal').hidden || !document.getElementById('dlg').hidden); if (!open) break; await a.evaluate(() => { const m = document.getElementById('mDone') || document.getElementById('mClose'); if (m && !document.getElementById('modal').hidden) m.click(); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); }); await a.waitForTimeout(400); }
  for (let k = 0; k < 20; k++) { const open = await a.evaluate(() => !document.getElementById('modal').hidden || !document.getElementById('dlg').hidden); if (!open) break; await a.evaluate(() => { const m = document.getElementById('mDone') || document.getElementById('mClose'); if (m && !document.getElementById('modal').hidden) m.click(); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); }); await a.waitForTimeout(400); }
  const r = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, W = pc.W, P = pc.P; const o = {}; for (let k = 0; k < 40 && pc.busy().cut; k++) await new Promise((res) => setTimeout(res, 250));
    S.found[W.secrets[0].id] = 1; S.disc = S.disc || {}; S.disc[W.did + ':spine'] = 1; const w = pc.worldOf(W.did); o.w = w; o.row = w.sec >= 1 && w.road;
    o.sum = /Your city/.test(pc.worldSumHTML()); o.fin = /Your city/.test(pc.FIN.ending({ right: 18, n: 20 }).html);
    pc.journal(); await new Promise((res) => setTimeout(res, 300)); { const t = document.querySelector('[data-j="map"]'); if (t) t.click(); } await new Promise((res) => setTimeout(res, 400)); o.board = !!document.querySelector('#modal .dWorld');
    pc.MEM.note('help', { who: 'Mr. Old', where: 'Palm Street', x: P.x + 1, y: P.y, did: W.did }); S.ng = 1; S.fto = true; S.ngAt = Date.now() + 1000;
    o.old = pc.mapMarks2().some((k) => k.k === 'olddeed' && /Last run/.test(k.label)); const n0 = (S.stat || {}).ngMarks || 0; pc.closeModal(); for (let k = 0; k < 60 && pc.busy().cut; k++) await new Promise((res) => setTimeout(res, 250)); pc.ngMarkTick(); pc.ngMarkTick(); o.busy = pc.busy(); o.tran = ((S.stat || {}).ngMarks || 0) === n0 + 1;
    S.ng = 0; S.fto = false; S.ngAt = 0;
    S.arcs = { delgado: 2 }; o.loose = pc.FIN.intro(5, 100).some((l) => /didn't get back to/.test(l[1]) && /Delgado/.test(l[1])); S.arcs = { delgado: 5 }; o.done = pc.FIN.intro(5, 100).some((l) => /saw through/.test(l[1]));
    return o; });
  await a.screenshot({ path: (process.env.SHOTS || '/tmp') + '/board6.png' });
  console.log(JSON.stringify(r));
  if (!r.row) errs.push('the district line is missing secrets or the main road: ' + JSON.stringify(r.w));
  if (!r.sum || !r.fin) errs.push('no "Your city" summary at graduation');
  if (!r.board) errs.push('the Districts board has no world line');
  if (!r.old) errs.push('last run\'s deed is not marked on the map in New Game+');
  if (!r.tran) errs.push('Tran did not bring up last run\'s deed (once)');
  if (!r.loose || !r.done) errs.push('the last shift did not remember the regulars\' stories');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
