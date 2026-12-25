// polish9, Core loop: a routine call's debrief doesn't score response time (44) while a priority call's does; the
// debrief ends on a Next line from Your Path (63); the way line under a call choice carries what that way tends to feed,
// shown on hover or focus (36)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false }, cal: { day: 3 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.ackChip, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.VAR.wantPair = () => false; });
  const run = (prio) => a.evaluate(async (prio) => { const pc = window.__pc; pc.closeModal(); pc.POL.debrief({ title: 'Test call', where: 'Main', prio, right: 3, n: 3, fast: false, resp: 200, wrap: 'case', calm: true, qs: [], xp: 50, loop: { chose: 'You talked it through.', keep: 'Main St remembers.', rank: 'Cadet', pct: 40, next: 'Officer', left: 300 } }, () => {});
    await new Promise((r) => setTimeout(r, 2600)); const m = document.getElementById('modal'), rows = [...m.querySelectorAll('.dbfRow')].map((r) => r.textContent); return { rows, score: (m.querySelector('.dbfGrade n') || {}).textContent, next: (m.querySelector('.dbfNext') || {}).textContent || '', foot: !!m.querySelector('.whatNext') }; }, prio);
  const r3 = await run(3), r1 = await run(1);
  console.log('routine', JSON.stringify(r3)); console.log('priority', JSON.stringify(r1));
  const resp3 = r3.rows.find((t) => /Response/.test(t)) || '', resp1 = r1.rows.find((t) => /Response/.test(t)) || '';
  if (!/Routine: no clock/.test(resp3) || /\d+\/15/.test(resp3)) errs.push('a routine call scored response time: ' + resp3);
  if (!/3\/15/.test(resp1)) errs.push('a priority call did not score a slow response: ' + resp1);
  if (+r3.score <= +r1.score) errs.push('the slow routine call graded no better than the slow priority one: ' + r3.score + ' vs ' + r1.score);
  if (!/^.?Next.+/.test(r3.next.trim())) errs.push('the debrief has no Next line: ' + r3.next); if (r3.foot) errs.push('the debrief shows two Next lines');
  await a.evaluate(() => window.__pc.closeModal());
  // 36: the way line carries what it feeds, hidden until hover or focus
  const wl = await a.evaluate(async () => { const pc = window.__pc, c = { les: 0, title: 'Noise complaint', text: '', prio: 3, x: pc.P.x, y: pc.P.y, where: 'Main St', kind: 'street', t0: 0, accepted: true, rules: { intent: 'calm' } }; const ch = pc.late.waysChoice(c, 'caller', []); const o = (ch && ch[1] || []).find((x) => x.feeds); return o ? { feeds: o.feeds, name: o.wayName } : JSON.stringify(ch).slice(0, 200); });
  console.log('way', JSON.stringify(wl)); if (!wl || !wl.feeds) errs.push('the ways choice carries no "feeds" line: ' + JSON.stringify(wl));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
