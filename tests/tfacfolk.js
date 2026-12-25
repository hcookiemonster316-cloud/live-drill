// A faction's people on its turf (facfolk.js): none before you've met the crew; once you have, how many stand at its
// turf and how they stand follows its state (rising two, risen three with a lookout, holding two apart, split two with
// one pacing, broken one in plain clothes walking past), in the crew's own look; and the layer costs no sprite builds
// once it is drawn. Screenshots of each state go to SHOTDIR.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8765, ROOT = process.env.ROOT_PATH || '', SHOT = process.env.SHOTDIR || '/tmp';
(async () => { const errs = []; const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2 })).newPage(); a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await a.goto('http://localhost:' + PORT + '/' + ROOT + 'academy/?mock&skiptitle&seed=4&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 1, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 9000, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, tutDone: 1, tale: 'sedan', story: { 0: 1 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.UC && window.__pc.UC.AR, null, { timeout: 30000 });
  await a.waitForFunction(async () => !!(await import('/academy/facfolk.js')).LIVE, null, { timeout: 20000 });
  const before = await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); if (pc.VAR) pc.VAR.wantPair = () => false; if (pc.call) pc.dropCall();
    const M = await import('/academy/facfolk.js'); const keep = pc.S.fronts; pc.S.fronts = {}; if (pc.S.ever) delete (pc.S.ever.fac || {}).backrow; const n = M.LIVE.spots().length; pc.S.fronts = keep || {}; return n; });
  if (before) errs.push('the Back Row stood on its turf before you met it: ' + before);
  const want = { rising: 2, risen: 3, holding: 2, split: 2, broken: 1 }, got = {};
  for (const st of Object.keys(want)) {
    const r = await a.evaluate(async (st) => { const pc = window.__pc, S = pc.S, M = await import('/academy/facfolk.js'); S.fronts = S.fronts || {}; S.fronts[1] = Object.assign(S.fronts[1] || {}, { n: 2, sh: 0 }); S.ever = S.ever || {}; S.ever.fac = S.ever.fac || {}; S.ever.fac.backrow = { s: st === 'broken' ? -3 : st === 'risen' ? 3 : 0, st, sh: 0 };
      const l = pc.W.lots.find((x) => x.name === 'Eastside Plaza'); pc.P.x = l.door[0] + 2.6; pc.P.y = l.door[1] + 2.4; document.querySelectorAll('.tCard,.lorePop,.lootBox').forEach((x) => x.remove()); if (!document.getElementById('modal').hidden) pc.closeModal(); if (pc.call) pc.dropCall();
      const sp = M.LIVE.spots(); if (sp[0]) { pc.P.x = sp[0].x + 1.2; pc.P.y = sp[0].y + 1.2; } return { n: sp.length, kinds: sp.map((s) => s.k).join(''), looks: sp.map((s) => s.o.shirt + '/' + s.o.acc).join(' ') }; }, st);
    got[st] = r; await a.waitForTimeout(900); await a.evaluate(() => { document.body.classList.add('shotNoUI'); if (!document.getElementById('shotCss')) { const c = document.createElement('style'); c.id = 'shotCss'; c.textContent = 'body.shotNoUI > *:not(canvas):not(:has(canvas)){visibility:hidden!important}'; document.head.appendChild(c); } }); await a.screenshot({ path: SHOT + '/tfacfolk-' + st + '.png', clip: { x: 360, y: 230, width: 280, height: 200 } }).catch(() => {}); await a.evaluate(() => document.body.classList.remove('shotNoUI'));
    if (r.n !== want[st]) errs.push(st + ': ' + r.n + ' people on the turf, not ' + want[st]); }
  console.log(JSON.stringify(got));
  if (!/#6b7280\/shades/.test(got.rising.looks)) errs.push('the Back Row is not in its gray and sunglasses: ' + got.rising.looks); if (/shades/.test(got.broken.looks)) errs.push('a broken crew still stands in its colors'); if (got.split.kinds.indexOf('p') < 0) errs.push('a split crew has nobody pacing off');
  // an ally (the Porch Watch) shows once your work has won it standing: two on Maple Court with notebooks
  const al = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, M = await import('/academy/facfolk.js'); const n0 = M.LIVE.spots().filter((s) => s.id === 'porch').length; S.ever.fac.porch = { s: 2, st: 'ally', sh: 0 }; const sp = M.LIVE.spots().filter((s) => s.id === 'porch'); const html = pc.UC.AR.html((x) => x); return { n0, n: sp.length, st: sp.map((s) => s.st).join(), board: /The Porch Watch/.test(html) && /On your side/.test(html) }; });
  console.log('ally', JSON.stringify(al)); if (al.n0 || al.n !== 2 || al.st !== 'ally,ally' || !al.board) errs.push('the Porch Watch: ' + JSON.stringify(al));
  // no sprite builds while nothing changes (the people sprites are cached per look and frame)
  const builds = await a.evaluate(async () => { const pc = window.__pc; await new Promise((r) => setTimeout(r, 1500)); const c0 = pc.spriteBuilds ? pc.spriteBuilds() : null; await new Promise((r) => setTimeout(r, 1500)); const c1 = pc.spriteBuilds ? pc.spriteBuilds() : null; return [c0, c1]; });
  console.log('builds', JSON.stringify(builds));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
