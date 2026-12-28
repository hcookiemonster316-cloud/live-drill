// the problem-solving project (mechanics item 171, sara.js): the front board offers it only after a prevention survey;
// scan names the repeating call from the log, analyze and respond set a plan, and two shifts later a plan that removed
// the cause stops those calls (MB.quiet), pushes the front back two, puts a line on the ID card, a story in the Gazette
// and a mark on the map. Sitting on the spot instead brings the calls back. How to Play has its page and registry row.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8765;
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=9');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.UC && window.__pc.UC.FR, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  const open = () => a.evaluate(() => { document.querySelectorAll('.saG').forEach((x) => x.remove()); const pc = window.__pc, h = document.createElement('div'); h.innerHTML = pc.UC.FR.html(); const bt = h.querySelector('[data-sara]'); if (!bt) return h.querySelector('.saWait') ? 'wait' : 'none'; document.body.appendChild(bt); bt.click(); bt.remove(); return 'open'; });
  // 1) not before a survey: one thing at a time
  const pre = await a.evaluate(() => { const pc = window.__pc, S = pc.S, d = pc.W.did; S.fronts = S.fronts || {}; pc.UC.FR.tick(); S.fronts[d].n = 4; return pc.UC.FR.html().indexOf('data-sara') >= 0; });
  if (pre) errs.push('the project was offered before any prevention survey');
  await a.evaluate(() => { const pc = window.__pc; pc.S.survey = { 9: -5 }; });
  // 2) scan: a wrong pick is said kindly and can be taken again; the right one is the kind of call four times at one place
  if ((await open()) !== 'open') errs.push('no project button on the front board after a survey');
  await a.waitForSelector('.saG.in .saLog');
  const scan = await a.evaluate(() => { const rows = [...document.querySelectorAll('.saG .saLog b')].map((b) => b.textContent + ' at ' + b.nextSibling.textContent), n = {}; rows.forEach((r) => { n[r] = (n[r] || 0) + 1; }); const top = Object.keys(n).sort((x, y) => n[y] - n[x])[0];
    const bs = [...document.querySelectorAll('.saG .ggOpts button')], ls = bs.map((x) => x.textContent.length); return { top, cnt: n[top], opts: bs.map((x) => x.textContent), spread: Math.max(...ls) - Math.min(...ls), rows: rows.length }; });
  console.log('scan', JSON.stringify(scan)); if (scan.cnt !== 4 || scan.rows !== 8) errs.push('the scan log does not hold one pattern four times in eight');
  if (scan.opts.indexOf(scan.top) < 0) errs.push('the repeating problem is not an option');
  await a.evaluate((top) => { const w = [...document.querySelectorAll('.saG .ggOpts button')].find((x) => x.textContent !== top); w.click(); }, scan.top); await a.waitForFunction(() => [...document.querySelectorAll('.saG .ggOpts button')].every((x) => !x.disabled), null, { timeout: 5000 }).catch(() => {}); /* the buttons come back after the hint */
  const again = await a.evaluate(() => ({ out: document.querySelector('.saG .ggOut').textContent, en: [...document.querySelectorAll('.saG .ggOpts button')].every((x) => !x.disabled), st: window.__pc.S.sara }));
  if (!again.out || !again.en || again.st) errs.push('a wrong scan pick did not come back for another try: ' + JSON.stringify(again));
  await a.evaluate((top) => [...document.querySelectorAll('.saG .ggOpts button')].find((x) => x.textContent === top).click(), scan.top); await a.waitForTimeout(400);
  const s1 = await a.evaluate(() => ({ stamp: !!document.querySelector('.saG .ggStamp'), st: window.__pc.S.sara && window.__pc.S.sara.stage }));
  if (!s1.stamp || s1.st !== 'analyze') errs.push('a right scan did not start the project: ' + JSON.stringify(s1));
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT.replace('.png', '_scan.png') });
  await a.evaluate(() => document.querySelector('.saG .ggLeave').click()); await a.waitForTimeout(300);
  if ((await open()) !== 'wait') errs.push('the analysis opened in the same shift');
  // 3) next shift: analyze (the cause) and respond (the fix)
  await a.evaluate(() => { window.__pc.S.mem.shift++; }); { const o = await open(); if (o !== 'open') { errs.push('no analysis the next shift: ' + o + ' ' + JSON.stringify(await a.evaluate(() => window.__pc.S.sara))); console.log(errs.join('\n')); } }
  await a.waitForSelector('.saG.in blockquote', { timeout: 8000 }).catch(async () => { console.log('no analysis sheet', JSON.stringify(await a.evaluate(() => ({ sa: window.__pc.S.sara, sh: window.__pc.MEM.shiftNo, g: [...document.querySelectorAll('.saG')].map((x) => x.className + ' ' + x.innerText.slice(0, 80)), html: (() => { const h = document.createElement('div'); h.innerHTML = window.__pc.UC.FR.html(); return h.innerText.slice(-200); })() })))); });
  const C = await a.evaluate(async () => { const m = await import('./sara.js'); return m.CASES[window.__pc.W.did] || m.CASES[0]; });
  await a.evaluate((t) => [...document.querySelectorAll('.saG .ggOpts button')].find((x) => x.textContent === t).click(), C.find[0]); await a.waitForFunction((t) => [...document.querySelectorAll('.saG .ggOpts button')].some((x) => x.textContent === t), C.resp[0], { timeout: 6000 }).catch(() => {}); /* the response step follows the finding */
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT.replace('.png', '_respond.png') });
  await a.evaluate((t) => [...document.querySelectorAll('.saG .ggOpts button')].find((x) => x.textContent === t).click(), C.resp[0]); await a.waitForTimeout(400);
  const s2 = await a.evaluate(() => window.__pc.S.sara); if (s2.stage !== 'assess' || s2.resp !== 0 || s2.cause !== 0) errs.push('the plan was not set: ' + JSON.stringify(s2));
  const q1 = await a.evaluate(async () => (await import('./mechb.js')).MB.quiet()); if (!q1 || q1.indexOf(s2.fam) < 0) errs.push('a plan in place did not quiet its calls');
  await a.evaluate(() => document.querySelector('.saG .ggLeave').click());
  // 4) two shifts later: assess. It worked: the front goes back two, the ID card, the Gazette and the map have it
  await a.evaluate(() => { window.__pc.S.mem.shift += 2; }); await a.waitForFunction(() => { const pc = window.__pc, c = pc.S.fronts[pc.W.did]; return c && c.sh === pc.MEM.shiftNo; }, null, { timeout: 10000 }).catch(() => {}); /* fronts.js's 1 s tick moves the clock on a new shift: read the front after it, never before */
  const fr0 = await a.evaluate(() => { const c = window.__pc.S.fronts[window.__pc.W.did]; if (c.n > 4) c.n = 4; return c.n; }); /* below 6, so no doom resets it */
  if ((await open()) !== 'open') errs.push('no assessment two shifts later');
  await a.waitForSelector('.saG.in .saBars'); await a.waitForTimeout(900);
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT.replace('.png', '_assess.png') });
  const s3 = await a.evaluate(async () => { const pc = window.__pc, m = (await import('./mechb.js')).MB, mk = []; pc.UC.marks((k, x, y, l) => mk.push(l)); return { stamp: (document.querySelector('.saG .ggStamp') || {}).textContent, n: pc.S.fronts[pc.W.did].n, id: m.id(), q: m.quiet(), mk: mk.filter((l) => /^Problem solved/.test(l)) }; });
  console.log('assess', JSON.stringify(s3)); if (!/PROBLEM SOLVED/.test(s3.stamp || '')) errs.push('a fix of the cause did not solve the problem');
  if (s3.n !== Math.max(0, fr0 - 2)) errs.push('the front did not go back two (' + fr0 + ' -> ' + s3.n + ')'); if (!/1 problem solved/.test(s3.id)) errs.push('no ID card line');
  if (!s3.q || s3.q.indexOf(s2.fam) < 0) errs.push('a solved problem did not stay quiet'); if (!s3.mk.length) errs.push('no map mark for the solved problem');
  const xp0 = await a.evaluate(() => window.__pc.S.xp); await a.evaluate(() => document.querySelector('.saG .ggLeave').click()); await a.waitForTimeout(600);
  if ((await a.evaluate(() => window.__pc.S.xp)) <= xp0) errs.push('no RP for a solved problem');
  // 5) the Gazette carries it
  const gz = await a.evaluate(() => { document.querySelectorAll('.bn,.banner').forEach((x) => { x.hidden = true; }); /* hide, never remove: #banner is the game's one banner element */ window.__pc.closeModal(); const L = window.__pc.LV || window.__pc.LIVES; if (!L || !L.gazette) return 'nogz'; L.gazette(); const t = (document.querySelector('.gzBox') || {}).innerText || ''; window.__pc.closeModal(); return t; });
  if (gz !== 'nogz' && !/Calls Stop at/i.test(gz)) errs.push('the Gazette did not carry the solved problem'); if (gz === 'nogz') console.log('gazette not reachable from the test hook; skipped');
  // 6) sitting on it: the calls come back
  const back = await a.evaluate(async () => { const pc = window.__pc, S = pc.S; S.sara = Object.assign({}, S.sara, { done: 0, stage: 'assess', resp: 2, cause: 0, sh: pc.MEM.shiftNo - 2, told: 'assess' }); S.sara.won = []; const m = await import('./sara.js'); m.openSara(pc.H || window.__mbH || (await import('./mechb.js')).MB.H, pc.W.did); await new Promise((r) => setTimeout(r, 500)); return { stamp: !!document.querySelector('.saG .ggStamp'), out: document.querySelector('.saG .ggOut').textContent, id: (await import('./mechb.js')).MB.id() }; });
  if (back.stamp || !/came back/.test(back.out) || /problem solved/i.test(back.id || "")) errs.push('sitting on the spot was scored as solved: ' + JSON.stringify(back));
  // 7) How to Play
  const ht = await a.evaluate(async () => { const m = await import('./howto.js'), all = m.HOWTO.flatMap(([, l]) => l); return !!all.find((e) => e[0] === 'sara') && !!m.MECHANICS.sara; }); if (!ht) errs.push('no How to Play page or registry row for the project');
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
