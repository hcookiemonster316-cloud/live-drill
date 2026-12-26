// Career, part two (career14.js): 139 the field training phases (Castillo offers the sign-off ride on a chip, the next
// call runs in hard mode for that call only and is never saved that way, a pass signs the phase, pays RP and adds its
// calls to dispatch; a miss costs nothing), 140 ribbons (pinned on the shift report, on the chest and the ID card), 141
// the signature move at Level 5 (a fourth choice on a call that fits; once a shift; it pays what it says)
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  const dor = [{ sh: 1, r: [6, 6, 5, 6, 5] }, { sh: 2, r: [6, 5, 6, 6, 5] }];
  await C.boot(a, { xp: 120, calls: 8, stat: { shifts: 3, deescWin: 5 }, dor, ways: { talk: 40, observe: 3, enforce: 3 } }, '&calm&seed=6&ftp&sig');
  await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
  // ---------- 139: the offer ----------
  const t0 = Date.now(); await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; const m = await MB.c14(); window.__c14 = m; m.tick(); }); console.log('module load + tick ms', Date.now() - t0);
  const chip = await a.waitForFunction(() => [...document.querySelectorAll('.ackChip')].find((x) => /Sign-off ride/.test(x.textContent)), null, { timeout: 15000 }).then(() => true).catch(() => false);
  if (!chip) errs.push('no sign-off chip for Phase I'); else {
    await a.evaluate(() => [...document.querySelectorAll('.ackChip')].find((x) => /Sign-off ride/.test(x.textContent)).click());
    let picked = false; for (let i = 0; i < 60 && !picked; i++) { await a.waitForTimeout(250); picked = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = [...d.querySelectorAll('.dlgOpts [data-k]')].find((x) => /ready/i.test(x.innerText)); if (o) { o.click(); return true; } d.click(); return false; }); }
    if (!picked) errs.push('the offer has no "ready" choice'); await C.clear(a); for (let i = 0; i < 20; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; d.click(); return true; }); if (!open) break; await a.waitForTimeout(200); }
    const armed = await a.evaluate(() => { const S = window.__pc.S; return S.ftp && S.ftp.rd === window.__pc.MEM.shiftNo; }); if (!armed) errs.push('saying ready did not arm the ride');
  }
  // ---------- the ride: hard mode for that call only ----------
  const t = await a.evaluate(() => { const pc = window.__pc; let c = null; for (let k = 0; k < 40 && !c; k++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit && !/fire|smoke/i.test(x.title) && !(pc.INV && pc.INV.fits(x))) c = x; else if (x) pc.dropCall(); } if (!c) return null; pc.WV().emit('accept', c); /* Respond on the CAD card */ pc.dropCall(); c.pre = null; window.__lastCall = c; pc.openCallScene(c); return c.title; }); console.log('ride call', t);
  const during = await a.waitForFunction(() => !document.getElementById('dlg').hidden && window.__lastCall && window.__lastCall.ftp, null, { timeout: 8000 }).then(() => a.evaluate(() => ({ fto: !!window.__pc.S.fto, saved: JSON.parse(localStorage.getItem('patrolcity:v1') || '{}').fto || null, enumerable: Object.keys(window.__pc.S).includes('fto') }))).catch(() => null);
  console.log('during', JSON.stringify(during)); if (!during || !during.fto) errs.push('the ride call is not in hard mode'); else if (during.enumerable || during.saved) errs.push('the ride\'s hard mode leaks into the save');
  let hint = false; const watch = setInterval(() => a.evaluate(() => !!document.querySelector('#dlg .dlgHintB')).then((h) => { if (h) hint = true; }).catch(() => {}), 300);
  await C.play(a, { right: () => true, choose: (ch) => Math.max(0, ch.findIndex((x) => !/tempt|keep it|take it|look the other/i.test(x))) }); clearInterval(watch);
  const drain = async () => { for (let i = 0; i < 60; i++) { const st = await a.evaluate(() => { const m = document.getElementById('modal'), d = document.getElementById('dlg'); if (!m.hidden) { window.__pc.closeModal(); return 'm'; } if (!d.hidden) { const o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); window.__drained = (window.__drained || []).concat([(d.querySelector('#dlgP') || d).innerText.slice(0, 60)]); if (o) o.click(); else d.click(); return 'd'; } return null; }); if (!st) return; await a.waitForTimeout(250); } };
  await drain(); console.log('drained', JSON.stringify(await a.evaluate(() => (window.__drained || []).slice(0, 4))));
  for (let i = 0; i < 20; i++) { const m = await a.evaluate(() => { const m = document.getElementById('modal'); if (m.hidden) return false; window.__pc.closeModal(); return true; }); if (!m) break; await a.waitForTimeout(300); } /* the debrief, as a player closes it */
  if (hint) errs.push('a hint button showed on the sign-off ride');
  for (let i = 0; i < 60 && !(await a.evaluate(() => !!document.querySelector('.c14G.in'))); i++) { await drain(); await a.waitForTimeout(500); } console.log('drained', JSON.stringify(await a.evaluate(() => (window.__drained || []).slice(0, 6))));
  const res = await a.waitForFunction(() => document.querySelector('.c14G.in'), null, { timeout: 30000 }).then(() => a.evaluate(() => ({ h: document.querySelector('.c14G h3').textContent, fto: !!window.__pc.S.fto, ph: window.__pc.S.ftp.ph, tries: window.__pc.S.ftp.tries }))).catch(async () => { console.log('stuck', JSON.stringify(await a.evaluate(() => ({ modal: document.getElementById('modal').hidden ? '' : document.getElementById('modal').innerText.slice(0, 120), dlg: document.getElementById('dlg').hidden, ftp: window.__pc.S.ftp, call: !!window.__pc.curCall })))); return null; });
  console.log('ride result', JSON.stringify(res)); if (!res) errs.push('no evaluation card after the ride'); else { if (res.fto) errs.push('hard mode stayed on after the ride'); if (!(res.ph === 2 || res.tries === 1)) errs.push('the ride neither passed nor counted a try'); }
  await a.screenshot({ path: shots + '/tcareer14_card.png' });
  await a.evaluate(() => { const bt = document.querySelector('.c14G button'); if (bt) bt.click(); }); await a.waitForTimeout(400);
  // a pass, straight through the handler: the phase is signed and its calls join dispatch
  const pass = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, xp0 = S.xp; S.ftp.ph = 1; S.ftp.rd = pc.MEM.shiftNo; const c = { title: 'Test', x: pc.P.x, y: pc.P.y, accepted: true }; window.__c14.onAccept(c); const hard = !!S.fto; pc.WV().emit('call', c, { right: 3, n: 3, choices: [] });
    for (let i = 0; i < 250 && !document.querySelector('.c14G.in'); i++) await new Promise((r) => setTimeout(r, 200)); const card = document.querySelector('.c14G.in'); const txt = card ? card.innerText : ''; await new Promise((r) => setTimeout(r, 1500)); if (card) card.querySelector('button').click();
    return { hard, after: !!S.fto, ph: S.ftp.ph, mechs: pc.late.VDIR.MECHS.filter((m) => /^ft/.test(m.k)).map((m) => m.c()[0]), txt: txt.slice(0, 300), rp: S.xp - xp0, path: window.__c14.pathRow() }; });
  console.log('pass', JSON.stringify(pass)); if (!pass.hard || pass.after) errs.push('hard mode did not switch on and off around the call'); if (pass.ph !== 2) errs.push('a clean ride did not sign Phase I'); if (pass.mechs.length !== 2) errs.push('Phase I did not add its two calls to dispatch'); if (!/signed/i.test(pass.txt)) errs.push('the card does not say signed'); if (pass.rp < 40) errs.push('the pass paid ' + pass.rp + ' RP'); if (!/Phase II/.test(pass.path)) errs.push('Your Path does not show Phase II');
  // ---------- 140: ribbons ----------
  const rib = await a.evaluate(async () => { const pc = window.__pc, MB = (await import('./mechb.js')).MB; window.__c14.tick(); const html = pc.WV().emit('end').join(''); return { html: /Crisis De-escalation/.test(html), ribs: Object.keys(pc.S.ribs || {}), mark: MB.ribMark(), again: /RIBBON/.test(pc.WV().emit('end').join('')) }; });
  console.log('ribbons', JSON.stringify(rib)); if (!rib.html) errs.push('the shift report does not pin the de-escalation ribbon'); if (!/^rib:#/.test(rib.mark || '')) errs.push('no ribbon mark for the sprite'); if (rib.again) errs.push('the ribbon was pinned twice');
  await a.evaluate(() => window.__pc.idCard()); await a.waitForSelector('.idCard', { timeout: 4000 }).catch(() => {}); await a.waitForTimeout(900);
  const idr = await a.evaluate(() => { const r = document.querySelector('.idCard .c14Rack'); return r ? r.querySelectorAll('svg').length : 0; }); if (!idr) errs.push('the ID card has no ribbon rack');
  await (await a.$('.idCard')).screenshot({ path: shots + '/tcareer14_id.png' }).catch(() => {}); await a.evaluate(() => window.__pc.closeModal());
  // ---------- 141: Hear me out ----------
  let seen = null; for (let n = 0; n < 8 && !seen; n++) { const tt = await C.open(a, (x) => !/fire|smoke/i.test(x.title)); if (!tt) break; const r = await C.play(a, { right: () => true, choose: (ch) => { const i = ch.findIndex((x) => /Hear me out/.test(x)); if (i >= 0) seen = ch[i]; return Math.max(0, i); } }); await C.clear(a); await drain(); }
  const sg = await a.evaluate(() => { const S = window.__pc.S; return { used: (S.stat || {}).sigUsed || 0, sigM: S.sigM, follow: (S.followCalls || []).filter((f) => f.sig).length }; });
  console.log('signature', seen, JSON.stringify(sg)); if (!seen) errs.push('no Hear me out on eight calls'); else { if (sg.used !== 1) errs.push('the signature move did not count'); if (sg.follow !== 1) errs.push('Hear me out left no call-back for next shift'); }
  const twice = await a.evaluate(() => { const pc = window.__pc, c = { title: 'x', rules: { intent: 'angry' } }, L = [['choice', [{ wayName: 'a', eff: 'quiet' }, { wayName: 'b', eff: 'observe' }, { wayName: 'c', eff: 'direct' }]]]; window.__c14.gen(c, L, 'x'); return L[0][1].length; }); if (seen && twice !== 3) errs.push('a second signature move was offered the same shift');
  // ---------- 159 review, 163 tiers, 166 career log ----------
  const b2 = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, MB = (await import('./mechb.js')).MB; for (let i = 0; i < 40 && !window.__c14.c15(); i++) await new Promise((r) => setTimeout(r, 100)); const C5 = window.__c14.c15(); if (!C5) return { err: 'career15 never loaded' };
    S.stat.shifts = 5; S.dor = [[6, 6, 4, 6, 6], [6, 5, 4, 6, 6], [6, 6, 3, 6, 5], [5, 6, 4, 6, 6], [6, 6, 4, 5, 6]].map((r, i) => ({ sh: i, r })); S.rev = { sh: -9, goal: { k: 'Radio', v: 4 } }; S.dorF = null;
    const html = C5.review(); const goal = S.rev.goal.k, focus = S.dorF && S.dorF.k, again = C5.review();
    S.cond = S.cond || {}; S.cond.standing = 72; C5.tick(); S.cond.standing = 89; C5.tick();
    pc.idCard(); await new Promise((r) => setTimeout(r, 400)); const tier = (document.querySelector('.idCard .c15Tier') || {}).textContent || ''; pc.closeModal();
    const n = MB.clogN(); MB.clog(); await new Promise((r) => setTimeout(r, 300)); const log = [...document.querySelectorAll('.c15Log li b')].map((x) => x.textContent); pc.closeModal();
    return { met: /Goal met/.test(html), strengths: (html.match(/<p><b>/g) || []).length, goal, focus, again: !!again, tier, n, log }; });
  console.log('review/tiers/log', JSON.stringify(b2));
  if (b2.err) errs.push(b2.err); else { if (!b2.met) errs.push('the review did not see last goal met'); if (b2.strengths !== 3) errs.push('the review lists ' + b2.strengths + ' strengths'); if (b2.goal !== 'Community' || b2.focus !== 'Community') errs.push('the goal is not the weakest row or not the focus'); if (b2.again) errs.push('the review ran twice in a shift');
    if (!/Above reproach/.test(b2.tier)) errs.push('the ID card does not show the standing tier: ' + b2.tier); if (!b2.log.some((t) => /Phase I/.test(t)) || !b2.log.some((t) => /De-escalation/.test(t)) || !b2.log.some((t) => /Above reproach/.test(t))) errs.push('the career log is missing steps: ' + b2.log.join('; ')); }
  // ---------- 157 rested ----------
  const rs = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, C5 = window.__c14.c15(); const at = Date.now() - 3 * 864e5, xp0 = S.xp; const on = C5.restStart(at, Date.now()), twice = C5.restStart(at, Date.now()); pc.WV().emit('call', { title: 'Test' }, { right: 1, n: 1, choices: [] }); await new Promise((r) => setTimeout(r, 1800)); return { on, twice, n: S.rest && S.rest.n, rp: S.xp - xp0 }; });
  console.log('rested', JSON.stringify(rs)); if (!rs.on || rs.twice) errs.push('the rested bonus did not start once'); if (rs.n !== 2 || rs.rp < 15) errs.push('a rested call did not pay: ' + JSON.stringify(rs));
  if (errs.length) { console.log('ERRORS', errs.join(' | ')); process.exitCode = 1; } else console.log('no errors');
  await b.close(); })();
