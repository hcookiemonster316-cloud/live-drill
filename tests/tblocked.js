// a blocked quest step (PLAN100 item 97): when a step's place isn't on the map and nobody stands in for it, the
// objective bar says so after ten seconds and offers to play it from where you stand; tapping it plays the step
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=12';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 }, cfg: { callCine: false, text: 'instant' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const set = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const A = pc.activeQ(); if (!A || !A.step) return null; const nst = Object.assign({}, A.step, { at: 'Nowhere Place', npc: undefined });
    if (A.pre) A.q.steps[A.i].pre[A.x] = nst; else A.q.steps[A.i] = nst; return { goal: nst.goal, lot: !!pc.stepLotOf(nst) }; });
  console.log('step', JSON.stringify(set)); if (!set) { errs.push('no active step to block'); } else {
    if (set.lot) errs.push('the blocked step still found a place');
    const shown = await a.waitForSelector('#objSkip', { timeout: 25000 }).then(() => true, () => false);
    const bar = await a.evaluate(() => (document.getElementById('objBar') || {}).innerText || ''); console.log('bar', bar.replace(/\s+/g, ' '));
    if (!shown) errs.push('no offer to play the blocked step'); else {
      const mt = await a.evaluate(() => { const m = document.getElementById('modal'); const t = m.hidden ? '' : m.innerText.slice(0, 80); window.__pc.closeModal(); return t; }); if (mt) console.log('a card was up:', mt.replace(/\s+/g, ' '));
      await a.waitForFunction(() => { const b = document.getElementById('objSkip'); if (b && !b.closest('[hidden]')) { b.click(); return true; } return false; }, null, { timeout: 15000 }).catch(() => errs.push('the offer went away'));
      const played = await a.waitForFunction(() => !document.getElementById('dlg').hidden || !document.getElementById('modal').hidden || (window.__pc.S.stat || {}).blockedSkips, null, { timeout: 10000 }).then(() => true, () => false);
      if (!played) errs.push('the step did not play from here'); const k = await a.evaluate(() => (window.__pc.S.stat || {}).blockedSkips || 0); if (!k) errs.push('the skip was not counted'); } }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
