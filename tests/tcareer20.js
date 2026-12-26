// Career, part eight (career20.js): 170 a unit's signature call ends with its own reward and a keepsake on the unit
// shelf; 167 the unit's gear takes two upgrades from calls in the unit (more pay, then the call more often); 168 a
// certification refresher in the practice room keeps a gold border on it.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { xp: 1300, calls: 60, cash: 100, stat: { shifts: 15 }, cal: { day: 6 }, unit: 'k9', units: { patrol: 1, k9: 1 }, ucalls: { k9: 39 }, certs: { cit: 1 } }, '&calm&seed=20');
  await a.evaluate(async () => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; const MB = (await import('./mechb.js')).MB; await MB.c14(); });
  let ok = false; for (let i = 0; i < 80 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.certRefresh && !!globalThis.__sigP); if (!ok) await a.waitForTimeout(250); } if (!ok) errs.push('career20.js did not load');
  // 170 + 167: the signature call, before and after the first upgrade
  const r = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, C = await import('./career20.js'), L = (await import('./careers.js')).LADDERS; S.unit = 'k9'; const p0 = globalThis.__sigP('k9'), x0 = S.xp;
    pc.WV().emit('call', { title: L.k9.sig[0], prio: 2 }, { choices: [] }); S.ucalls.k9 = 41; pc.WV().emit('call', { title: 'Noise complaint', prio: 3 }, { choices: [] }); S.ucalls.k9 = 56; pc.WV().emit('call', { title: 'Noise complaint', prio: 3 }, { choices: [] });
    return { keep: (S.ukeep || {}).k9, up: (S.gearUp || {}).k9, p0, p1: globalThis.__sigP('k9'), rows: globalThis.__unitRows('k9') }; });
  console.log('unit', JSON.stringify(Object.assign({}, r, { rows: r.rows.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') })));
  if (r.keep !== 1) errs.push('the signature call left no keepsake'); if (r.up !== 2) errs.push('the gear did not take both upgrades'); if (!(r.p1 > r.p0)) errs.push('Field-proven did not bring the signature call more often'); if (!/Unit shelf: 1 keepsake/.test(r.rows)) errs.push('the unit card has no shelf');
  // 168: a lapsed certification shows a Refresher; the drill brings the gold border back
  const c0 = await a.evaluate(async () => { const S = window.__pc.S, C = await import('./career20.js'); S.certRf = { cit: { d: 1, n: 0 } }; S.cal.day = 30; return { gold: C.gold('cit'), due: C.due('cit'), row: globalThis.__certRow('cit') }; });
  if (c0.gold || !c0.due || !/data-crf/.test(c0.row)) errs.push('a lapsed certification offered no refresher: ' + JSON.stringify(c0));
  let pr = false; for (let i = 0; i < 40 && !pr; i++) { pr = await a.evaluate(() => !!globalThis.__pr14); if (!pr) await a.waitForTimeout(250); }
  if (!pr) errs.push('the practice room never loaded'); else {
    const st = await a.evaluate(async () => { const C = await import('./career20.js'); window.__rf = null; return C.refresh('cit', (x) => { window.__rf = x; }); }); if (!st) errs.push('the refresher did not start');
    for (let i = 0; i < 40; i++) { const d = await a.evaluate(() => { if (window.__rf !== null) return true; const pc = window.__pc; try { if (pc.DE && pc.DE.active && pc.DE.active()) {} } catch (e) {} const lv = document.getElementById('deLeave'); if (lv) lv.click(); const dl = document.getElementById('dlg'); if (dl && !dl.hidden) { const o = dl.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else dl.click(); } document.querySelectorAll('#modal .qAct button:last-child').forEach((x) => x.click()); return false; }); if (d) break; await a.waitForTimeout(300); }
    const c1 = await a.evaluate(async () => { const C = await import('./career20.js'); return { rf: window.__rf, gold: C.gold('cit'), n: (window.__pc.S.certRf.cit || {}).n }; }); console.log('refresh', JSON.stringify(c1));
    if (c1.rf === null) errs.push('the refresher drill never finished'); else if (c1.rf && (!c1.gold || c1.n !== 1)) errs.push('a passed refresher did not bring the gold border back');
    const c2 = await a.evaluate(async () => { const C = await import('./career20.js'), real = globalThis.__pr14; globalThis.__pr14 = { run: (k, cb) => { cb(true); return true; } }; C.refresh('cit'); globalThis.__pr14 = real; return { gold: C.gold('cit'), n: window.__pc.S.certRf.cit.n, row: globalThis.__certRow('cit') }; });
    if (!c2.gold || c2.n !== 1 || c2.row) errs.push('a passed refresher did not bring the gold border back: ' + JSON.stringify(c2)); }
  const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['unitsig', 'gearup', 'certrefresh'].filter((k) => !all.some((e) => e[0] === k) || !H.MECHANICS[k]); });
  if (ht.length) errs.push('no How to Play page for ' + ht.join(', '));
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
