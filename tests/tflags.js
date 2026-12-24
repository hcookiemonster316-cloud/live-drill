// premise hazard flags (mechanics item 43): running the address shows a flag another officer left on the CAD card;
// knowing it before you arrive pays 5 RP (once); a note of yours that helped is thanked on the air, officer to officer
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=2');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.waitForFunction(() => !document.querySelector('.tCard'), null, { timeout: 15000 }).catch(() => {}); /* the chapter title has its moment first */
  const r = await a.evaluate(async () => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)); pc.closeModal(); pc.late.unpause(); pc.VAR.wantPair = () => false; pc.holdCalls(9999);
    pc.S.cards = pc.S.cards || {}; delete pc.S.cards.ch0; /* the chapter title is owed again */
    pc.dispatchCall(); const c = pc.call; c.accepted = true; let where = null; for (let i = 0; i < 400 && !where; i++) { const t = { where: 'Block ' + (100 + i) + ' Oak Ave' }; await pc.SH.flag(t); if (t.flagN) where = t.where; } if (!where) return 'no address with a flag';
    c.where = where; pc.callCard && 0; pc.late.premRun(c); await w(1200); const card = (document.querySelector('#callCard .ccPremR') || {}).textContent || ''; const tcard = !!document.querySelector('.tCard');
    const xp0 = pc.S.xp; await pc.SH.arrive(c); const xp1 = pc.S.xp; await pc.SH.arrive(c); const xp2 = pc.S.xp;
    pc.S.myNotes = [{ w: 'Maple Court', x: 0, y: 0, d: 0, n: 0, sh: -5, r: 0 }]; const rnd = Math.random; Math.random = () => 0.1; try { pc.SH.rated(); } finally { Math.random = rnd; } await w(100);
    return { card, tcard, flag: c.flagN, paid: xp1 - xp0, again: xp2 - xp1, radio: document.getElementById('radio').innerText }; });
  console.log(JSON.stringify(r)); if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  if (typeof r === 'string') errs.push(r); else {
    if (!r.flag || r.card.indexOf(r.flag) < 0) errs.push('the flag is not on the CAD card: ' + r.card);
    if (r.tcard) errs.push('a chapter title played over the call');
    if (!(r.paid > 0)) errs.push('knowing the flag did not pay'); if (r.again !== 0) errs.push('the flag paid twice');
    if (!/your note at Maple Court helped/.test(r.radio)) errs.push('a helpful note was not thanked on the air'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
