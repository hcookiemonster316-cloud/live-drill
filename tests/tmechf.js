// people mechanics, part three (mechf.js): a dispatcher who knows you (item 128).
// From the third shift, roll call has a quiet "Check in with dispatch" button. The listening answer moves the talk on
// (5 RP; the CAD card then carries a line from the dispatcher about the address); the short answer costs nothing and the
// same talk waits for next time. The second talk holds your calls 20 minutes longer (the call clock).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out';
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7&dsp&cwc&pal');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, stat: { shifts: 3 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
  const btn = await a.waitForSelector('#mDsp', { timeout: 30000 }).catch(() => null); if (!btn) errs.push('no dispatch button at roll call');
  await a.screenshot({ path: shots + '/tmechf_roll.png' });
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
  const wait0 = await a.evaluate(() => window.__pc.callWait());
  const pickOpt = async (re) => { for (let i = 0; i < 40; i++) { await a.waitForTimeout(250); const r = await a.evaluate((src) => { const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]')], m = o.find((x) => new RegExp(src).test(x.textContent)); if (m) { m.click(); return 'hit'; } if (o.length) return 'other:' + o.map((x) => x.textContent).join(' | '); if (!d.hidden) d.click(); return ''; }, re.source); if (r === 'hit') return true; if (r.slice(0, 6) === 'other:') return r; } return false; };
  const finish = async () => { for (let i = 0; i < 40; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return true; }); if (!open) return; await a.waitForTimeout(200); } };
  if (btn) { await btn.click(); await a.waitForTimeout(600); await a.screenshot({ path: shots + '/tmechf_talk.png' });
    const r = await pickOpt(/meet the voice/); if (r !== true) errs.push('the listening answer was not offered: ' + r); await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechf_reply.png' }); await finish(); }
  const st = await a.evaluate(() => ({ f: (window.__pc.S.dspF || {})[0], n: (window.__pc.S.stat || {}).dspTalk || 0 }));
  if (!st.f || st.f.lv !== 1) errs.push('the first talk did not move the friendship on: ' + JSON.stringify(st));
  // the CAD card carries the dispatcher's line once the module is in
  await a.waitForTimeout(800);
  await a.evaluate(() => { const pc = window.__pc; pc.S.addr = pc.S.addr || {}; pc.dispatchCall(); });
  await a.waitForFunction(() => window.__pc.curCall, null, { timeout: 8000 }).catch(() => errs.push('no call came'));
  await a.evaluate(() => { const pc = window.__pc, real = pc.S.addr; pc.dropCall(); pc.S.dspF[0].lv = 3; window.__realAddr = real; pc.S.addr = new Proxy(real, { get: (t, k) => (typeof k === 'string' && k.indexOf('0|') === 0 ? { n: 2, e: 1, when: 1 } : t[k]) }); });
  await a.evaluate(() => window.__pc.dispatchCall()); await a.waitForFunction(() => window.__pc.curCall, null, { timeout: 8000 }).catch(() => {});
  await a.waitForTimeout(400);
  const cad = await a.evaluate(() => { const r = document.querySelector('#callCard .ccDsp'); return r ? r.textContent : null; });
  console.log('CAD line:', cad); if (!cad || !/Velvet: Hon, third call from this address\. Last one ended well\. I'll hold it for you\./.test(cad)) errs.push('no dispatcher line on the CAD card'); await a.evaluate(() => { window.__pc.S.addr = window.__realAddr; });
  await a.locator('#callCard').screenshot({ path: shots + '/tmechf_cad.png', timeout: 4000 }).catch(() => {});
  const wait1 = await a.evaluate(() => window.__pc.callWait()); if (wait1 - wait0 !== 20) errs.push('the call clock did not hold 20 minutes longer: ' + wait0 + ' -> ' + wait1);
  // the short answer keeps the step; the same talk waits
  await a.evaluate(() => { const pc = window.__pc; pc.dropCall(); pc.S.dspF[0] = { lv: 1, sh: -1 }; });
  const ok2 = await a.evaluate(() => import('./mechf.js').then((m) => { const pc = window.__pc; m.dspTalk(window.__pc.late ? { S: pc.S, saveS: () => {}, stat: () => {}, award: () => {}, PACE: pc.PACE, PREM: null } : null, 0, pc.MEM.shiftNo, () => {}); return true; }));
  if (ok2) { const r = await pickOpt(/busy/); if (r !== true) errs.push('the short answer was not offered: ' + r); await finish(); const lv = await a.evaluate(() => window.__pc.S.dspF[0].lv); if (lv !== 1) errs.push('the short answer moved the talk on: ' + lv); }
  // 124: Coffee with a Cop on the evening menu (one option at a time), three people when the district trusts you
  await a.evaluate(() => { const pc = window.__pc; pc.S.stat.shifts = 6; pc.S.btrust = { 0: { '1,1': 4, '2,2': 4, '3,3': 5, '4,4': 3, '5,5': 6, '6,6': 1 } }; pc.S.cwc = null; pc.S.pal = null; pc.S.unlocked = [0]; });
  const o1 = await a.evaluate(() => import('./mechb.js').then((m) => { m.MB.offOpt(window.__pc.S); return new Promise((r) => setTimeout(() => r(m.MB.offOpt(window.__pc.S)), 600)); }));
  if (!o1 || o1.k !== 'cwc') errs.push('no Coffee with a Cop on the evening menu: ' + JSON.stringify(o1));
  const notes0 = await a.evaluate(() => (window.__pc.S.caseNotes || window.__pc.S.cnotes || []).length);
  await a.evaluate((o) => import('./mechb.js').then((m) => m.MB.offPlay(o, () => { window.__cwcDone = 1; })), o1);
  for (let i = 0; i < 3; i++) { const r = await pickOpt(/Write it down/); if (r !== true) { errs.push('table visitor ' + (i + 1) + ' had no listening answer: ' + r); break; } }
  await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmechf_cwc.png' }); await finish();
  await a.waitForFunction(() => window.__cwcDone, null, { timeout: 8000 }).catch(() => errs.push('the table never finished'));
  const cw = await a.evaluate(() => ({ c: window.__pc.S.cwc, st: window.__pc.S.stat.cwcHeard, b: window.__pc.S.btrust[0] }));
  console.log('cwc', JSON.stringify(cw)); if (!cw.c || cw.c.n !== 3) errs.push('turnout did not follow district trust: ' + JSON.stringify(cw.c)); if (cw.b['1,1'] !== 5) errs.push('a good turnout did not lift the district');
  // 121: the youth league comes first when its week is due; six games, the signed ball brings his mom to the final
  await a.evaluate(() => { const pc = window.__pc; pc.S.unlocked = [0, 1]; pc.S.cwc = { sh: pc.MEM.shiftNo }; pc.S.btrust[1] = { '1,1': 0, '2,2': 0 }; });
  for (let g = 0; g < 6; g++) { await a.evaluate(() => { const pc = window.__pc; if (pc.S.pal) pc.S.pal.sh = -9; window.__palDone = 0; });
    const o2 = await a.evaluate(() => import('./mechb.js').then((m) => m.MB.offOpt(window.__pc.S)));
    if (!o2 || o2.k !== 'pal') { errs.push('game ' + (g + 1) + ' not on the evening menu: ' + JSON.stringify(o2)); break; }
    await a.evaluate((o) => import('./mechb.js').then((m) => m.MB.offPlay(o, () => { window.__palDone = 1; })), o2);
    const re = [/Sit next to him/, /everybody has to touch/, /keep the score book/, /sign the game ball/, /name one thing/, /nod to him/][g];
    const r = await pickOpt(re); if (r !== true) { errs.push('game ' + (g + 1) + ' choice missing: ' + r); break; }
    if (g === 5) { await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechf_pal.png' }); }
    await finish(); await a.waitForFunction(() => window.__palDone, null, { timeout: 8000 }).catch(() => errs.push('game ' + (g + 1) + ' never finished')); }
  const pal = await a.evaluate(() => ({ p: window.__pc.S.pal, st: window.__pc.S.stat.palSeason, said: (window.__pc.DLG_LOG || []).slice(-40).map((x) => (x && x.text) || '').join(' / ') }));
  console.log('pal', JSON.stringify(pal.p)); if (!pal.p || pal.p.g !== 6 || pal.p.w !== 4 || !pal.st) errs.push('the season did not finish: ' + JSON.stringify(pal.p));
  if (!/My mom saw/.test(pal.said) && !/third row in scrubs/.test(pal.said)) errs.push('the final did not pay off the signed ball');
  const o3 = await a.evaluate(() => import('./mechb.js').then((m) => { window.__pc.S.pal.sh = -9; return m.MB.offOpt(window.__pc.S); })); if (o3 && o3.k === 'pal') errs.push('a seventh game was offered');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
