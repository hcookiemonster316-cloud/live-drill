// know-how perks (mechanics item 301): mastering a lesson turns on its perk, announced once on a banner through the beat
// queue (never on a call); an unmastered lesson gives nothing; perks belong to the chapter they were earned in; How to Play
// names all three
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5');
  const eight = [1, 1, 1, 1, 1, 1, 1, 1];
  await a.evaluate((L) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, log: { 0: L, 1: [1, 0, 0, 1, 0, 1, 0, 0] } })), eight);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && (window.__pc.KH || (window.__pc.late && window.__pc.late.KH)), null, { timeout: 30000 }); await a.evaluate(() => { if (!window.__pc.KH) window.__pc.KH = window.__pc.late.KH; }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.late && pc.late.unpause) pc.late.unpause(); });
  const st = await a.evaluate(() => { const KH = window.__pc.KH; KH.check(); return { safe: KH.has('safe'), force: KH.has('force'), light: KH.has('light'), perks: window.__pc.S.perks }; });
  console.log('after check', JSON.stringify(st));
  if (!st.safe) errs.push('a mastered Safety lesson did not turn on Safe hands');
  if (st.force) errs.push('Deadly Force at 3 of 8 turned on its perk');
  if (st.light) errs.push('an unplayed lesson turned on its perk');
  // announced through the beat queue, once
  const shown = await a.waitForFunction(() => /Know-how: Safe hands/.test(document.body.innerText), null, { timeout: 25000 }).then(() => true).catch(() => false);
  if (process.env.SHOT) { await a.waitForTimeout(500); await a.screenshot({ path: process.env.SHOT }); }
  if (!shown) errs.push('no banner for the new perk');
  const again = await a.evaluate(async () => { window.__pc.KH.check(); window.__pc.KH.check(); await new Promise((r) => setTimeout(r, 400)); return (window.__pc.S.stat || {}).perks; });
  if (again !== 1) errs.push('the perk was earned or announced more than once: ' + again);
  // the chapter owns the perk
  const other = await a.evaluate(() => { const S = window.__pc.S, ch = S.ch; S.ch = 'vo'; const h = window.__pc.KH.has('safe'); S.ch = ch; return h; });
  if (other) errs.push('a Firearms perk is on in another chapter');
  // How to Play lists it with what it gets you
  // How to Play lists it with what it gets you (read from the module itself: the menu loads it lazily)
  const ht = await a.evaluate(async () => { const m = await import('./howto.js'), e = m.HOWTO.flatMap(([, l]) => l).find((x) => x[0] === 'knowhow'), M = m.MECHANICS.knowhow; return e ? [e[3], !!M] : null; });
  if (!ht || !/Safe hands/.test(ht[0]) || !ht[1]) errs.push('How to Play does not explain know-how: ' + JSON.stringify(ht));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
