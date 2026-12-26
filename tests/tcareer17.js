// Career, part five (career17.js): 146 the oral board (three questions from mastered facts; two of three gives the
// rank on the spot and a career log seal; a miss lists what to study and sits again), 147 the monthly awards (last
// month's career log read at HQ, RP per item, partner trust, a share button), 148 call-type medals (bronze, silver,
// gold on the call cards; gold adds a veteran's move as a fourth choice on that kind of call, once a shift)
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  const facts = {}; for (let i = 0; i < 40; i++) facts['F' + i] = 1;
  const T = ['WEAPONS CALL', 'ARREST / FORCE REVIEW', 'RANGE / FIREARMS', 'ANIMAL CALL', 'WELFARE CHECK', 'TRAFFIC', 'FIRE / SMOKE', 'MEDICAL ASSIST', 'HAZARD', 'ALARM', 'THEFT / BURGLARY', 'MISSING PERSON', 'DISTURBANCE', 'SUSPICIOUS', 'FOUND PROPERTY', 'CALL FOR SERVICE'], ccard = {};
  T.forEach((k, i) => { ccard[k] = { n: 12, a: i === 1 ? 4 : 9, g: 'A', last: { t: 'x' } }; }); ccard['ALARM'] = { n: 3, a: 0, g: 'C' };
  await C.boot(a, { xp: 2850, calls: 40, facts, ccard, stat: { shifts: 12 }, carLog: [['ribbon', 'Pinned the deesc ribbon', 9, 'Man at the rail'], ['cert', 'Certified: Crisis Intervention Team', 10, 'the CIT role-play'], ['phase', 'Signed field training Phase II', 11, 'Welfare check']], cere: { m: '2000-01', at: 0 } }, '&calm&seed=9');
  await a.evaluate(async () => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; const MB = (await import('./mechb.js')).MB; await MB.c14(); });
  let loaded = false; for (let i = 0; i < 60 && !loaded; i++) { loaded = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return !!(MB.board && MB.boardRow); }); if (!loaded) await a.waitForTimeout(250); } if (!loaded) errs.push('the career modules did not load');
  const MBx = (fn) => a.evaluate(`(async () => { const MB = (await import('./mechb.js')).MB; return (${fn})(MB); })()`);
  const promo = () => a.evaluate(() => document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click()));
  // ---------- 146: the board ----------
  const row = await MBx('(MB) => MB.boardRow()'); if (!/Guide: ready to sit/.test(row)) errs.push('Your Path has no board row: ' + row.slice(0, 80));
  // first sitting: miss everything
  await MBx('(MB) => MB.board()'); await C.play(a, { right: () => false }); await a.waitForTimeout(400);
  for (let i = 0; i < 20; i++) { const d = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d.hidden) { d.click(); return false; } return true; }); if (d) break; await a.waitForTimeout(250); }
  const fail = await a.waitForSelector('.c17C .c17L li', { timeout: 5000 }).then(() => a.evaluate(() => document.querySelectorAll('.c17C .c17L li').length)).catch(() => 0); console.log('study list', fail); if (fail < 2) errs.push('a failed board did not list what to study');
  await a.screenshot({ path: shots + '/tmecho_board_fail_desk.png' }); await a.evaluate(() => window.__pc.closeModal());
  const st1 = await a.evaluate(() => ({ b: window.__pc.S.board, xp: window.__pc.S.xp })); if (st1.b[5]) errs.push('a failed board passed');
  // second sitting: two of three
  const xp0 = st1.xp; await MBx('(MB) => MB.board()'); await C.play(a, { right: (i) => i !== 1 }); await a.waitForTimeout(400);
  for (let i = 0; i < 20; i++) { const d = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d.hidden) { d.click(); return false; } return true; }); if (d) break; await a.waitForTimeout(250); }
  await a.waitForTimeout(1500); const st2 = await a.evaluate(() => { const S = window.__pc.S; return { b: S.board, xp: S.xp, log: (S.carLog || []).some((x) => x[0] === 'board'), promo: !!document.querySelector('.promo') }; }); console.log('board', JSON.stringify(st2));
  if (!st2.b[5] || !(st2.xp >= 3000) || !st2.log) errs.push('a passed board did not give the rank or log it'); await promo();
  // ---------- 147: the ceremony ----------
  await a.waitForTimeout(800); await promo(); await a.evaluate(() => window.__pc.closeModal());
  const xpA = await a.evaluate(() => window.__pc.S.xp); const on = await MBx('(MB) => MB.ceremony()'); if (!on) errs.push('no ceremony for last month');
  await C.play(a, {}); for (let i = 0; i < 20; i++) { const d = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d.hidden) { d.click(); return false; } return true; }); if (d) break; await a.waitForTimeout(250); }
  const items = await a.waitForSelector('.c17A li', { timeout: 5000 }).then(() => a.evaluate(() => [...document.querySelectorAll('.c17A li')].map((x) => x.innerText))).catch(() => []); console.log('ceremony', JSON.stringify(items));
  if (items.length < 4) errs.push('the ceremony did not read last month (ribbon, cert, phase, board)'); const shareB = await a.evaluate(() => !!document.getElementById('c17Sh')); if (!shareB) errs.push('no share button on the awards card');
  await a.waitForTimeout(900); await a.screenshot({ path: shots + '/tmecho_awards_desk.png' }); await a.setViewportSize({ width: 390, height: 844 }); await a.waitForTimeout(300); await a.screenshot({ path: shots + '/tmecho_awards_phone.png' }); await a.setViewportSize({ width: 1100, height: 760 });
  await a.evaluate(() => document.getElementById('c17Ok').click()); await a.waitForTimeout(800); const xpB = await a.evaluate(() => window.__pc.S.xp); if (!(xpB > xpA)) errs.push('the ceremony paid no RP');
  const again = await MBx('(MB) => MB.ceremony()'); if (again) errs.push('the ceremony repeated with nothing new'); await promo();
  // ---------- 148: medals and the veteran's move ----------
  const med = await MBx('(MB) => [MB.ccMedal("TRAFFIC"), MB.ccMedal("ARREST / FORCE REVIEW"), MB.ccMedal("ALARM"), MB.ccMedal("HAZARD")]'); console.log('medals', JSON.stringify(med.map((m) => (m.match(/m(\d)/) || [])[1] || '-')));
  if (!/m3/.test(med[0]) || !/m2/.test(med[1]) || !/m1/.test(med[2])) errs.push('medal tiers are wrong');
  let vet = false, t = null, seen = []; for (let tries = 0; tries < 4 && !vet; tries++) { /* a scene without the three ways has no slot for it: try another call */ await a.evaluate(() => { window.__pc.S.vetM = {}; }); t = await C.open(a); if (!t) { errs.push('no call scene'); break; }
    await C.play(a, { right: () => true, choose: (ch) => { seen.push(ch.length); const k = ch.findIndex((x) => /Gold ·|veteran/i.test(x)); if (k >= 0) { vet = true; console.log('vet:', ch[k].replace(/\s+/g, ' ').slice(0, 90)); return k; } return Math.max(0, ch.findIndex((x) => !/tempt|keep it|take it|look the other/i.test(x))); } }); await a.evaluate(() => document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click())); for (let i = 0; i < 10; i++) { const m = await a.evaluate(() => { const m = document.getElementById('modal'); if (m.hidden) return false; window.__pc.closeModal(); return true; }); if (!m) break; await a.waitForTimeout(250); } }
  console.log('choices seen', JSON.stringify(seen)); console.log('call', t, 'vet offered', vet, await a.evaluate(() => (window.__pc.S.stat || {}).vetOffer || 0)); if (t && !vet) errs.push('a gold call type offered no veteran\'s move on ' + t);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
