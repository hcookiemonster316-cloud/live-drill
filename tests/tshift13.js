// shift structure and pacing (polish13, shift13.js): the shift length on the start screen (and the clock follows it),
// the halfway checkpoint, the peak warning and Top off paying when the peak call clears, the quiet after the peak (the
// board holds, your partner names someone, talking to them pays), the good-place-to-stop tick, the break reminder, and
// a title on the end-of-watch report
const { chromium } = require('playwright');
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { const v = await a.evaluate(fn, arg); if (v) return v; await a.waitForTimeout(250); await a.evaluate(() => { const pc = window.__pc; if (!pc || !pc.W) return; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); if (pc.curCall) pc.dropCall(); pc.holdCalls(999); pc.late.unpause(); }); } return null; }; /* the street is kept clear while waiting: a time jump can bring a card up */
/* sim-time polls: pacing.js's beat queue runs on frame time capped at 0.05 s a frame, so on a slow runner (10 fps) it
   moves at half speed; spoll waits for simSec of the game's own clock (a rAF counter), never a fixed wall time */
const spoll = async (a, fn, arg, simSec) => { await a.evaluate(() => { if (window.__simT != null) return; window.__simT = 0; let l = performance.now(); const f = (t) => { window.__simT += Math.min(.05, (t - l) / 1000); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); }); const s0 = await a.evaluate(() => window.__simT), t0 = Date.now(); let v = null; while (!(v = await poll(a, fn, arg, 2000))) { if ((await a.evaluate(() => window.__simT)) - s0 > simSec || Date.now() - t0 > simSec * 6000) break; } return v; };
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&seed=5&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, stat: { shifts: 4 }, cfg: { rollCall: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])');
  // 396/412: three lengths under the shift picker
  const len = await poll(a, () => { const r = document.querySelector('.stLen'); return r && [...r.querySelectorAll('[data-len]')].map((x) => x.dataset.len).join(','); }, null, 8000);
  if (len !== 'short,full,relaxed') errs.push('no shift length row on the start screen: ' + len);
  await a.click('.stLen [data-len="relaxed"]'); if (await a.evaluate(() => window.__pc ? window.__pc.S.cfg.shiftLen : JSON.parse(localStorage.getItem('patrolcity:v1')).cfg.shiftLen) !== 'relaxed') errs.push('Relaxed did not set the shift length');
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__s13 && window.__s13.ready(), null, { timeout: 30000 });
  const clear = () => a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); if (pc.curCall) pc.dropCall(); pc.holdCalls(999); pc.late.unpause(); return pc.free; });
  for (let i = 0; i < 30 && !(await clear()); i++) await a.waitForTimeout(300);
  await a.evaluate(() => { window.__rl = ''; const L = window.__pc.late, r0 = L.radio; L.radio = (w, m) => { window.__rl += ' | ' + w + ': ' + m; return r0(w, m); }; }); /* every radio line, even one that scrolls off */
  // the clock runs slower on relaxed than on full
  let rate = [0, 0]; for (let tr = 0; tr < 3 && !(rate[1] > 0 && rate[0] / rate[1] > .45 && rate[0] / rate[1] < .9); tr++) rate = await a.evaluate(async () => { const pc = window.__pc, m = async (k) => { pc.S.cfg.shiftLen = k; const c0 = pc.clock, t0 = performance.now(); await new Promise((r) => setTimeout(r, 1500)); return (pc.clock - c0) / (performance.now() - t0); }; let r = 0, f = 0; for (let i = 0; i < 3; i++) { r += await m('relaxed'); f += await m('full'); } pc.S.cfg.shiftLen = 'full'; return [r, f]; });
  console.log('clock rate relaxed/full', JSON.stringify(rate)); if (!(rate[1] > 0 && rate[0] / rate[1] > .45 && rate[0] / rate[1] < .9)) errs.push('the relaxed clock does not run about two thirds as fast: ' + (rate[0] / rate[1]).toFixed(2)); /* frame time varies on a loaded machine, so the windows alternate */
  // 411: halfway through a clean shift, a checkpoint
  await a.evaluate(() => window.__pc.setClock(380)); const half = await poll(a, () => { const pc = window.__pc, k = JSON.parse(localStorage.getItem('patrolcity:ckpt') || 'null'); return pc.S.ckMid === pc.MEM.shiftNo && [pc.S.ckMid, !!document.querySelector('.s13Tick'), Object.keys(localStorage).filter((x) => /ck/i.test(x))]; }, null, 12000);
  console.log('halfway', JSON.stringify(half)); if (!half) errs.push('no halfway checkpoint');
  // 405: the warning before the peak, Top off, and its payoff on the peak call
  await clear(); await a.evaluate(() => { const pc = window.__pc; pc.S.arc.slot = 4; pc.S.s13.peakW = -1; });
  const chip = await spoll(a, () => { const c = [...document.querySelectorAll('.ackChip')].find((x) => /Top off/.test(x.textContent)); if (c) { c.click(); return true; } return false; }, null, 120); /* five or more beats can be ahead of it in the queue (bgAsk, menuGate, the condition, pt2solo, c28b), eight seconds apart and only on a free street: up to 120 s of game time */
  if (!chip) errs.push('no Top off chip before the peak: ' + JSON.stringify(await a.evaluate(() => { const pc = window.__pc; return { slot: pc.S.arc.slot, pw: pc.S.s13.peakW, sh: pc.MEM.shiftNo, beats: pc.PACE.beats, free: pc.free, call: !!pc.curCall, busy: pc.busy(), chips: [...document.querySelectorAll('.ackChip')].map((x) => x.textContent) }; }))); else { const pr = await poll(a, () => window.__pc.S.s13.prep === window.__pc.MEM.shiftNo, null, 4000); if (!pr) errs.push('Top off was not kept'); }
  const radioTxt = await a.evaluate(() => window.__rl); if (!/about to (fill|get busy)/.test(radioTxt)) errs.push('dispatch did not warn about the peak: ' + radioTxt.slice(0, 160));
  // the peak call clears: Top off pays, the board holds, your partner names someone
  await a.evaluate(() => { const pc = window.__pc; pc.setClock(480); const c = { title: 'Shots fired at a fleeing car', prio: 1, s13ph: 'peak', x: pc.P.x, y: pc.P.y, where: 'here' }; pc.WV().emit('call', c, { choices: [] }); });
  const paid = await poll(a, () => (window.__pc.S.ledger || []).some((r) => /Topped off/.test(r[3])), null, 15000); if (!paid) errs.push('Top off did not pay on the peak call');
  const lull = await poll(a, () => { const L = window.__pc.S.s13.lull; return L && [L.id, L.name, /check on|walk the beat/.test(window.__rl)]; }, null, 20000);
  console.log('lull', JSON.stringify(lull)); if (!lull) errs.push('no quiet stretch after the peak'); else { if (!lull[2]) { if (!(await spoll(a, () => /check on|walk the beat/.test(window.__rl), null, 60))) errs.push('your partner did not name anyone in the quiet: ' + JSON.stringify(await a.evaluate(() => ({ beats: window.__pc.PACE.beats, free: window.__pc.free, onCall: !!window.__pc.curCall, busy: window.__pc.busy(), rl: window.__rl.slice(-300) })))); }
    if (lull[0]) { await a.evaluate((id) => { const pc = window.__pc, r = pc.regs.find((x) => x.n.id === id); pc.WV().emit('talk', r, id); }, lull[0]); if (!(await poll(a, () => (window.__pc.S.ledger || []).some((r) => /Used the quiet/.test(r[3])), null, 8000))) errs.push('checking on them in the quiet did not pay'); } }
  // 399: late in the shift, after that call, nothing pending: the tick
  const stop = await spoll(a, () => [...document.querySelectorAll('.s13Tick')].some((x) => /good place to stop/.test(x.textContent)) || window.__pc.S.s13.stop === window.__pc.MEM.shiftNo, null, 45);
  if (!stop) errs.push('no good-place-to-stop tick: ' + JSON.stringify(await a.evaluate(() => { const pc = window.__pc, X = pc.S.s13; return { due: X.stopDue, stop: X.stop, sh: pc.MEM.shiftNo, clock: pc.clock, call: !!pc.curCall, free: pc.free, beats: pc.PACE.beats, chip: [...document.querySelectorAll('.ackChip')].map((x) => x.textContent) }; })));
  // 419: an hour in, your partner suggests a break
  await clear(); await a.evaluate(() => { window.__s13.playFor(60 * 60000 + 1000); window.__pc.S.s13.brkSaid = 0; });
  const brk = await spoll(a, () => /stretch your legs|walk around/i.test(window.__rl), null, 45); if (!brk) errs.push('no break reminder after an hour');
  // 417: titles, and the report carries one
  const tt = await a.evaluate(() => [window.__s13.titleFor(['Raccoon inside a kitchen on Palmetto Row. Cleared.'], 9), window.__s13.titleFor([], 23), window.__s13.titleFor(['Something odd.'], 19)]);
  console.log('titles', JSON.stringify(tt)); if (tt[0] !== 'The Morning of the Raccoon' || tt[1] !== 'A Quiet Night' || tt[2] !== 'The Evening of the Long Watch') errs.push('titles: ' + tt.join(' / '));
  await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(999); pc.setClock(725); });
  const rep = await poll(a, () => { const t = document.querySelector('.shTitle b'); if (t) return t.textContent; document.querySelectorAll('.tCard').forEach((x) => x.click()); const s = [...document.querySelectorAll('button')].find((x) => /skip/i.test(x.textContent) && x.offsetParent); if (s) s.click(); return null; }, null, 40000);
  console.log('report title', rep); if (!rep) errs.push('the end-of-watch report has no title'); else if (!/^(The (Morning|Afternoon|Evening|Night) of |A Quiet )/.test(rep)) errs.push('odd title: ' + rep);
  if (process.env.SHOT2) { await a.waitForTimeout(5000); await a.evaluate(() => { const t = document.querySelector('.shTitle'); if (t) t.scrollIntoView({ block: 'center' }); }); await a.waitForTimeout(400); await a.screenshot({ path: process.env.SHOT2 }); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
