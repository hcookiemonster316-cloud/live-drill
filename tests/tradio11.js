// polish11, Radio: spell the tag on the air (230), the radio glossary (246), emergency traffic (235)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=6&phon');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 1500, calls: 12, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.ackChip, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop,.rv').forEach((x) => x.remove()); pc.late.unpause(); pc.VAR.wantPair = () => false; pc.holdCalls(9999); });
  for (let i = 0; i < 120; i++) { if (await a.evaluate(async () => { try { const { MB } = await import('./mechb.js'); return !!MB.owe; } catch (e) { return false; } })) break; await a.waitForTimeout(500); } await a.waitForTimeout(500); /* radio11 loads in idle time (polish.js, 9 s); polled, since the machine can be slow */
  // 246: a new term is underlined where it was said, lands in the journal, and is not new twice
  const g = await a.evaluate(async () => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)); pc.S.gloss = {}; pc.late.radio('Dispatch', 'Copy that. Respond code 3 to Elm St.'); await w(300);
    const u = document.querySelector('#radio u.r11G'), r = { u: u ? u.textContent : '', got: Object.keys(pc.S.gloss), html: pc.POL.cards() }; pc.late.radio('Dispatch', 'Copy, code 3.'); await w(200); r.again = document.querySelectorAll('#radio u.r11G').length; r.n = Object.keys(pc.S.gloss).length; return r; });
  console.log('glossary', JSON.stringify({ u: g.u, got: g.got, again: g.again, n: g.n, inJournal: /Radio glossary · 2 of/.test(g.html) }));
  if (!/copy|code 3/i.test(g.u)) errs.push('a new radio term was not underlined'); if (g.got.indexOf('Code 3') < 0 || g.got.indexOf('copy') < 0) errs.push('the terms did not go in the glossary'); if (!/Radio glossary · 2 of/.test(g.html)) errs.push('no glossary in the journal'); if (g.n !== 2) errs.push('a term counted twice');
  // 235: key up during emergency traffic and it counts against you; stay off and it counts clean
  const e = await a.evaluate(async () => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)), m = await import('./radio11.js'); pc.S.stat = pc.S.stat || {}; const rd0 = Object.assign({}, pc.SW.rd);
    m.start(1500); await w(300); const red = document.getElementById('radio').classList.contains('r11ET'); pc.SW.st(1, 'ack'); await w(1700); const broke = pc.S.stat.etBroke || 0, off = !document.getElementById('radio').classList.contains('r11ET');
    m.start(1200); await w(1600); return { red, broke, off, quiet: pc.S.stat.etQuiet || 0, rd: pc.SW.rd, rd0 }; });
  console.log('emergency', JSON.stringify(e)); if (!e.red) errs.push('the radio strip did not go red'); if (e.broke !== 1) errs.push('keying up during emergency traffic did not count'); if (!e.off) errs.push('the red strip stayed'); if (e.quiet !== 1) errs.push('staying off the air did not count clean');
  // 231+244: claim a far unit's routine call; that unit owes you one
  const c = await a.evaluate(async () => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)), m = await import('./radio11.js'); pc.holdCalls(9999); if (pc.curCall) pc.dropCall(); pc.closeModal(); const ok = m.offerClaim(); await w(300); const chip = document.querySelector('.ackChip'); const t = chip ? chip.textContent : ''; if (chip) chip.click(); await w(2500);
    const r = { ok, t, cur: !!pc.curCall, owe: pc.S.r11.owe && pc.S.r11.owe.u }; const { MB } = await import('./mechb.js'); r.o1 = MB.owe && MB.owe(); r.o2 = MB.owe && MB.owe(); if (pc.curCall) pc.dropCall(); return r; });
  console.log('claim', JSON.stringify(c)); if (c.ok && (!/take it/.test(c.t) || !c.owe)) errs.push('claiming a call did not work: ' + JSON.stringify(c)); if (c.ok && (!c.o1 || c.o2)) errs.push('the owed unit did not pay back exactly once');
  // 230: spell the tag in order on the stop console
  await a.evaluate(() => { const pc = window.__pc; pc.late.STOPC.open({ tag: 'Florida tag GHT-418', who: 'Dale Mercer' }, 'clean', () => {}); });
  await a.waitForSelector('[data-run="tag"]'); await a.click('[data-run="tag"]'); await a.waitForSelector('.phSp button[data-w]');
  await a.screenshot({ path: 'tradio11_spell.png' });
  for (const w of ['Golf', 'Hotel', 'Tango']) await a.click('.phSp button[data-w="' + w + '"]');
  await a.waitForTimeout(600); const p = await a.evaluate(() => ({ out: (document.querySelector('[data-o="tag"]') || {}).textContent, sharp: (window.__pc.S.stat || {}).phonSharp || 0, box: (document.querySelector('.phSp') || {}).textContent || '' }));
  console.log('spell', JSON.stringify(p)); if (!/VALID/.test(p.out)) errs.push('the return did not come back right after a sharp spelling'); if (p.sharp !== 1) errs.push('a sharp spelling was not counted'); if (!/SHARP ON THE AIR/.test(p.box)) errs.push('no sharp mark');
  await a.screenshot({ path: 'tradio11_sharp.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
