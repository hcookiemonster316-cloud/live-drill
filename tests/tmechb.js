// story and systems mechanics (mechb.js): the found firearm procedure (item 74) and neighbors as witnesses (item 112).
// The gun: steps tapped in order make it safe and evidence; a step out of order says what comes first and costs the
// score, never the call; a clean run pays RP, files the evidence and (for a stolen gun) a serial lead; the debrief gets
// its row. Neighbors: a regular at that kind of place speaks as much as their hearts allow.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=7&gunproc');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.late && pc.late.unpause) pc.late.unpause(); });
  // 1) the stolen car's pistol: one slip, then every step in order
  await a.evaluate(async () => { const m = await import('./mechb.js'), F = await import('./patrolfam.js'), T = F.FAMILIES.flatMap((f) => f.truths).find((t) => t.gun && /stolen/.test(t.what));
    window.__c = { where: 'Oak Ave', title: 'Abandoned car' }; window.__xp0 = window.__pc.S.xp; window.__done = 0; window.__order = m.GUN_STEPS.map((s) => s[0]); m.MB.gun(window.__c, T, () => { window.__done = 1; }); });
  await a.waitForSelector('.gunG.in');
  const slip = await a.evaluate(() => { document.querySelector('[data-g="mag"]').click(); return document.querySelector('.ggOut').textContent; }); console.log('slip:', slip);
  if (!/^Not yet\. People first/.test(slip)) errs.push('a step out of order did not say what comes first: ' + slip);
  for (const k of await a.evaluate(() => window.__order)) { await a.click('[data-g="' + k + '"]'); await a.waitForTimeout(60); }
  await a.waitForSelector('.ggStamp'); await a.waitForTimeout(500); if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  const g = await a.evaluate(() => ({ row: window.__c.gunRow, p: window.__c.gunProc, xp: window.__pc.S.xp - window.__xp0, ev: (window.__pc.S.evid || []).filter((e) => e.k === 'gun').length, stamp: document.querySelector('.ggStamp').textContent }));
  console.log('gun', JSON.stringify(g));
  if (!g.row || g.row[2] !== 8 || g.row[1] !== 'Found firearm') errs.push('one slip should score 8 of 10: ' + JSON.stringify(g.row));
  if (!g.ev) errs.push('the gun is not in the case file');
  await a.click('.ggLeave'); await a.waitForFunction(() => window.__done === 1, null, { timeout: 3000 }).catch(() => errs.push('the scene did not resume'));
  const xp = await a.evaluate(() => window.__pc.S.xp - window.__xp0); console.log('rp', xp); if (xp < 15) errs.push('processing the gun paid no RP');
  const lead = await a.waitForFunction(() => (window.__pc.S.olog || []).concat(window.__pc.S.cf && window.__pc.S.cf.olog || []).some((x) => /Serial trace/.test(JSON.stringify(x))) || /Serial trace/.test(JSON.stringify(window.__pc.S)), null, { timeout: 3000 }).then(() => true).catch(() => false);
  if (!lead) errs.push('the stolen gun\'s serial opened no lead');
  // stepping away resumes the scene and scores what was done
  await a.evaluate(async () => { const m = await import('./mechb.js'), F = await import('./patrolfam.js'), T = F.FAMILIES.flatMap((f) => f.truths).find((t) => t.gun && /guard/.test(t.what)); window.__c2 = { where: 'the park' }; window.__done2 = 0; m.MB.gun(window.__c2, T, () => { window.__done2 = 1; }); });
  await a.waitForSelector('.gunG.in'); await a.click('[data-g="clear"]'); await a.keyboard.press('Escape'); await a.waitForTimeout(300);
  const away = await a.evaluate(() => ({ d: window.__done2, row: window.__c2.gunRow, open: !!document.querySelector('.gunG') })); console.log('away', JSON.stringify(away));
  if (!away.d || away.open || !away.row || !/stepped away/.test(away.row[4])) errs.push('stepping away did not resume the scene: ' + JSON.stringify(away));
  // 2) neighbors: Dot at the diner, by hearts
  const nb = await a.evaluate(async () => { const m = await import('./mechb.js'), S = window.__pc.S, dot = window.__pc.NPCS.find((n) => n.home === 'diner' && n.d === window.__pc.W.did); if (!dot) return { none: 1 };
    window.__pc.NPCS.filter((n) => n.home === 'diner').forEach((n) => { S.npc[n.id] = 0; }); const run = (h) => { S.npc[dot.id] = h; return m.MB.neighbor({ kind: 'diner', where: 'the Night Owl' }, { fix: 'navy hoodie' }); };
    const lo = run(1), mid = run(3), hi = run(5); const fx = hi.find((l) => l[0] === 'fx'); const x0 = S.xp; if (fx) fx[1](); return { id: dot.id, lo: lo.length, lo0: lo[0][0], mid: mid.map((l) => l[1]), hi: hi.length, paid: S.xp - x0, ev: (S.evid || []).some((e) => e.k === 'witness') }; });
  console.log('neighbor', JSON.stringify(nb));
  if (nb.none) errs.push('no regular at the diner'); else {
    if (nb.lo !== 1 || nb.lo0 !== 'narr') errs.push('a neighbor at one heart said something');
    if (!nb.mid.some((t) => /Navy hoodie/.test(t))) errs.push('a neighbor at three hearts did not give the detail');
    if (nb.hi < 4 || nb.paid < 8 || !nb.ev) errs.push('a neighbor at five hearts gave no lead'); }
  const none = await a.evaluate(async () => { const m = await import('./mechb.js'); return m.MB.neighbor({ kind: 'nowhere-at-all' }, { fix: 'x' }); }); if (none) errs.push('a neighbor came from a place nobody lives');
  const ht = await a.evaluate(async () => { const m = await import('./howto.js'), all = m.HOWTO.flatMap(([, l]) => l); return ['gunproc', 'nbwit', 'recon'].filter((k) => !all.some((e) => e[0] === k) || !m.MECHANICS[k]); });
  if (ht.length) errs.push('How to Play is missing ' + ht.join(', '));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
