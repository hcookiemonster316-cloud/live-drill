// things to touch (touch.js, owner's call 2026-11-28): eight per district, spread out on sidewalks; walking up opens a
// small moment with a choice; the choice pays (or costs), is remembered, and the thing comes back a few shifts later.
// Also: the end-of-watch card says what the shift added up to, and an approach level-up lands as a banner.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  const sp = await a.evaluate(() => { const s = window.__pc.TOUCH.spots(); let close = 0; s.forEach((o, i) => s.forEach((p, j) => { if (i < j && Math.hypot(o.x - p.x, o.y - p.y) < 14) close++; })); return { n: s.length, kinds: new Set(s.map((o) => o.T.k)).size, close }; });
  if (sp.n < 6) fail.push('too few things to touch: ' + sp.n); if (sp.kinds !== sp.n) fail.push('the same thing twice in a district'); if (sp.close) fail.push('things bunched together');
  const xp0 = await a.evaluate(() => { const pc = window.__pc, o = pc.TOUCH.spots().find((x) => x.T.k === 'wallet') || pc.TOUCH.spots()[0]; window.__o = o.id; pc.TOUCH.use(o); return pc.S.xp; });
  for (let i = 0; i < 30; i++) { const s = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return 'done'; const o = d.querySelector('.dlgOpts button:not([disabled])'); if (o) { o.click(); return 'c'; } d.click(); return 'l'; }); if (s === 'done') break; await a.waitForTimeout(250); }
  const r = await a.evaluate((xp0) => { const pc = window.__pc, st = pc.S.touch[window.__o]; return { st: !!st, back: st && st.back > 0, paid: pc.S.xp >= xp0, n: pc.S.touchN, open: pc.TOUCH.spots().filter((o) => o.id === window.__o).length }; }, xp0);
  if (!r.st || !r.back) fail.push('the choice was not remembered'); if (!r.n) fail.push('not counted for the collection');
  const adds = await a.evaluate(() => { const pc = window.__pc; pc.S.facts = pc.S.facts || {}; pc.S.facts['zz_test'] = 1; return typeof pc.addsUp === 'function' ? pc.addsUp() : 'n/a'; });
  if (adds !== 'n/a' && !/ADDED UP TO/.test(adds)) fail.push('end of watch did not add up the shift');
  console.log(JSON.stringify(sp), JSON.stringify(r)); console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
