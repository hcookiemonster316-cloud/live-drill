// Sim rounds against the class (mechanics 277, 293, 294, 296; simvs.js): matchmaking picks the classmate nearest your
// fact count; a classmate's run replays the same for the same seed and gets better with more facts; after a sim round
// the end card compares your run with theirs beat by beat on a split screen (points, the rule where you split), the
// better score wins RP and trust, and the answer is quick lines only, answered in their voice with the beat you split
// on; Vance's higher score leaves his name on the screen and the next invite is the rematch; beating his score pays,
// changes his line and opens his journal arc. Phone and desktop shots of the split screen and the rematch.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const C = require('./_calls.js');
(async () => { const errs = []; const shots = process.env.SHOTS || '.'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  // without a browser: matchmaking and the classmates' runs
  { const V = await import(path.join(__dirname, '..', 'academy', 'simvs.js')), J = await import(path.join(__dirname, '..', 'academy', 'judge.js')), sim = J.SIMS[0];
    for (const [n, sh] of [[0, 0], [30, 8], [60, 15], [150, 30]]) { const S = { facts: Object.fromEntries([...Array(n).keys()].map((i) => ['F' + i, {}])) }, m = V.match(S, sh), d = Math.abs(V.factsOf(m, sh) - n);
      if (V.CLASS.some((x) => Math.abs(V.factsOf(x, sh) - n) < d)) errs.push('matchmaking at ' + n + ' facts picked ' + m.id + ', not the nearest'); }
    const a1 = V.runAs(sim, V.CLASS[0], .6, 42).join(), a2 = V.runAs(sim, V.CLASS[0], .6, 42).join(); if (a1 !== a2) errs.push('a classmate\'s run does not replay the same');
    const score = (sk) => { let t = 0; for (let s = 1; s <= 200; s++) t += V.runAs(sim, V.CLASS[1], sk, s).reduce((a, j, k) => a + sim.beats[k][1][j][1], 0); return t; }; if (!(score(.85) > score(.4))) errs.push('more facts do not make a better run'); }
  const b = await chromium.launch();
  for (const vp of [{ width: 1280, height: 800, tag: 'desk' }, { width: 390, height: 844, tag: 'phone' }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    const facts = {}; for (let i = 1; i <= 24; i++) facts['F' + i] = { n: 2, ok: 1 };
    await C.boot(a, { xp: 1300, calls: 40, stat: { shifts: 6 }, facts, jsim: { best: {}, n: 0, v: { run: 4 } } }, '&calm&seed=31');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    const play = async (want) => { await a.evaluate(async () => { const m = await import('./mechb.js'); m.MB.judge('run'); }); await a.waitForSelector('.judgeG.in [data-j]', { timeout: 8000 });
      for (let i = 0; i < 2; i++) { await a.waitForFunction(() => !!document.querySelector('.judgeG .qBody:not([data-lock]) [data-j]'), null, { timeout: 8000 });
        await a.evaluate(async (pts) => { const J = await import('./judge.js'), sim = J.SIMS.find((x) => x.id === 'run'), h = document.querySelector('.judgeG h3').textContent, bt = sim.beats.find((x) => x[0] === h), o = bt[1].find((x) => x[1] === pts) || bt[1][0]; [...document.querySelectorAll('.judgeG [data-j]')].find((x) => x.textContent === o[0]).click(); }, want[i]);
        await a.waitForFunction((i) => i ? !!document.querySelector('.judgeG .ggStamp') : !document.querySelector('.judgeG .qBody[data-lock]'), i, { timeout: 8000 }); }
      await a.waitForSelector('.judgeG .svGo', { timeout: 6000 }).catch(() => errs.push(vp.tag + ': no compare button on the end card')); };
    // round one: 3 of 4 against Vance's 4; compare with the matched classmate
    await play([1, 2]);
    const e1 = await a.evaluate(() => ({ re: window.__pc.S.jsim.re, note: (document.querySelector('.judgeG .svRe') || {}).textContent || '', go: (document.querySelector('.judgeG .svGo') || {}).textContent }));
    if (e1.re !== 'run' || !/Vance/.test(e1.note)) errs.push(vp.tag + ': Vance\'s higher score did not stay on the screen ' + JSON.stringify(e1));
    if (!/Compare with Cadet/.test(e1.go || '')) errs.push(vp.tag + ': the compare button does not name the classmate ' + JSON.stringify(e1));
    const n0 = await a.evaluate(() => JSON.stringify(window.__pc.S.npc || {}));
    await a.click('.judgeG .svGo'); await a.waitForSelector('.judgeG .svGrid', { timeout: 4000 });
    const sp = await a.evaluate(() => ({ rows: document.querySelectorAll('.judgeG .svGrid .svC').length, res: document.querySelector('.judgeG .svRes').textContent, mm: document.querySelector('.judgeG .svMm').textContent, q: document.querySelectorAll('.judgeG [data-ql]').length, input: document.querySelectorAll('.judgeG input, .judgeG textarea').length, small: [...document.querySelectorAll('.judgeG .svGrid *, .judgeG .svQ button')].filter((x) => x.offsetParent && parseFloat(getComputedStyle(x).fontSize) < 12).length, wide: document.querySelector('.judgeG .ggBox').scrollWidth > innerWidth }));
    console.log(vp.tag, 'split', JSON.stringify(sp)); if (sp.rows !== 4 || !/round|even/i.test(sp.res) || !/facts/.test(sp.mm)) errs.push(vp.tag + ': the split screen is wrong ' + JSON.stringify(sp));
    if (sp.q !== 3 || sp.input) errs.push(vp.tag + ': the answer is not quick lines only'); if (sp.small) errs.push(vp.tag + ': ' + sp.small + ' split-screen texts under 12 px'); if (sp.wide) errs.push(vp.tag + ': the split screen is wider than the screen');
    await a.evaluate(() => document.querySelector('.judgeG [data-ql="1"]').click()); await a.waitForSelector('.judgeG .svSay', { timeout: 3000 }).catch(() => {});
    const q1 = await a.evaluate(() => ({ say: (document.querySelector('.judgeG .svSay') || {}).textContent || '', npc: JSON.stringify(window.__pc.S.npc || {}) }));
    if (!/Beat \d|the same/.test(q1.say)) errs.push(vp.tag + ': the "show me" quick line did not name the beat ' + q1.say); if (q1.npc === n0) errs.push(vp.tag + ': answering did not move their trust');
    await a.evaluate(() => document.querySelector('.judgeG .ggBox').scrollTo(0, 0)); await a.waitForTimeout(250); await a.screenshot({ path: shots + '/tmechz_simvs_split_' + vp.tag + '.png' });
    await a.evaluate(() => document.querySelector('.judgeG .ggLeave').click()); await a.waitForFunction(() => !document.querySelector('.judgeG'), null, { timeout: 4000 });
    // the rematch: the invite's scenario is the one he beat you on; a clean run beats his 3 (his line, RP, his journal arc)
    await a.evaluate(() => { window.__pc.S.jsim.v.run = 3; });
    const xp0 = await a.evaluate(() => window.__pc.S.xp);
    await play([2, 2]);
    const go2 = await a.evaluate(() => (document.querySelector('.judgeG .svGo') || {}).textContent); if (!/Vance/.test(go2 || '')) errs.push(vp.tag + ': the rematch end card is not Vance\'s ' + go2);
    await a.click('.judgeG .svGo'); await a.waitForSelector('.judgeG .svSay', { timeout: 4000 }).catch(() => {});
    const r2 = await a.evaluate(async () => { const S = window.__pc.S, cb = await import('./castbook.js'), v = cb.SHEETS.find((x) => x.id === 'vance'); return { say: (document.querySelector('.judgeG .svSay') || {}).textContent || '', vw: S.jsim.vw, re: S.jsim.re, xp: S.xp, arc: v && v.arc[1](S) }; });
    console.log(vp.tag, 'rematch', JSON.stringify(r2)); if (r2.vw !== 1 || r2.re || !/Vance:/.test(r2.say) || !r2.arc) errs.push(vp.tag + ': beating Vance\'s score did not land ' + JSON.stringify(r2)); if (!(r2.xp > xp0)) errs.push(vp.tag + ': the rematch did not pay');
    await a.waitForTimeout(250); await a.screenshot({ path: shots + '/tmechz_simvs_rematch_' + vp.tag + '.png' });
    // 287: the third round is the class scrimmage
    await a.evaluate(() => document.querySelector('.judgeG .ggLeave').click()); await a.waitForFunction(() => !document.querySelector('.judgeG'), null, { timeout: 4000 });
    await play([2, 2]); const go3 = await a.evaluate(() => (document.querySelector('.judgeG .svGo') || {}).textContent || '');
    if (!/Scrimmage/.test(go3)) errs.push(vp.tag + ': the third round is not the scrimmage ' + go3); else { await a.click('.judgeG .svGo'); await a.waitForSelector('.judgeG .svScrim', { timeout: 4000 }).catch(() => {});
      const sc = await a.evaluate(() => ({ cols: document.querySelectorAll('.judgeG .svScrim > div').length, rows: document.querySelectorAll('.judgeG .svScrim .svC').length, res: (document.querySelector('.judgeG .svRes') || {}).textContent, cup: window.__pc.S.jsim.cup || 0, wide: document.querySelector('.judgeG .ggBox').scrollWidth > innerWidth }));
      console.log(vp.tag, 'scrim', JSON.stringify(sc)); if (sc.cols !== 2 || sc.rows !== 6 || !/Class 26/.test(sc.res || '') || sc.wide) errs.push(vp.tag + ': the scrimmage board is wrong ' + JSON.stringify(sc));
      if (/26-10 takes/.test(sc.res) && !sc.cup) errs.push(vp.tag + ': the class won but no cup'); await a.waitForTimeout(250); await a.screenshot({ path: shots + '/tmechz_simvs_scrim_' + vp.tag + '.png' }); }
    await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();
