// the weave (PLANSYS.md): one award ledger with per-system totals shown on Your Path; one "what's next" brain that puts
// a promise due before learning; the end-of-shift hook can come from a promise; a trophy card waits while a toast is up
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, mem: { d: [], shift: 4, pr: [] } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, WV = pc.WV(), o = {};
    pc.award(40, 'Call cleared: noise complaint'); pc.award(25, 'Fact learned: following distance'); pc.award(15, 'Kept your word to Ms. Ortiz');
    o.led = (S.ledger || []).slice(-3).map((x) => x[4]); o.sum = Object.keys(S.ledSum || {}).sort();
    o.html = /Where your RP came from/.test(WV.ledgerHTML(5));
    pc.MEM.open.push({ who: 'Ms. Ortiz', where: 'Palm Street', x: pc.P.x, y: pc.P.y, did: pc.W.did, sh: pc.MEM.shiftNo }); o.next = pc.PATH.nextStep().t; o.hooks = WV.hooks().map((h) => h.k);
    WV.shiftStart(); pc.award(30, 'Call cleared: theft'); o.sheet = WV.sheetHTML(); S.npc = S.npc || {}; const rid = Object.keys(S.npc)[0]; o.chain = WV.chainHTML();
    pc.PATH.panel(); o.panel = !!document.querySelector('#modal .lgBox') && !!document.querySelector('#modal .wvChain'); pc.closeModal();
    return o; });
  console.log(JSON.stringify(r));
  if (r.led.join() !== 'calls,learning,people') errs.push('ledger systems wrong: ' + r.led);
  if (!r.html || !r.panel) errs.push('the ledger is not on Your Path');
  if (!/Check back on Ms. Ortiz/.test(r.next)) errs.push('a promise due did not come first: ' + r.next);
  if (!/\+\d+\s*<\/b><small>RP/.test(r.sheet) || !/Payslip: calls/.test(r.sheet)) errs.push('the shift sheet or payslip is wrong: ' + r.sheet.replace(/<[^>]+>/g, ' '));
  if (!/Who trusts you here/.test(r.chain)) errs.push('no relationship chain');
  if (r.hooks.indexOf('promise') < 0) errs.push('the promise did not offer a hook');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
