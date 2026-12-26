// polish8's feedback pieces (juice.js, mechanics 28 and 32): a new building stamps the corner with a thunk and pays
// 3 RP (25 on every tenth), a building from before the stamps never floods the screen, a stamp opens the stamp book;
// payday brings one chip, the slip counts up the cash since the last payday by where it came from, and certification
// pay lands in the wallet once
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5&stamps&payday');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false }, inside: { '0:Library': 1, '0:Sunrise Café': 1 }, certs: { a: 1, b: 2 }, cash: 100, cal: { day: 3 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.ackChip, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // 22: what E will use wears a brass ring at its feet, beside its prompt
  const rg = await a.waitForFunction(() => { const r = document.querySelector('.useRing:not([hidden])'), p = document.querySelector('.usePrompt:not([hidden])'); return r && p ? [r.style.transform, p.textContent] : null; }, null, { timeout: 6000 }).then((h) => h.jsonValue()).catch(() => null);
  console.log('ring', JSON.stringify(rg)); if (!rg || !/translate\(\d+px, ?\d+px\)/.test(rg[0])) errs.push('no brass ring under the target E will use');
  await a.evaluate(async () => { const m = await import('./mechb.js'), j = await import('./juice.js'); if (!m.MB.ju || m.MB.ju.then) m.MB.ju = j.installJuice(m.MB.H); window.__aw = []; const H = m.MB.H, aw = H.award; H.award = (n, w) => { window.__aw.push([n, w]); return aw(n, w); }; });
  await a.waitForTimeout(1600);
  const old = await a.evaluate(() => ({ st: document.querySelectorAll('.jStamp').length, book: Object.keys(window.__pc.S.stamps || {}).length }));
  if (old.st) errs.push('buildings from before the stamps showed a stamp'); if (old.book !== 2) errs.push('the old buildings are not in the book quietly: ' + old.book);
  await a.evaluate(() => { window.__pc.S.inside['0:Fuel Depot'] = 1; });
  await a.waitForSelector('.jStamp', { timeout: 4000 }).catch(() => errs.push('a new building did not stamp'));
  await a.waitForTimeout(700); await a.screenshot({ path: 'tjuice_stamp.png' });
  const st = await a.evaluate(() => ({ lbl: (document.querySelector('.jStamp') || { getAttribute: () => '' }).getAttribute('aria-label'), aw: window.__aw.slice() }));
  console.log('stamp', JSON.stringify(st)); if (!/Fuel Depot/.test(st.lbl)) errs.push('the stamp does not name the building'); if (!st.aw.some((x) => x[0] === 3)) errs.push('a new building did not pay 3 RP');
  await a.click('.jStamp'); await a.waitForSelector('.jBook', { timeout: 3000 }).catch(() => errs.push('the stamp did not open the book'));
  const bk = await a.evaluate(() => document.querySelectorAll('.jBook .jg i').length); if (bk !== 3) errs.push('the book shows ' + bk + ' stamps, not 3'); await a.screenshot({ path: 'tjuice_book.png' });
  await a.keyboard.press('Escape'); await a.waitForTimeout(200); if (await a.$('.jBook')) errs.push('Escape did not close the book'); if (!(await a.evaluate(async () => (await import('./mechb.js')).MB.H.PACE.dbg.free))) errs.push('Escape on the book reached the game (the street is not free)');
  // payday
  await a.evaluate(async () => { const pc = window.__pc; pc.S.cal.day = 15; pc.S.paySh = null; const sh = pc.MEM.shiftNo; pc.S.ledger = [[sh, 10, 40, 'call cleared', 'calls'], [sh, 5, 15, 'helped a regular', 'people'], [sh, 5, 0, 'fact', 'learning'], [sh, 5, 2, 'Night differential', 'calls'], [sh, 5, 2, 'Night differential', 'calls']]; const j = await import('./juice.js'); window.__pay = 0; });
  await a.evaluate(async () => { const m = await import('./mechb.js'); const p = window.__pc; p.TT().payday() || (window.__notpay = 1); m.MB.ju.payCheck(); });
  if (await a.evaluate(() => window.__notpay)) errs.push('day 15 is not payday');
  const chip = await a.waitForFunction(() => [...document.querySelectorAll('.ackChip')].find((x) => /Payday/.test(x.textContent) && x.getClientRects().length), null, { timeout: 20000 }).catch(() => null);
  const cash0 = await a.evaluate(() => window.__pc.S.cash); if (!chip) errs.push('no payday chip'); else await a.evaluate(() => [...document.querySelectorAll('.ackChip')].find((x) => /Payday/.test(x.textContent) && x.getClientRects().length).click());
  await a.waitForSelector('.paySlip', { timeout: 4000 }).catch(() => errs.push('the payslip did not open'));
  await a.waitForFunction(() => { const t = document.querySelector('.paySlip .pr.tot b'); return t && t.textContent !== '$0' && t.closest('.pr').classList.contains('on'); }, null, { timeout: 8000 }).catch(() => {}); await a.waitForTimeout(500); await a.screenshot({ path: 'tjuice_pay.png' });
  const ps = await a.evaluate(() => ({ rows: [...document.querySelectorAll('.paySlip .pr')].map((r) => r.textContent), cash: window.__pc.S.cash }));
  console.log('slip', JSON.stringify(ps));
  if (!ps.rows.some((r) => /Calls and stops\$40/.test(r))) errs.push('the slip does not itemize calls');
  if (!ps.rows.some((r) => /Certification pay · 2 × \$10\$20/.test(r))) errs.push('the slip does not show certification pay');
  if (!ps.rows.some((r) => /This period\$79/.test(r))) errs.push('the total is wrong'); if (!ps.rows.some((r) => /Night differential · 2 night calls\$4/.test(r))) errs.push('night pay is not its own line on the slip (polish16)');
  if (ps.cash - cash0 !== 20) errs.push('certification pay did not land once: ' + cash0 + ' -> ' + ps.cash);
  await a.click('.paySlip button'); await a.waitForTimeout(200); if (await a.$('.paySlip')) errs.push('Bank it did not close the slip');
  // 26: the end of watch walk lands icon by icon before the grade; 27: a priority-one call hushes the score, then it resolves
  const wk = await a.evaluate(async () => { const m = await import('./mechb.js'), pc = window.__pc, sh = pc.MEM.shiftNo; pc.S.ledger = [[sh, 10, 0, 'call cleared', 'calls'], [sh, 5, 0, 'fact learned', 'learning'], [sh, 6, 0, 'call cleared', 'calls'], [sh, 4, 0, 'helped a regular', 'people'], [sh - 1, 9, 0, 'old', 'calls']];
    const r = document.createElement('div'); r.className = 'rpt'; r.innerHTML = '<div class="rptGrade"><span>A</span></div>'; document.body.appendChild(r); m.MB.ju.walk(); await new Promise((res) => setTimeout(res, 40)); const n0 = r.querySelectorAll('.ewLine>i.on').length;
    await new Promise((res) => setTimeout(res, 700)); const out = { n: r.querySelectorAll('.ewLine>i').length, on0: n0, on: r.querySelectorAll('.ewLine>i.on').length, before: !!(r.querySelector('.rptGrade').previousElementSibling || {}).classList && r.querySelector('.rptGrade').previousElementSibling.classList.contains('eowWalk'), txt: (r.querySelector('.eowWalk p') || {}).textContent };
    r.remove();
    const vols = [], st = []; const mu = pc.music, keep = { v: mu.volume, s: mu.sting, on: mu.isOn }; mu.volume = (v) => vols.push(+v.toFixed(3)); mu.sting = (k) => st.push(k); mu.isOn = () => true; pc.S.sound = true; pc.S.cfg.music = .8;
    m.MB.ju.hush({ prio: 3 }); m.MB.ju.hush({ prio: 1 }); await new Promise((res) => setTimeout(res, 2500)); Object.assign(mu, { volume: keep.v, sting: keep.s, isOn: keep.on }); pc.S.sound = false; out.vols = vols; out.st = st; return out; });
  console.log('walk', JSON.stringify(wk));
  if (wk.n !== 4 || wk.on0 >= 4 || wk.on !== 4) errs.push('the walk did not land its 4 icons one by one: ' + JSON.stringify(wk));
  if (!wk.before) errs.push('the walk is not before the grade'); if (!/2 calls/.test(wk.txt || '')) errs.push('the walk does not count the calls: ' + wk.txt);
  if (wk.vols.length !== 2 || wk.vols[0] > .05 || wk.vols[1] !== .8 || wk.st.indexOf('stand') < 0) errs.push('the hush did not drop the score once and resolve: ' + JSON.stringify([wk.vols, wk.st]));
  // 31: the objective bar's chapter strip lights a segment and shimmers when a step finishes
  const ch = await a.evaluate(async () => { const m = await import('./mechb.js'), pc = window.__pc; pc.S.story[0] = 2; await new Promise((r) => setTimeout(r, 1500)); m.MB.ju.chStrip(); const o = document.getElementById('objBar'); const r = { hid: o.hidden, n: o.querySelectorAll('.chSeg b').length, on: o.querySelectorAll('.chSeg b.on').length };
    pc.S.story[0] = 3; m.MB.ju.chStrip(); r.on2 = o.querySelectorAll('.chSeg b.on').length; r.shim = !!o.querySelector('.chSeg.shim'); return r; });
  console.log('chapter', JSON.stringify(ch)); if (!(ch.n > 2 && ch.on === 2 && ch.on2 === 3 && ch.shim)) errs.push('the chapter strip did not light its next segment with a shimmer: ' + JSON.stringify(ch));
  // 10: caught it; 12: a block trust rise sends a wide ripple; 25: the eye's details pop in turn
  const ct = await a.evaluate(async () => { const m = await import('./mechb.js'), pc = window.__pc, c = { accepted: true, bwcOff: 1 }; window.__aw = []; m.MB.ju.caught(c); const t0 = !!document.querySelector('.jCaught'); c.bwcOff = 0; m.MB.ju.caught(c); const t1 = !!document.querySelector('.jCaught'); m.MB.ju.caught(c);
    const d = pc.W.did; pc.S.btrust = pc.S.btrust || {}; pc.S.btrust[d] = pc.S.btrust[d] || {}; m.MB.ju.ripple(); const n0 = pc.PINGS.length; pc.S.btrust[d]['1,1'] = (pc.S.btrust[d]['1,1'] || 0) + 1; m.MB.ju.ripple(); const big = pc.PINGS.slice(n0).filter((p) => p.r === 210).length;
    /* polish16: a new bench the block put out lights up as the wave reaches it */ const n1 = pc.PINGS.length; pc.W.props.push({ t: 'bench', x: Math.floor(pc.P.x) + 3, y: Math.floor(pc.P.y), rec: 1 }); pc.S.btrust[d]['1,1'] += 1; m.MB.ju.ripple(); await new Promise((r) => setTimeout(r, 700)); const lit = pc.PINGS.slice(n1).filter((p) => p.r === 46).length;
    return { t0, t1, rows: (c.mbRows || []).map((r) => r[1]), aw: window.__aw.filter((x) => /caught it/.test(x[1])).length, big, lit }; });
  console.log('caught', JSON.stringify(ct)); if (ct.t0 || !ct.t1 || ct.rows.join() !== 'Caught it' || ct.aw !== 1) errs.push('caught it did not tag once: ' + JSON.stringify(ct)); if (ct.big !== 1) errs.push('a trust rise sent no ripple'); if (ct.lit !== 1) errs.push('the new bench did not light up as the wave passed: ' + ct.lit);
  if (!/PINGS\.push\(\{ x, y, t: tn \+ n \* 140/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'academy', 'game.js'), 'utf8'))) errs.push('the eye no longer pops its details in turn');
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
