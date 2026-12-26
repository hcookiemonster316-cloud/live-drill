// onboarding (polish13): How to Play says how often you've used each thing or that you haven't tried it, marks pages
// new since your last visit, and searches by what you want; Your Path lists three things not tried yet; the first use
// of a mechanic offers its page on a chip; the sergeant names one new thing a shift; menu items unlock one at a time
const { chromium } = require('playwright');
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { const v = await a.evaluate(fn, arg); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&seed=4&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, stat: { shifts: 5, premRun: 0 }, cfg: { rollCall: 'off' }, menuSeen: {} })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__s13 && window.__s13.ready(), null, { timeout: 30000 });
  const clear = () => a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); if (pc.curCall) pc.dropCall(); pc.holdCalls(999); pc.late.unpause(); return pc.free; });
  for (let i = 0; i < 30 && !(await clear()); i++) await a.waitForTimeout(300);
  await a.evaluate(() => { const pc = window.__pc; window.__rl = ''; const L = pc.late, r0 = L.radio; L.radio = (w, m) => { window.__rl += ' | ' + w + ': ' + m; return r0(w, m); }; });
  // 438: menu items unlock one at a time
  const seen0 = await a.evaluate(() => Object.keys(window.__pc.S.menuSeen || {}).length); await a.waitForTimeout(12000); const seen1 = await a.evaluate(() => Object.keys(window.__pc.S.menuSeen || {}).length);
  console.log('unlocks', seen0, seen1); if (seen1 - seen0 > 1) errs.push((seen1 - seen0) + ' menu items unlocked at once');
  // How to Play: used or not tried, the New tag, search by what you want
  await a.evaluate(() => window.__pc.late.HOWTO.load()); await poll(a, () => !!(window.__pc.late.HOWTO.MECHANICS), null, 10000);
  await a.evaluate(() => { const pc = window.__pc, all = pc.late.HOWTO.all(); pc.S.htSeen = {}; all.forEach((e) => { if (e.k !== 'qpace') pc.S.htSeen[e.k] = 1; }); pc.closeModal(); pc.late.HOWTO.open(null, 'premise'); });
  const ht = await poll(a, () => { const e = document.querySelector('.htE[data-k="premise"] .htUse'); return e && e.textContent; }, null, 8000); console.log('premise', ht); if (ht !== 'Not tried yet') errs.push('an unused page does not say Not tried yet: ' + ht);
  await a.evaluate(() => { const pc = window.__pc; pc.S.stat.premRun = 3; pc.closeModal(); pc.late.HOWTO.open(null, 'premise'); }); const ht2 = await poll(a, () => { const e = document.querySelector('.htE[data-k="premise"] .htUse'); return e && e.textContent; }, null, 8000); if (ht2 !== 'Used 3 times') errs.push('a used page does not count: ' + ht2);
  await a.evaluate(() => { const pc = window.__pc; pc.S.htSeen = {}; pc.late.HOWTO.all().forEach((e) => { if (e.k !== 'qpace') pc.S.htSeen[e.k] = 1; }); pc.closeModal(); pc.late.HOWTO.open(null, 'qpace'); });
  const nw = await poll(a, () => !!document.querySelector('.htE[data-k="qpace"] .htNew'), null, 8000); if (!nw) errs.push('a page new since the last visit has no New tag');
  const srch = await a.evaluate(async () => { const q = document.querySelector('.htQ'); q.value = 'more trust'; q.oninput(); await new Promise((r) => setTimeout(r, 100)); return document.querySelectorAll('.htList .htE').length; }); console.log('search "more trust"', srch); if (srch < 5) errs.push('searching by what you want found ' + srch);
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  // 441: Your Path lists three things not tried yet
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.PATH.panel(); }); const ut = await poll(a, () => document.querySelectorAll('#modal [data-ht]').length, null, 8000); console.log('not tried yet', ut); if (ut !== 3) errs.push('Your Path lists ' + ut + ' things not tried yet');
  if (process.env.SHOT2) await a.screenshot({ path: process.env.SHOT2 });
  await clear();
  // 430: the first use of something offers its page
  await a.evaluate(() => { const pc = window.__pc; pc.S.stat.lookClose = 0; pc.S.s13.jit = Object.assign(pc.S.s13.jit || {}, { premise: 1 }); /* the How to Play check above ran the address three times */ document.querySelectorAll('.ackChip').forEach((x) => x.remove()); window.__s13.jitWatch(); pc.S.stat.lookClose = 1; window.__s13.jitWatch(); });
  const jit = await poll(a, () => { const c = [...document.querySelectorAll('.ackChip')].find((x) => /New to you/.test(x.textContent)); return c && c.textContent; }, null, 12000); console.log('jit', jit); if (!jit || !/Look closely/i.test(jit)) errs.push('the first use did not offer its page: ' + jit);
  // 445: the sergeant names one new thing
  await clear(); await a.evaluate(() => { const pc = window.__pc; pc.S.s13.news = {}; document.querySelectorAll('.ackChip').forEach((x) => x.remove()); window.__s13.newsBeat(1); }); /* asked for now: the shift's own 90 s wait plus a busy beat queue ran past the poll on CI */
  const news = await poll(a, () => { const pc = window.__pc; pc.closeModal(); return /Something new on the board/.test(window.__rl); }, null, 150000); if (!news) errs.push('the sergeant did not name anything new');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
