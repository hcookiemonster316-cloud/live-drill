// nothing abrupt (owner, 2026-12-19): calls, conversations, arrivals and results each pass through a transition, and no
// popup (banner, trophy, lore card, toast) opens while a line is being said. Each transition is driven on its own on a
// seeded city with &beats (results beat cards on in test runs).
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, { cfg: { rideWith: 'walsh', sound: false } }, '&seed=23&calm&beats&cuts');
  const settle = async () => { for (let i = 0; i < 40; i++) { const busy = await a.evaluate(() => { const pc = window.__pc, m = document.getElementById('modal'), d = document.getElementById('dlg'); document.querySelectorAll('.tCard, .lorePop [data-a]:not([data-a="read"]), .beatCard').forEach((x) => x.click()); if (!m.hidden) { const bt = m.querySelector('#mDone, #mClose') || [...m.querySelectorAll('button:not([disabled])')].pop(); if (bt) bt.click(); return true; } if (!d.hidden) { const o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); return true; } if (pc.SC && pc.SC.on) { const sk = document.querySelector('.bfSkip'); if (sk) sk.click(); else pc.SC.end(); return true; } /* a story scene a call handed on to */ if (pc.curCall && !pc.curCall.accepted) pc.dropCall(); const q = pc.WV().mq(); return q.waiting.length > 0 || !!q.on || !!document.querySelector('.cn, .brief'); }); if (!busy) return; await a.waitForTimeout(300); } };
  await a.evaluate(() => { window.__pc.holdCalls(900); globalThis.__grammar = []; window.__over = []; setInterval(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return; const on = ['#banner:not([hidden]):not(.bow)', '#trToast:not([hidden])', '.lorePop', '#toast.on'].filter((q) => { const e = document.querySelector(q); return e && getComputedStyle(e).opacity > .2 && getComputedStyle(e).display !== 'none'; }); if (on.length) window.__over.push(on.join(',')); }, 150); });
  await settle();
  const has = (k, src) => a.evaluate(([k, src]) => (globalThis.__grammar || []).some((e) => e[0] === k && (!src || e[1] === src)), [k, src]);
  // 1 a call: the dispatch tone leads the call card in
  await a.evaluate(() => { const pc = window.__pc; pc.dispatchCall(); }); await a.waitForTimeout(1500); if (!(await has('lead', 'call'))) fail.push('no dispatch lead-in before the call'); await settle();
  // 2 an arrival: the arrival shot
  await a.evaluate(() => { const pc = window.__pc; let c = null; for (let i = 0; i < 40 && !c; i++) { pc.dispatchCall(); const x = pc.curCall; if (x && x.x != null && !x.pursuit && !x.ops && !x.deesc) c = x; else if (x) pc.dropCall(); } pc.dropCall(); window.__arr = 0; pc.CIN.callArrive(c, () => { window.__arr = 1; }); });
  await a.waitForFunction(() => window.__arr, null, { timeout: 25000 }).catch(() => {}); if (!(await has('fade-up', 'cinema'))) fail.push('no arrival shot'); await settle();
  // 3 the call's talk: its stage, and popups fired mid-line wait for the line to end
  const t = await C.open(a); await a.waitForTimeout(800); await a.evaluate(() => { const q = window.__pc.quietTest; if (q) { q.banner('Test banner', 'should wait'); q.trophy(); } }); await C.play(a); if (!(await has('stage-in'))) fail.push('the call talk did not open on a stage'); await settle();
  // 4 results: a beat card before the debrief
  await a.evaluate(() => { window.__db = 0; window.__pc.POL.debrief({ title: 'Test call', where: 'Palm St', prio: 2, right: 1, n: 3, fast: true, resp: 0 }, () => {}); }); await a.waitForTimeout(400); const card = await a.evaluate(() => { const c = document.querySelector('.beatCard'); return c ? c.innerText : null; });
  if (!card) fail.push('results came with no beat card'); else if (!/ON RECORD/.test(card)) fail.push('the beat card said ' + card.replace(/\n/g, ' ') + ' for 1 of 3'); await settle();
  // 5 a conversation with a regular opens on its stage
  const k = await a.evaluate(async () => { const pc = window.__pc, n = pc.NPCS.find((x) => x.d === pc.W.did && !x.cat); globalThis.__grammar = []; pc.npcTalk({ n, x: pc.P.x + 1, y: pc.P.y }); await new Promise((r) => setTimeout(r, 700)); return (globalThis.__grammar || []).some((e) => e[0] === 'stage-in'); }); if (!k) fail.push('a conversation opened with no transition'); await settle();
  const over = await a.evaluate(() => window.__over); if (over.length) fail.push('popup over a speaking line: ' + [...new Set(over)].join(' | '));
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();
