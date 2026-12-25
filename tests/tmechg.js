// people mechanics, part four (mechg.js): residents' letters at roll call (120), the HQ mailbox (125), thank the
// helper (134). A queued commendation is read on the roll call screen, pays a point of standing and pins on the board;
// a complaint leaves what would have helped; a good call writes a letter that waits in the squad room's mailbox; a
// helper from a de-escalation gets a Thank chip, gives a name, and can come back on a later tense call.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out';
  const save = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, stat: { shifts: 3 }, cond: { standing: 60 },
    mail: { q: [{ k: 'c', sh: -1, who: 'Mrs. Arroyo', w: 'the laundromat', scr: ['Letter to HQ', '"To the sergeant. The officer at the laundromat, 1-Alpha-12, let me finish before deciding anything. Put that in their file." Mrs. Arroyo', 'Somebody took the time to write. That goes in your file.'] }], box: [{ who: 'Mr. Phan', icon: '🧔', w: 'the corner store', t: '1-Alpha-12, you came out to the corner store. You called someone who spoke my language. Nobody ever did that before.', sh: -1, n: 1 }], cmd: 0, cpl: 0 } };
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7&mail&helper');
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
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
