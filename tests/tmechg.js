// people mechanics, part four (mechg.js): residents' letters at roll call (120), the HQ mailbox (125), thank the
// helper (134). A queued commendation is read on the roll call screen, pays a point of standing and pins on the board;
// a complaint leaves what would have helped; a good call writes a letter that waits in the squad room's mailbox; a
// helper from a de-escalation gets a Thank chip, gives a name, and can come back on a later tense call.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out';
  const save = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, stat: { shifts: 3 }, cond: { standing: 60 },
    mail: { q: [{ k: 'c', sh: -1, who: 'Mrs. Arroyo', w: 'the laundromat', scr: ['Letter to HQ', '"To the sergeant. The officer at the laundromat, 1-Alpha-12, let me finish before deciding anything. Put that in their file." Mrs. Arroyo', 'Somebody took the time to write. That goes in your file.'] }], box: [{ who: 'Mr. Phan', icon: '🧔', w: 'the corner store', t: '1-Alpha-12, you came out to the corner store. You called someone who spoke my language. I could finally say all of it.', sh: -1, n: 1 }], cmd: 0, cpl: 0 } };
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7&mail&helper&read&vouch');
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
  // 120: the sergeant reads the commendation at roll call
  const let0 = await a.waitForSelector('#modal .rcLetter', { timeout: 30000 }).catch(() => null); if (!let0) errs.push('no resident letter at roll call');
  else { const t = await let0.textContent(); if (!/Letter to HQ/.test(t) || !/laundromat/.test(t)) errs.push('the roll call letter reads wrong: ' + t); }
  await a.screenshot({ path: shots + '/tmechg_roll.png' });
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); try { pc.closeModal(); } catch (e) {} });
  await a.waitForFunction(() => (window.__pc.S.mail || {}).cmd === 1, null, { timeout: 8000 }).catch(() => errs.push('the commendation was not counted'));
  await a.waitForFunction(() => window.__pc.COND.state.standing === 61, null, { timeout: 15000 }).catch(() => errs.push('the commendation did not pay standing'));
  // a good call writes a letter (forced with &mail); a bad one a complaint (forced with &mailx)
  const q = await a.evaluate(() => import('./mechg.js').then((m) => { const pc = window.__pc, H = { S: pc.S, saveS: () => {}, stat: () => {}, award: () => {}, PACE: pc.PACE };
    pc.S.mail.sh = -5; m.onCall(H, { title: 'Theft', where: 'the bus shelter', vcn: 'Ms. Okafor', vci: '👩', wrap: 'case' }, { n: 3, right: 3 }); const box = pc.S.mail.box.slice(-1)[0];
    pc.S.mail.sh = -5; m.onCall(H, { title: 'Noise', where: 'the corner', vcn: 'Mr. Haddad' }, { n: 3, right: 0 }); return { box, q: pc.S.mail.q.slice() }; }));
  if (!q.box || !/case number/.test(q.box.t) || !/bus shelter/.test(q.box.t)) errs.push('a good call did not write a letter about what you did: ' + JSON.stringify(q.box));
  if (q.q.some((x) => x.k === 'x')) errs.push('a complaint came without being due (only with &mailx in a test)');
  // 125: the mailbox in the squad room: the new letter shows, reading it pays and marks it read
  await a.evaluate(() => { const pc = window.__pc; pc.S.mail.box.forEach((x) => { x.sh = -1; }); (pc.SROOM || pc.late.SROOM).open(); });
  const mb = await a.waitForSelector('#modal .srMail', { timeout: 8000 }).catch(() => null); if (!mb) errs.push('no mailbox in the squad room');
  else { const t = await a.evaluate(() => document.querySelector('#modal .srMail').closest('#modal').textContent); if (!/Your mailbox · 2 new/.test(t)) errs.push('the mailbox does not count the new letters'); if (!/Mr\. Phan/.test(t) || !/commendation/.test(t)) errs.push('the mailbox is missing a letter or the commendation pin'); }
  await a.evaluate(() => { const m = document.querySelector('#modal .srMail'); if (m) m.scrollIntoView(); });
  await a.screenshot({ path: shots + '/tmechg_mail.png' });
  await a.waitForFunction(() => (window.__pc.S.mail.box || []).every((x) => !x.n), null, { timeout: 6000 }).catch(() => errs.push('opening the mailbox did not mark the letters read'));
  const reel = await a.evaluate(() => import('./mechb.js').then((m) => m.MB.reel()));
  if (!reel.some((x) => /letters from people you helped/.test(x[1]))) errs.push('the graduation reel has no letters line: ' + JSON.stringify(reel));
  await a.evaluate(() => window.__pc.closeModal());
  // 134: a helper on a de-escalation gets a Thank chip; thanked, they give a name and can come back
  await a.evaluate(() => import('./mechb.js').then((m) => import('./deesc.js').then((d) => { m.MB.deThird({ third: d.THIRD.citation, thirdOk: 1 }, 'citation', 'win'); })));
  const chip = await a.waitForSelector('.ackChip', { timeout: 8000 }).catch(() => null); if (!chip) errs.push('no Thank chip after the helper');
  else { const t = await chip.textContent(); if (!/^Thank his wife/.test(t)) errs.push('the chip reads wrong: ' + t); await a.screenshot({ path: shots + '/tmechg_chip.png' }); await chip.click();
    for (let i = 0; i < 30; i++) { await a.waitForTimeout(250); const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; d.click(); return true; }); if (i === 3) await a.screenshot({ path: shots + '/tmechg_thanks.png' }); if (!open && i > 4) break; } }
  const hp = await a.evaluate(() => (window.__pc.S.helpers || {}).citation); if (!hp || hp.name !== 'Lorena') errs.push('thanking did not keep the helper: ' + JSON.stringify(hp));
  const back = await a.evaluate(() => import('./mechb.js').then((m) => { const pc = window.__pc; pc.S.helpers.citation.sh = -9; pc.S.helpers.citation.d = pc.W.did; return m.MB.helper(); }));
  if (!back || back[2] !== 'ally' || !/Lorena/.test(back[3])) errs.push('a thanked helper did not come back on a tense call: ' + JSON.stringify(back));
  // 127: the language line's operator is Amira; after the call her note waits in the mailbox
  await a.evaluate(() => import('./mechb.js').then((m) => { const pc = window.__pc; pc.dlg(m.MB.interp([['narr', 'A trained interpreter, word for word.']]), () => { window.__ld = 1; }); }));
  for (let i = 0; i < 30; i++) { await a.waitForTimeout(250); if (i === 3) await a.screenshot({ path: shots + '/tmechg_amira.png' }); const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; d.click(); return true; }); if (!open && i > 4) break; }
  const am = await a.evaluate(() => import('./mechg.js').then((m) => { const pc = window.__pc, H = { S: pc.S, saveS: () => {}, stat: () => {}, award: () => {}, PACE: pc.PACE }; const n0 = (pc.S.interp || {}).n; m.onCall(H, { where: 'the corner store', interpBy: 'line' }, { n: 3, right: 1 }); return { n0, box: pc.S.mail.box.filter((x) => x.amira).length }; }));
  if (am.n0 !== 1) errs.push('the language line did not count the call with Amira: ' + JSON.stringify(am)); if (am.box !== 1) errs.push('no note from Amira in the mailbox after the first call');
  // 129: early in a tense talk, where you stand is the choice, and the scene moves you
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop,.ackChip').forEach((x) => x.remove()); pc.late.unpause(); pc.DE.start({ deesc: 'lockout', where: 'Harbor View Apartments' }, () => {}); });
  await a.waitForSelector('#deLive .deOpts [data-k]', { timeout: 6000 }).catch(() => errs.push('the de-escalation did not open'));
  await a.evaluate(() => { const bs = [...document.querySelectorAll('#deLive .deOpts [data-k]')]; const bad = /calm down|Order them|humor|Move in closer|close the distance/i; (bs.find((x) => !bad.test(x.innerText)) || bs[0]).click(); });
  let dist = null; for (let i = 0; i < 20 && !dist; i++) { await a.waitForTimeout(300); dist = await a.evaluate(() => { const bs = [...document.querySelectorAll('#deLive .deOpts [data-k]')]; const t = bs.map((x) => x.innerText).join(' | '); return bs.length === 3 && /side-on|at an angle/.test(t) && /step back|few feet/i.test(t) ? t : null; }); }
  if (!dist) errs.push('no distance choice on the second turn of a tense talk'); else {
    await a.screenshot({ path: shots + '/tmechg_dist.png' }); await a.evaluate(() => { [...document.querySelectorAll('#deLive .deOpts [data-k]')].find((x) => /side-on|at an angle/.test(x.innerText)).click(); }); await a.waitForTimeout(900);
    const d = await a.evaluate(() => { const ps = [...document.querySelectorAll('#deLive .deBoard svg path')]; return ps.map((x) => x.getAttribute('d')).join(' '); }); if (!/M93 150 L142 120/.test(d)) errs.push('the scene did not move you side-on: ' + d); await a.screenshot({ path: shots + '/tmechg_angle.png' }); }
  // 133: read to a class on the evening menu (a school day, Eastside open); the kind answers bring a drawing to the mailbox
  await a.evaluate(() => { const pc = window.__pc; document.querySelectorAll('#deLive').forEach((x) => x.remove()); try { pc.closeModal(); } catch (e) {} pc.late.unpause(); pc.S.unlocked = [0, 1]; pc.S.stat.shifts = 7; pc.S.readK = null; pc.S.cal = { day: 2 }; pc.S.btrust = { 1: { '1,1': 2, '2,2': 2, '3,3': 2 } }; });
  const ro = await a.evaluate(() => import('./mechb.js').then((m) => { m.MB.offOpt(window.__pc.S); return new Promise((r) => setTimeout(() => r(m.MB.offOpt(window.__pc.S)), 800)); }));
  if (!ro || ro.k !== 'read') errs.push('no Read to a class on the evening menu: ' + JSON.stringify(ro));
  else { await a.evaluate((o) => import('./mechb.js').then((m) => m.MB.offPlay(o, () => { window.__rd = 1; })), ro);
    for (let i = 0; i < 60; i++) { await a.waitForTimeout(250); const st = await a.evaluate(() => { if (window.__rd) return 'done'; const d = document.getElementById('dlg'); if (d.hidden) return ''; const o = [...d.querySelectorAll('.dlgOpts [data-k]')]; if (o.length) { (o.find((x) => /Sit on the rug|Mostly I help|Grown-ups make/.test(x.textContent)) || o[0]).click(); return 'pick'; } d.click(); return ''; }); if (i === 6) await a.screenshot({ path: shots + '/tmechg_read.png' }); if (st === 'done') break; }
    const rr = await a.evaluate(() => { const S = window.__pc.S; return { up: Object.values(S.btrust[1]).filter((v) => v === 3).length, draw: (S.mail.box || []).some((x) => /OFISER/.test(x.t)) }; });
    if (rr.up !== 2 || !rr.draw) errs.push('reading well did not lift two Eastside blocks and send a drawing: ' + JSON.stringify(rr)); }
  // 132: a regular at three hearts in this district can vouch at a shut door; being asked is a heart
  const vc = await a.evaluate(() => import('./mechb.js').then(async (m) => { const pc = window.__pc, n = pc.NPCS.find((x) => x.d === pc.W.did && !x.cat); pc.S.npc[n.id] = 3; const v = m.MB.voucher(); if (!v) return { none: 1 }; m.MB.vouched(v, '12 Palm Ave'); await new Promise((r) => setTimeout(r, 1500)); return { v, h: pc.S.npc[n.id], id: n.id, rec: (pc.S.vouch || {})['12 Palm Ave'] }; }));
  if (!vc.v || vc.h !== 4 || !vc.rec || vc.rec.by !== vc.id) errs.push('vouching did not pay the regular a heart or keep the door: ' + JSON.stringify(vc));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
