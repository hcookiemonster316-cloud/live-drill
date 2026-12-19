// nothing abrupt (owner, 2026-12-19): calls, conversations, arrivals and results each pass through a transition, and no
// popup (banner, trophy, lore card, toast) opens while a line is being said. Plays seeded calls with &beats.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, { cfg: { rideWith: 'walsh', sound: false } }, '&seed=23&calm&beats&cuts');
  await a.evaluate(() => { globalThis.__grammar = []; window.__over = []; setInterval(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return; const on = ['#banner:not([hidden]):not(.bow)', '#trToast:not([hidden])', '.lorePop', '#toast.on'].filter((q) => { const e = document.querySelector(q); return e && getComputedStyle(e).opacity > .2 && getComputedStyle(e).display !== 'none'; }); if (on.length) window.__over.push(on.join(',')); }, 150);
    const pc = window.__pc; setTimeout(() => { pc.banner && 0; }, 0); });
  // a call: dispatch tone lead-in, the arrival, the stage, then the results beat card
  await a.evaluate(() => { const pc = window.__pc; pc.dispatchCall(); });
  await a.waitForFunction(() => (globalThis.__grammar || []).some((e) => e[0] === 'lead' && e[1] === 'call'), null, { timeout: 15000 }).catch(() => fail.push('no dispatch lead-in before the call'));
  const t = await C.open(a); await C.play(a); for (let i = 0; i < 6 && await a.evaluate(() => !document.getElementById('dlg').hidden); i++) await C.play(a);
  await a.waitForFunction(() => (globalThis.__grammar || []).some((e) => e[0] === 'beat-card'), null, { timeout: 15000 }).catch(() => {});
  // during the talk, popups try to land: they must wait for the line to end
  await a.evaluate(() => { const pc = window.__pc; let c = null; for (let i = 0; i < 40 && !c; i++) { pc.dispatchCall(); const x = pc.curCall; if (x && x.x != null && !x.pursuit && !x.ops && !x.deesc) c = x; else if (x) pc.dropCall(); } pc.dropCall(); window.__arr = 0; pc.CIN.callArrive(c, () => { window.__arr = 1; }); }); await a.waitForFunction(() => window.__arr, null, { timeout: 20000 }).catch(() => fail.push('the arrival shot never finished'));
  const t2 = await C.open(a); await a.waitForTimeout(800); await a.evaluate(() => { const pc = window.__pc; pc.quietTest && pc.quietTest.banner('Test banner', 'should wait'); pc.quietTest && pc.quietTest.trophy(); }); await C.play(a); await C.clear(a);
  const g = await a.evaluate(() => globalThis.__grammar || []), kinds = (src) => [...new Set(g.filter((e) => !src || e[1] === src || e[0] === src).map((e) => e[0]))];
  console.log('events: ' + [...new Set(g.map((e) => e[0] + ':' + e[1]))].join(' '));
  if (!g.some((e) => e[0] === 'stage-in')) fail.push('a call talk did not open on a stage'); if (!g.some((e) => e[0] === 'fade-up' && e[1] === 'cinema')) fail.push('no arrival shot'); if (!g.some((e) => e[0] === 'beat-card')) fail.push('results came with no beat card');
  // a conversation with a regular opens on its stage
  const k = await a.evaluate(async () => { const pc = window.__pc, n = pc.NPCS.find((x) => x.d === pc.W.did && !x.cat); globalThis.__grammar = []; pc.npcTalk({ n, x: pc.P.x + 1, y: pc.P.y }); await new Promise((r) => setTimeout(r, 700)); return (globalThis.__grammar || []).some((e) => e[0] === 'stage-in'); }); if (!k) fail.push('a conversation opened with no transition');
  const over = await a.evaluate(() => window.__over); if (over.length) fail.push('popup over a speaking line: ' + [...new Set(over)].join(' | '));
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
