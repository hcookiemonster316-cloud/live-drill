// calls with no right answer (PLAN100 item 15): from shift 6, every third shift, a quiet moment brings one; two lawful
// ways, each with a cost; no grade and no RP; your partner and Castillo each see it their way; the choice is a flag
// that comes back in a later briefing with the cost you accepted
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=20';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'night', unit: 'patrol', xp: 1500, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, mem: { d: [], shift: 8, pr: [], seed: [] } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.DLM, null, { timeout: 30000 });
  const r0 = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); return { due: pc.DLM.due(), shift: pc.MEM.shiftNo, started: pc.DLM.start(), xp: pc.S.xp }; });
  console.log(JSON.stringify(r0)); if (!r0.started) errs.push('no dilemma started on a due shift');
  const seen = []; let chose = false;
  for (let i = 0; i < 40; i++) { await a.waitForTimeout(350); const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return null; const bs = [...d.querySelectorAll('.dlgOpts button')]; return { t: d.textContent.slice(0, 600), n: bs.length, opts: bs.map((x) => x.textContent.slice(0, 60)) }; });
    if (!st) { if (chose) break; continue; } seen.push(st.t); if (st.n >= 2 && !chose) { console.log('options:', st.opts.join(' / ')); chose = true; await a.evaluate(() => document.querySelectorAll('#dlg .dlgOpts button')[1].click()); } else await a.evaluate(() => document.getElementById('dlg').click()); }
  const r = await a.evaluate(() => ({ dl: window.__pc.S.dl, flag: Object.keys(window.__pc.S.flags || {}).filter((k) => /^dl/.test(k)), xp: window.__pc.S.xp, wl: window.__pc.WL.log.filter((x) => x.k === 'dilemma').map((x) => x.text) }));
  console.log(JSON.stringify(r)); const all = seen.join(' || ');
  const rad = await a.evaluate(() => document.body.textContent); if (!/inside policy/.test(all + rad)) errs.push('Castillo did not weigh in');
  if (!/No grade/.test(all)) errs.push('the debrief did not say there is no grade');
  if (!r.flag.length) errs.push('the choice set no flag for a later payoff'); if (r.xp !== r0.xp) errs.push('a dilemma paid or cost RP: ' + (r.xp - r0.xp));
  if (!r.wl.length) errs.push('the watch log did not record it');
  const again = await a.evaluate(() => window.__pc.DLM.due()); if (again) errs.push('a second dilemma was due on the same shift');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
