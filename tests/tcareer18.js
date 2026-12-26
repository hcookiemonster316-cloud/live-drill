// Career, part six (career17.js, career18.js, builds.js, units.js, perimeter.js): 149 try a skill for a shift (free,
// one a shift, back at the end of the watch), 151 hybrid styles (two styles within a point: both signatures), 152 a
// unit tryout's practice run (predicts, never a fail), 153 command of a perimeter at rank (named units on the air, a
// held perimeter pays standing and a unit that owes you), 154 the shift bid on the evening card, 155 a paid detail
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { xp: 1300, calls: 30, cash: 100, stat: { shifts: 12 }, cal: { day: 6 }, skills: {}, ways: { talk: 200, observe: 200, enforce: 2 } }, '&calm&seed=11&sig');
  await a.evaluate(async () => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; const MB = (await import('./mechb.js')).MB; await MB.c14(); });
  let loaded = false; for (let i = 0; i < 60 && !loaded; i++) { loaded = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return !!(MB.skTry && MB.bidRow && MB.mentorPick); }); if (!loaded) await a.waitForTimeout(250); } if (!loaded) errs.push('the career modules did not load');
  const promo = () => a.evaluate(() => document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click()));
  const drain = async () => { for (let i = 0; i < 40; i++) { const d = await a.evaluate(() => { document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click()); const d = document.getElementById('dlg'); if (d.hidden) return true; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return false; }); if (d) return; await a.waitForTimeout(220); } };
  // ---------- 149: try a skill ----------
  await a.evaluate(() => window.__pc.locker('skills')); await a.waitForTimeout(300); await a.evaluate(() => { const t = document.querySelector('.lkTabs [data-t=skills]'); if (t) t.click(); }); await a.waitForSelector('[data-sktry]', { timeout: 6000 }).catch(() => errs.push('no Try button in the skill tree'));
  const pts0 = await a.evaluate(() => (document.querySelector('.skPts') || {}).textContent);
  const sid = await a.evaluate(() => { const b = document.querySelector('[data-sktry]'); const id = b && b.dataset.sktry; if (b) b.click(); return id; }); await a.waitForTimeout(400);
  const tr = await a.evaluate((id) => ({ id, v: (window.__pc.S.skills || {})[id], pts: (document.querySelector('.skPts') || {}).textContent, on: !!document.querySelector('.c17Try.on'), more: document.querySelectorAll('[data-sktry]').length }), sid);
  console.log('try', JSON.stringify(tr), 'points before', pts0); if (tr.v !== 'try' || !tr.on) errs.push('Try did not lend the skill'); if (tr.pts !== pts0) errs.push('a loan spent a point'); if (tr.more) errs.push('a second loan was offered in the same shift');
  await a.screenshot({ path: shots + '/tmecho_skilltry_desk.png' }); await a.evaluate(() => window.__pc.closeModal());
  await a.evaluate(() => window.__pc.WV().emit('end')); await a.waitForTimeout(200); const back = await a.evaluate((id) => (window.__pc.S.skills || {})[id] || null, sid); if (back) errs.push('the loan did not go back at the end of the watch');
  // ---------- 151: hybrid ----------
  await a.evaluate(() => { window.__pc.S.insight = 18; }); /* Observer 7, Talker 6: both over the bar, a point apart */
  const hy = await a.evaluate(() => { const B = window.__pc.BLD; B.check(); return { sc: Object.keys(B.STYLES).map((k) => k + ':' + B.score(k)).join(' '), st: B.style(), hy: B.hybrid(), talk: B.is('talker'), obs: B.is('observer'), card: /HYBRID/.test(B.card()) }; }); console.log('hybrid', JSON.stringify(hy));
  if (hy.hy !== 'observer+talker' || !hy.talk || !hy.obs || !hy.card) errs.push('even Talker and Observer did not make The Detective');
  await promo();
  // ---------- 152: practice a tryout ----------
  await a.evaluate(() => { const S = window.__pc.S; S.side = S.side || {}; S.side.unit_hoi1 = 99; S.side.unit_hoi2 = 99; S.sideDone = Object.assign(S.sideDone || {}, { unit_hoi1: 1, unit_hoi2: 1 }); });
  const stg = await a.evaluate(() => window.__pc.UNITX.stage('hoi')); console.log('hoi stage', stg);
  await a.evaluate(() => window.__pc.UNITX.tryout('hoi')); await a.waitForTimeout(400); await C.play(a, {}); await drain();
  const pr = await a.evaluate(() => ({ t: (window.__pc.S.utrack || {}).hoi, dlg: document.getElementById('dlg').hidden, st: (window.__pc.S.stat || {}).tryPrac || 0, own: !!((window.__pc.S.unitsOwn || {}).hoi) }));
  console.log('practice', JSON.stringify(pr)); if (stg !== 'tryout' && !pr.st) errs.push('no practice run on a unit with its quests done (' + stg + ')');
  // ---------- 153: command a perimeter ----------
  await promo(); const cmd = await a.evaluate(async () => { const pc = window.__pc; const MB = (await import('./mechb.js')).MB; const sg = MB.perimSigns(); let r = null; const P = (pc.PERIM || pc.late.PERIM).open({ x: pc.P.x, y: pc.P.y, dir: [1, 0], where: 'Bay St' }, (x) => { r = x; }); if (!P) return { sg, open: false };
    const head = P.el.querySelector('b').textContent; P.corners.slice(0, 3).forEach((c) => P.place(c)); const said = P.el.querySelector('.peOut').textContent; return { sg, open: true, head, said }; });
  console.log('perimeter', JSON.stringify(cmd)); if (!cmd.sg || cmd.sg.length !== 3) errs.push('no call signs to command at rank'); else if (cmd.open && (!/command/.test(cmd.head) || !/take that corner/.test(cmd.said))) errs.push('the perimeter did not run in command mode');
  if (cmd.open) { await a.waitForTimeout(300); await a.screenshot({ path: shots + '/tmecho_perimcmd_desk.png' }); await a.keyboard.press('Escape'); }
  const s0 = await a.evaluate(() => window.__pc.COND.standing()); await a.evaluate(async () => (await import('./mechb.js')).MB.perimCmd(true, '3-Charlie-9')); const s1 = await a.evaluate(() => ({ st: window.__pc.COND.standing(), owe: (window.__pc.S.r11 || {}).owe }));
  if (!(s1.st > s0) || !s1.owe || s1.owe.u !== '3-Charlie-9') errs.push('a held perimeter did not pay standing or leave a unit owing you');
  // ---------- 160: a mentor ----------
  await promo(); await a.evaluate(async () => (await import('./mechb.js')).MB.mentorPick()); await a.waitForSelector('[data-ment]'); await a.waitForTimeout(700); await a.screenshot({ path: shots + '/tmecho_mentor_desk.png' });
  const mu = await a.evaluate(() => { const b = document.querySelector('[data-ment]'); b.click(); return b.dataset.ment; }); await drain();
  const ment = await a.evaluate((u) => ({ m: window.__pc.S.mentor, bar: (window.__pc.UNITX.bar(u) || []).some((r) => /\(mentor\)/.test(r.label)) }), mu); console.log('mentor', JSON.stringify(ment)); if (!ment.m || ment.m.u !== mu || !ment.bar) errs.push('picking a mentor did not lower their unit bar');
  const row = await a.evaluate(async () => (await import('./mechb.js')).MB.mentorRow()); if (!/Mentor/.test(row)) errs.push('no mentor row on Your Path');
  // ---------- 161: advice on the air; 169: the graduation card; 166: the log's share ----------
  await promo(); await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; window.__pc.S.r11 = {}; MB.askPlay('2-Baker-4', ['Found a wallet with cash and no ID on a call. Where does it go?', ['Into property with a receipt and a report', 'Back to the caller who handed it to me', 'Hold it in the car until somebody claims it'], 'Logged.']); });
  await C.play(a, { choose: (ch) => Math.max(0, ch.findIndex((x) => /property with a receipt/.test(x))) }); await drain();
  const ask = await a.evaluate(() => ({ owe: (window.__pc.S.r11 || {}).owe, n: (window.__pc.S.stat || {}).rankAskGood || 0 })); console.log('advice', JSON.stringify(ask)); if (!ask.n || !ask.owe) errs.push('good advice on the air did not pay');
  const gc = await a.evaluate(async () => (await import('./mechb.js')).MB.gradCard()); if (!/HOW YOU GOT HERE/.test(gc) || !/data-c18share/.test(gc)) errs.push('no graduation card');
  await a.evaluate(async () => (await import('./mechb.js')).MB.clog()); const lsh = await a.waitForSelector('#modal [data-c18share="log"]', { timeout: 3000 }).then(() => true).catch(() => false); if (!lsh) errs.push('the career log has no Share button'); await a.evaluate(() => window.__pc.closeModal());
  // ---------- 154 + 155: the evening card ----------
  await promo(); await a.evaluate(() => { const S = window.__pc.S; S.xduty = null; S.courseEve = null; window.__pc.OT.choose(() => { window.__eve = 1; }); }); await a.waitForSelector('.otPick');
  const ev = await a.evaluate(() => ({ bid: !!document.querySelector('.c18Bid [data-bid]'), opts: [...document.querySelectorAll('.otPick')].map((x) => x.innerText.split('\n')[0]) })); console.log('evening', JSON.stringify(ev));
  if (!ev.bid) errs.push('no shift bid on the first evening of the week');
  await a.setViewportSize({ width: 390, height: 844 }); await a.waitForTimeout(300); await a.screenshot({ path: shots + '/tmecho_evening_phone.png' }); await a.setViewportSize({ width: 1100, height: 760 });
  await a.evaluate(() => document.querySelector('[data-bid="night"]').click()); const bid = await a.evaluate(() => window.__pc.S.bid); if (!bid || bid.s !== 'night') errs.push('the bid did not take');
  let got = 0; for (let i = 0; i < 40; i++) got += await a.evaluate(async () => ((await import('./mechb.js')).MB.bidShift('day') === 'night' ? 1 : 0)); console.log('bid granted', got, 'of 40'); if (got < 10 || got > 36) errs.push('the bid chance looks wrong: ' + got);
  const xi = await a.evaluate(() => [...document.querySelectorAll('.otPick')].findIndex((x) => /Extra duty/.test(x.innerText)));
  if (xi < 0) { const forced = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, S = window.__pc.S; for (let d = 0; d < 4; d++) { S.cal.day = (S.cal.day || 1) + 1; const o = MB.xdOpt(S); if (o) return true; } return false; }); if (!forced) errs.push('no extra-duty detail is ever posted'); await a.evaluate(() => window.__pc.closeModal()); }
  else { const cash0 = await a.evaluate(() => window.__pc.S.cash || 0); await a.evaluate((i) => document.querySelectorAll('.otPick')[i].click(), xi); for (let i = 0; i < 60; i++) { await a.waitForTimeout(250); const st = await a.evaluate(() => { const g = document.querySelector('.tdG, .tdBox'); if (g) { const d = document.querySelector('.tdDone'); if (d) { d.click(); return 'td'; } const k = ['ns', 'stop', 'ew', 'stop'][Math.floor(Date.now() / 1500) % 4]; return 'tdrun'; } const d = document.getElementById('dlg'); if (!d.hidden) { const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return 'dlg'; } return window.__eve ? 'done' : 'wait'; }); if (st === 'done') break; if (st === 'tdrun') await a.keyboard.press('ArrowUp'); }
    const cash1 = await a.evaluate(() => window.__pc.S.cash || 0); console.log('detail cash', cash0, '->', cash1); if (!(cash1 > cash0)) errs.push('the detail paid nothing'); }
  // ---------- the Driver's signature (playstyle audit) ----------
  await a.evaluate(() => { const S = window.__pc.S; S.drills = Object.assign(S.drills || {}, { t1: { m: 3 }, t2: { m: 3 }, t3: { m: 3 }, t4: { m: 3 } }); S.sigM = {}; /* four golds: a driver either way */ }); let shield = false;
  for (let tries = 0; tries < 3 && !shield; tries++) { const t = await C.open(a, (x) => /crash|traffic|road|lane|stalled|debris|hazard|vehicle|fender|hit and run/i.test(x.title)); if (!t) { errs.push('no road call'); break; }
    await C.play(a, { right: () => true, choose: (ch) => { const k = ch.findIndex((x) => /Shield the scene|as a shield/.test(x)); if (k >= 0) { shield = true; return k; } return 0; } }); await drain(); await a.evaluate(() => { document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click()); window.__pc.closeModal(); }); }
  console.log('driver signature', shield); if (!shield) errs.push('the Driver style got no signature move on a road call');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
