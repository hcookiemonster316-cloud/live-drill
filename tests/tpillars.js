// dialogue plan items 8 and 12: a de-escalation scores the four pillars of procedural justice (voice, neutrality,
// respect, good motives) and checks the Verbal Judo order (ask, explain, offer, confirm, act). Respectful moves in order
// fill the pips and keep the order; orders and "calm down" empty respect; confirming before explaining is called out
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=9';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const run = (acts) => a.evaluate((acts) => { const pc = window.__pc, D = pc.DE; pc.closeModal(); D.start({ deesc: 'lockout' }, () => {}); const st = D.state; acts.forEach((x) => { if (D.state) D.choose(x); }); const pj = D.pillars(st), vj = D.judo(st); if (D.state) D.end('win'); const m = document.getElementById('modal'); const out = { log: st.log.map((l) => [l.a, l.d]), offered: D.offerNow ? D.offerNow() : null, pj, vj, pips: !!m.querySelector('.pjRow'), line: (m.querySelector('.vjLine') || {}).textContent || '' }; pc.closeModal(); pc.setPaused && pc.setPaused(false); return out; }, acts);
  const good = await run(['name', 'open', 'explain', 'options', 'confirm', 'firm']), rude = await run(['confirm', 'command', 'calmdown', 'explain']);
  const rep = await run(['command', 'repair']), ch = await run(['firm', 'explain', 'chance']); console.log(JSON.stringify(good)); console.log(JSON.stringify(rude)); console.log(JSON.stringify(rep.log), JSON.stringify(ch.log)); const bad = [];
  { const r1 = rep.log.find((l) => l[0] === 'repair'); if (!r1 || r1[1] >= 0) bad.push('owning a bad line did not help'); const c1 = ch.log.find((l) => l[0] === 'chance'); if (!c1 || c1[1] >= 0) bad.push('one more chance after setting the line did not help'); }
  if (!good.pips) bad.push('no pillar row'); if (!good.vj.inOrder || !/That's the right order/.test(good.line) /* plain words since the owner's de-escalation bug (2026-12-27) */) bad.push('in-order steps not recognised');
  if (good.pj.respect < 2 || good.pj.voice < 2 || good.pj.neutral < 2) bad.push('respectful talk scored low');
  if (rude.pj.respect > 0) bad.push('orders kept respect'); if (!rude.vj.skippedContext || !/asked him to work with you before you told him what happens next/.test(rude.line)) bad.push('confirm before explain not called out');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();
