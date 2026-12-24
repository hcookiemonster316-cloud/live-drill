// the next three goals on screen (PLAN100 item 24): a small panel under the shift orders shows the three closest goals
// with bars; an award moves the bars; tapping one makes it the shift's focus; it hides on a call, follows the
// settings toggle, and on a phone it's a closed chip in the chip row
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  const run = async (opt, phone) => { const c = await b.newContext(opt); const a = await c.newPage(); a.on('pageerror', (e) => errs.push(e.message));
    const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=24';
    await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 880, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 3 } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
    await a.evaluate(() => { window.__pc.closeModal(); window.__pc.goalsHud(); });
    const s0 = await a.waitForFunction(() => { const g = document.getElementById('goalHud'); return g && !g.hidden && g.querySelectorAll('.gRow').length ? { n: g.querySelectorAll('.gRow').length, open: g.classList.contains('open'), inChips: !!g.closest('.hChips, #hSheet'), sheet: !!g.closest('#hSheet'), w: [...g.querySelectorAll('.rchBar>i')].map((i) => i.dataset.to) } : null; }, null, { timeout: 10000 }).then((h) => h.jsonValue(), () => null);
    console.log(phone ? 'phone' : 'desk', JSON.stringify(s0)); if (!s0) { errs.push((phone ? 'phone: ' : '') + 'no goals panel'); await c.close(); return; }
    if (s0.n > 3) errs.push('more than three goals');
    if (phone && s0.sheet) { /* upright, the goals are the bottom sheet's Goals tab (mobile recs 90, 91) */ await a.evaluate(() => { const g = document.querySelector('#hSheet .shGrip'); g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientY: 500 })); g.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientY: 500 })); }); await a.waitForTimeout(300); await a.evaluate(() => document.querySelector('#hSheet .shTabs [data-t="goals"]').click()); await a.waitForTimeout(300); const vis = await a.evaluate(() => [...document.querySelectorAll('#goalHud .gRow')].filter((x) => x.getClientRects().length && x.getBoundingClientRect().height > 10).length); if (!vis) errs.push('phone: the Goals tab shows no goals'); await a.screenshot({ path: 'tgoalhud_phone.png' }); }
    else if (phone) { if (!s0.inChips) errs.push('phone: the panel is not in the chip row'); if (s0.open) errs.push('phone: the panel starts open'); await a.evaluate(() => document.getElementById('goalT').click()); if (!(await a.evaluate(() => document.getElementById('goalHud').classList.contains('open')))) errs.push('phone: tapping the chip did not open it'); await a.screenshot({ path: 'tgoalhud_phone.png' }); }
    else { if (!s0.open) errs.push('desktop: the panel starts closed');
      const ov = await a.evaluate(() => { const o = document.getElementById('orders').getBoundingClientRect(), g = document.getElementById('goalHud').getBoundingClientRect(); return g.top >= o.bottom - 1; }); if (!ov) errs.push('the panel overlaps the shift orders');
      // an award moves the bars (the rank goal is close at 880 RP)
      const rk = await a.evaluate(() => { const pc = window.__pc; for (let i = 0; i < 80 && !pc.REACH.candidates().some((g) => g.k === 'rank'); i++) pc.S.xp += 20; pc.goalsHud(); return pc.REACH.candidates().some((g) => g.k === 'rank'); }); if (!rk) errs.push('could not bring a rank goal within reach');
      const before = await a.evaluate(() => document.querySelector('#goalHud .gRow b') && [...document.querySelectorAll('#goalHud .gRow')].map((r) => r.textContent).join('|'));
      await a.evaluate(() => window.__pc.award(15, 'test'));
      const moved = await a.waitForFunction((b0) => [...document.querySelectorAll('#goalHud .gRow')].map((r) => r.textContent).join('|') !== b0, before, { timeout: 8000 }).then(() => true, () => false);
      if (!moved) errs.push('an award did not update the panel');
      await a.waitForTimeout(1200); await a.screenshot({ path: 'tgoalhud.png' }); console.log('fill', await a.evaluate(() => [...document.querySelectorAll('#goalHud .rchBar>i')].map((i) => getComputedStyle(i).width + '/' + getComputedStyle(i.parentNode).width)));
      // tap one to make it the focus
      await a.evaluate(() => window.__pc.closeModal()); await a.waitForTimeout(300); await a.evaluate(() => document.querySelector('#goalHud .gRow').click()); const f = await a.evaluate(() => ({ k: window.__pc.REACH.focus && window.__pc.REACH.focus.k, on: !!document.querySelector('#goalHud .gRow.on') }));
      if (!f.k || !f.on) errs.push('tapping a goal did not make it the focus');
      // hidden on a call
      const onCall = await a.evaluate(() => { document.body.classList.add('onCall'); const v = getComputedStyle(document.getElementById('goalHud')).display; document.body.classList.remove('onCall'); return v; }); if (onCall !== 'none') errs.push('the panel shows on a call');
      // the settings toggle
      const off = await a.evaluate(() => { const pc = window.__pc; pc.S.cfg.goalHud = false; pc.applyCfg(); const h = document.getElementById('goalHud').hidden; pc.S.cfg.goalHud = true; pc.applyCfg(); return [h, document.getElementById('goalHud').hidden]; });
      if (!off[0] || off[1]) errs.push('the settings toggle did not hide and show the panel'); }
    await c.close(); };
  await run({ viewport: { width: 1280, height: 760 } }, false); await run(devices['iPhone 13'], true);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
