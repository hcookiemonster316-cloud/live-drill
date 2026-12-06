// calls holding (PLAN100 item 17): while you work a call, up to three more wait for you on the card; a routine one can
// sort itself out, a priority 2 can get worse, a priority 1 that sits goes to another unit; when you clear you choose,
// the choice says what happens to the rest, the debrief grades the priority call, and the caller mentions the wait
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&stack&seed=17';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false, text: 'instant' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  // on a call, with three built to hold (a fourth is refused)
  const r = await a.evaluate(() => { const pc = window.__pc, HQ = pc.HQ(); pc.closeModal(); for (let k = 0; k < 6 && !pc.call; k++) pc.dispatchCall(); const c = pc.call; if (!c) return 'no call'; c.accepted = true;
    const built = []; for (let k = 0; k < 150 && built.length < 4; k++) { const h = pc.holdBuild(); if (h && h.title !== c.title && !built.some((x) => x.title === h.title)) built.push(h); }
    ['Loud music next door', 'Shopping cart in the road', 'Lost dog on the corner'].forEach((t) => { if (built.length && built.length < 4) built.push(Object.assign({}, built[0], { title: t })); }); /* the city can build fewer distinct calls on a given roll */ if (built.length < 4) return 'built only ' + built.length; built[0].prio = 3; built[1].prio = 2; built[2].prio = 1; built[3].prio = 3;
    const adds = built.map((h) => HQ.add(h)); const dup = HQ.add(Object.assign({}, built[0], { prio: 2 })); pc.callCard && pc.callCard(); const card = document.getElementById('callCard').innerText; window.__shot = 1;
    return { adds, dup, n: HQ.list().length, card: /HOLDING/.test(card), cur: pc.call === c, inc: built.map((h) => h.title) }; });
  console.log('hold', JSON.stringify(r)); if (typeof r === 'string') errs.push(r); else {
    if (r.n !== 3 || r.adds[3] !== false) errs.push('the list did not stop at three'); if (r.dup !== false) errs.push('the same call was held twice'); if (!r.cur) errs.push('building a held call replaced the current call');
    if (!r.card) errs.push('the call card does not show what is holding');
    await a.locator('#callCard').screenshot({ path: 'tstack.png' }).catch(() => {});
    // waiting does something: the routine one sorts itself out or stays, the P2 escalates or stays, the P1 goes to another unit after 30 min
    const ev = await a.evaluate(() => { const pc = window.__pc, HQ = pc.HQ(), L = HQ.list(), now = pc.clock; const r3 = L.find((c) => c.prio === 3), r1 = L.find((c) => c.prio === 1);
      r3.held = now - 41; r1.held = now - 31; HQ.tick(1.2); return { left: HQ.list().length, p1gone: !HQ.list().includes(r1), r3ev: r3.holdEv }; });
    console.log('evolve', JSON.stringify(ev)); if (!ev.p1gone) errs.push('a priority 1 that sat 30 minutes was not sent to another unit'); if (ev.r3ev !== 1) errs.push('the routine call never got its chance to settle');
    // clear: offered the choice; take the lowest priority on purpose
    await a.evaluate(() => { const pc = window.__pc, HQ = pc.HQ(); const L = HQ.list(); if (L.length < 2) HQ.add(Object.assign({}, L[0], { title: 'Dog barking for hours', prio: 3, held: pc.clock, holdEv: 0 })); L.forEach((c) => { c.held -= 25; }); pc.call = null; pc.callCard && pc.callCard(); HQ.offer(); });
    const opts = await a.waitForFunction(() => { const b = [...document.querySelectorAll('#dlg .dlgOpts button')]; return b.length >= 2 ? b.map((x) => x.textContent) : null; }, null, { timeout: 8000 }).then((h) => h.jsonValue(), () => null);
    console.log('offer', JSON.stringify(opts)); if (!opts) errs.push('no choice of held calls'); else {
      if (!opts.every((t) => /waiting \d+ min|just came in/.test(t))) errs.push('the choice does not say how long each has waited');
      const kick = await a.evaluate(() => document.getElementById('dlg').innerText); if (!/other unit|another unit/i.test(kick)) errs.push('the choice does not say what happens to the rest');
      await a.evaluate(() => { const b = [...document.querySelectorAll('#dlg .dlgOpts button')]; b[b.length - 1].click(); });
      const got = await a.waitForFunction(() => { const c = window.__pc.call; return c && c.prioRow ? { row: c.prioRow, waited: c.waited, line: window.__pc.HQ().waitLine(c) } : null; }, null, { timeout: 8000 }).then((h) => h.jsonValue(), () => null);
      console.log('took', JSON.stringify(got)); if (!got) errs.push('the chosen call did not become yours'); else { if (got.row[2] > 5) errs.push('the debrief did not mark taking the lower priority first'); if (!(got.waited >= 20) || !got.line) errs.push('the caller does not mention the wait'); } } }
  // calm holds them
  const calm = await a.evaluate(() => { const pc = window.__pc; pc.calm(true); const HQ = pc.HQ(); HQ.reset(); const c = pc.call || {}; c.accepted = true; pc.call = c.title ? c : pc.call; for (let i = 0; i < 400; i++) HQ.tick(1.1); pc.calm(false); return HQ.list().length; });
  if (calm) errs.push('calm mode still stacked calls');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
