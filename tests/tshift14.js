// the rest of Shift (polish14, shift14.js): night says what it brings under its pick; locker prep on the start screen
// (stretch makes the foot chase quicker this shift); today's condition goes on roll call's screen (MB.rcScr) and
// isn't said again on the air; the evening card carries the week's plan (PLANNED tag, a day cycles, tonight's pick is
// kept against it, a kept week pays); parked work writes up a call; the end-of-watch checklist ticks, a clean one pays,
// an open row closes with one tap; highlights show the shift's best moments as framed clips
const { chromium } = require('playwright');
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { const v = await a.evaluate(fn, arg); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&seed=7&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, stat: { shifts: 4 }, cfg: { rollCall: 'off' }, cal: { day: 3 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])');
  // 408 + 420 on the start screen
  const st = await poll(a, () => { const s = document.getElementById('start'); return s.querySelector('.s14Lk') && s.querySelector('[data-s="night"]') ? 1 : 0; }, null, 20000);
  if (!st) errs.push('no locker row on the start screen');
  await a.click('[data-s="night"]'); const nn = await poll(a, () => { const n = document.querySelector('#start .stNight'); return n && n.textContent; }, null, 5000); console.log('night', nn); if (!nn || !/quieter radio/.test(nn)) errs.push('night did not say what it brings');
  await a.click('[data-s="day"]'); if (await poll(a, () => !document.querySelector('#start .stNight'), null, 3000) == null) errs.push('the night line stayed on a day pick');
  await a.click('.s14Lk [data-lk="stretch"]'); const lk = await a.evaluate(() => window.__pc && window.__pc.S.s14 && window.__pc.S.s14.lkPick); if (lk !== 'stretch') errs.push('the locker pick was not kept: ' + lk);
  await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__s14 && window.__s14.ready(), null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; window.__rl = ''; const L = pc.late, r0 = L.radio; L.radio = (w, m) => { window.__rl += ' | ' + w + ': ' + m; return r0(w, m); }; pc.holdCalls(999); pc.VAR.wantPair = () => false; const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
  const fc = await poll(a, async () => { const M = await import('/academy/mechb.js'); return M.MB.fcBoost && M.MB.fcBoost(); }, null, 15000); console.log('stretch', fc); if (fc !== 8) errs.push('stretching did not quicken the foot chase');
  // 401/413 in the Briefing Room
  const scr = await a.evaluate(async () => { const pc = window.__pc, M = await import('/academy/mechb.js'), X = pc.S.s13; pc.closeModal(); /* the screen is the Briefing Room's; the roll call card keeps its slot for letters */ X.cond = 'rain'; X.condSh = pc.MEM.shiftNo; X.condSaid = -1; const r = M.MB.rcScr(); return [r, X.condSaid === pc.MEM.shiftNo]; });
  const card = await a.evaluate(async () => { const pc = window.__pc, M = await import('/academy/mechb.js'), X = pc.S.s13; X.condSaid = -1; pc.openModal('<p>Roll call</p><div class="qAct"></div>'); const r = M.MB.rcScr(); pc.closeModal(); return r; }); if (card) errs.push('the condition took the roll call card\'s letter slot');
  console.log('briefing', JSON.stringify(scr)); if (!scr[0] || !/conditions/.test(scr[0][0]) || !/Traffic calls pay/.test(scr[0][1])) errs.push('the condition is not on roll call\'s screen'); if (!scr[1]) errs.push('the condition would be said again on the air');
  // 398: the week's plan on the evening card
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.OT.choose(() => { window.__eve = 1; }); });
  const wk = await poll(a, () => { const m = document.getElementById('modal'); const d = m.querySelector('.s14Wk'); return d && [d.querySelectorAll('[data-d]').length, !!m.querySelector('.s14Pl'), d.querySelector('.now') && d.querySelector('.now').dataset.d]; }, null, 6000);
  console.log('week', JSON.stringify(wk)); if (!wk) errs.push('no week plan on the evening card'); else { if (wk[0] !== 7) errs.push('the plan has ' + wk[0] + ' days'); if (!wk[1]) errs.push('tonight\'s planned choice is not marked'); if (wk[2] !== '2') errs.push('tonight is not day 3 of the week'); }
  const cyc = await a.evaluate(() => { const X = window.__pc.S.s14, k0 = X.wk.p[4]; document.querySelector('.s14Wk [data-d="4"]').click(); return [k0, X.wk.p[4]]; }); if (cyc[0] === cyc[1]) errs.push('tapping a day did not change it');
  const want = await a.evaluate(() => window.__pc.S.s14.wk.p[2]);
  await a.evaluate(() => { const b = document.querySelector('.otPick .s14Pl'); b.closest('.otPick').click(); });
  for (let k = 0; k < 30; k++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d && !d.hidden) { d.click(); const o = d.querySelector('.opt, .dlgOpt, button[data-i]'); if (o) o.click(); return 1; } return 0; }); if (!open) break; await a.waitForTimeout(250); }
  const got = await poll(a, () => window.__pc.S.s14.wk.got[2], null, 4000); console.log('kept', got, want); if (got !== want) errs.push('tonight\'s evening was not kept against the plan: ' + got + ' vs ' + want);
  const paid = await a.evaluate(() => { const s = window.__s14, W = { wk: 0, p: ['study', 'study', 'study', 'study', 'study', 'rest', 'rest'], got: { 0: 'study', 1: 'study', 2: 'study', 3: 'study', 4: 'study', 5: 'rest', 6: 'friends' }, paid: 0 }; s.settle(W); return W.paid; });
  if (!paid || !(await poll(a, () => (window.__pc.S.ledger || []).some((r) => Array.isArray(r) && /Kept the week/.test(r[3])), null, 20000))) errs.push('a kept week did not pay');
  // 403: parked work writes up a call
  const pk = await a.evaluate(() => { const s = window.__s14; s.X.grabOn = 1; s.onCall({ title: 'Loose dog in the park', where: 'Bay St', prio: 3 }); s.onCall({ title: 'Shoplifter at the corner store', where: 'Main St', prio: 1, s14rep: 1 }); const o0 = s.owedReports(); s.parkMenu(); const btn = document.querySelector('#modal [data-pk="rep"]'); if (btn) btn.click(); return [o0, !!btn, s.owedReports(), s.SH().hl.length]; });
  console.log('parked', JSON.stringify(pk)); if (pk[0] !== 1) errs.push('owed reports should be 1, got ' + pk[0]); if (!pk[1]) errs.push('parked work did not offer the write-up'); if (pk[2] !== 0) errs.push('writing it up while parked did not clear it'); if (pk[3] !== 2) errs.push('highlights kept ' + pk[3] + ' frames for two calls');
  // 402 + 414: the checklist and the highlights in the report
  const eow = await a.evaluate(() => { const pc = window.__pc, s = window.__s14, sh = pc.MEM.shiftNo; pc.S.evid = (pc.S.evid || []).concat([{ k: 'photo', text: 'the bag', sh, t: Date.now() }]); const d = document.createElement('div'); d.id = 't14'; d.innerHTML = s.highlights() + s.checklist(); document.body.appendChild(d);
    const out = { clips: d.querySelectorAll('.s14Clip img').length, first: (d.querySelector('.s14Clip figcaption') || {}).textContent, rows: d.querySelectorAll('.s14Chk li').length, open: d.querySelectorAll('.s14Chk [data-fix]').length, clean: s.X.chkClean, hl0: s.X.hl0 && s.X.hl0.t };
    const f = d.querySelector('[data-fix="ev"]'); if (f) f.click(); out.fixed = s.X.evLog === sh && d.querySelector('[data-row="ev"]').classList.contains('ok'); pc.S.evid.pop(); s.X.evLog = -1; d.innerHTML = s.checklist(); out.clean2 = s.X.chkClean; d.remove(); return out; });
  console.log('eow', JSON.stringify(eow)); if (eow.clips !== 2) errs.push('highlights showed ' + eow.clips + ' clips'); if (!/Shoplifter/.test(eow.first || '')) errs.push('the Priority 1 call is not the top highlight'); if (eow.rows !== 4) errs.push('the checklist has ' + eow.rows + ' rows');
  if (eow.open !== 1 || eow.clean) errs.push('unlogged evidence should leave one open row'); if (!eow.fixed) errs.push('one tap did not close the evidence row'); if (!eow.clean2) errs.push('a done shift did not read clean'); if (!/Shoplifter/.test(eow.hl0 || '')) errs.push('the share card does not get the top highlight');
  if (!(await poll(a, () => (window.__pc.S.ledger || []).some((r) => Array.isArray(r) && /Tidy shift/.test(r[3])), null, 20000))) errs.push('a clean checklist did not pay');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
