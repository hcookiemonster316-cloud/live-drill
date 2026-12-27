// morale is composure (mechanics item 341): in a tense talk, steady morale (70+) gives more time and a smaller spike for a
// misstep, and says so under Your voice; running on empty (under 30) gives less time and a bigger spike, but never cuts
// time the player asked for in Settings; morale comes back
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false, timers: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.DE, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  const click = (re) => a.evaluate((s) => { const r = new RegExp(s); const x = [...document.querySelectorAll('.deOpts [data-k]')].find((q) => r.test(q.innerText)); if (!x) return false; x.click(); return true; }, re.source);
  // the same talk, the same two moves, at three levels of morale
  async function run(m, timeX) {
    await a.evaluate(([m, tx]) => { const pc = window.__pc; pc.closeModal(); if (pc.seed) pc.seed(42); /* the same draws every run, so only morale differs */ pc.S.morale = m; pc.S.cfg.timeX = tx; pc.DE.start({ deesc: 'garage', where: 'Harbor Street Garage' }, () => {}); }, [m, timeX]);
    await a.waitForSelector('.deOpts [data-k]'); const secs = await a.evaluate(() => window.__pc.DE.state.secs), comp = await a.evaluate(() => { const c = document.querySelector('.deComp'); return c ? c.innerText : ''; });
    if (!(await click(/Step back|slow this|What happened|Tell me what|time|going on/))) await click(/./); await a.waitForTimeout(200);
    const hit = (await click(/not here to hurt|going to hurt/)) || (await a.evaluate(() => { const D = window.__pc.DE; if (!D.state) return false; D.choose('reassure'); return true; })); /* the buttons rest across talks now (spaced picks), so the wrong line may not be on screen: say it anyway */ await a.waitForTimeout(200); const dr = await a.evaluate(() => window.__pc.DE.state.dRaw || null);
    if (m === (+process.env.SHOTM || 90) && timeX === 1 && process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
    await a.evaluate(() => { const l = document.getElementById('deLeave'); if (l) l.click(); }); await a.waitForTimeout(400); await a.evaluate(() => window.__pc.closeModal());
    return { secs, comp, raw: hit && dr ? dr[0] : null, spike: hit && dr ? dr[1] : null };
  }
  const mid = await run(50, 1), hi = await run(90, 1), lo = await run(20, 1), loAsked = await run(20, 2);
  console.log('mid', JSON.stringify(mid), 'steady', JSON.stringify(hi), 'empty', JSON.stringify(lo), 'empty, asked for double', JSON.stringify(loAsked));
  if (mid.comp) errs.push('a middling morale shows a composure line: ' + mid.comp);
  if (!/Steady/.test(hi.comp)) errs.push('steady morale does not say so under Your voice: ' + hi.comp);
  if (!/empty: less time/.test(lo.comp)) errs.push('low morale does not say so: ' + lo.comp);
  if (/less time/.test(loAsked.comp)) errs.push('low morale says "less time" when the player asked for more: ' + loAsked.comp);
  if (!(hi.secs > mid.secs && lo.secs < mid.secs)) errs.push('morale does not move the decision clock: ' + [lo.secs, mid.secs, hi.secs]);
  if (!(loAsked.secs >= mid.secs * 2 - .01)) errs.push('low morale cut time the player asked for in Settings: ' + loAsked.secs);
  if (mid.spike == null || !(mid.spike > 0)) errs.push('the wrong line did not spike tension at middling morale: ' + mid.spike);
  /* the same misstep, scaled by composure: exact, whatever the draw (dRaw is [before composure, after]) */
  if (mid.spike !== mid.raw) errs.push('middling morale changed the spike: ' + mid.raw + ' -> ' + mid.spike);
  if (!(hi.raw > 0) || hi.spike !== Math.max(1, Math.round(hi.raw * .8))) errs.push('steady morale did not soften the spike: ' + hi.raw + ' -> ' + hi.spike);
  if (!(lo.raw > 0) || lo.spike !== Math.max(1, Math.round(lo.raw * 1.15)) || !(lo.spike > lo.raw)) errs.push('low morale did not sharpen the spike: ' + lo.raw + ' -> ' + lo.spike);
  // morale comes back (meals, breathers, a partner's story: all through OFF.mood)
  const back = await a.evaluate(() => { const pc = window.__pc; pc.S.morale = 40; const OFF = (pc.late && pc.late.OFF) || pc.OFF; if (OFF && OFF.mood) OFF.mood(5); return pc.S.morale; });
  if (!(back >= 45)) errs.push('morale does not come back: ' + back);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
