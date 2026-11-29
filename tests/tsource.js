// unconfirmed notes and the odds (interaction recs 39, 34): a heard lead starts unconfirmed; a second source firms it up
// on the map and in the notes; the by-the-book way shows its pushback chance, and a mastered fact removes it
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  let heard = false; for (let i = 0; i < 12 && !heard; i++) heard = await a.evaluate(() => { const pc = window.__pc; pc.S.leads = (pc.S.leads || []).filter((l) => l.k !== 'tall'); return pc.RUM.hear(true) && pc.S.leads.some((l) => !l.done && l.k !== 'tall'); }); /* a tall tale never gets a second source: keep listening */
  const l0 = await a.evaluate(() => { const L = (window.__pc.S.leads || []).filter((l) => !l.done && l.k !== 'tall'); return L.length ? { conf: !!L[0].conf, label: (window.__pc.late.mapMarks().find((m) => m.k === 'lead' && /confirmed/i.test(m.label)) || {}).label } : null; });
  console.log('lead', JSON.stringify(l0)); if (!heard || !l0) errs.push('no lead heard');
  else { if (l0.conf) errs.push('a fresh lead was already confirmed');
    const ok = await a.evaluate(() => window.__pc.RUM.hear(2)); const l1 = await a.evaluate(() => { const L = (window.__pc.S.leads || []).filter((l) => !l.done && l.k !== 'tall'); return { conf: !!L[0].conf, t: (window.__pc.RUM.threads()[0] || [])[4] }; });
    console.log('second source', ok, JSON.stringify(l1)); if (!l1.conf) errs.push('a second source did not confirm the lead'); if (!/134,239,172/.test(l1.t || '')) errs.push('the confirmed thread did not turn green'); }
  const od = await a.evaluate(() => { const pc = window.__pc, c = { les: 0, title: 'x', rules: {} }; pc.S.facts = {}; const ch = pc.late.oddsOpt(pc.late.waysChoice(c, 'castillo', []), c), o = ch[1].find((x) => x.eff === 'direct'); return { odds: o.odds, p: c._argP }; });
  console.log('odds', JSON.stringify(od)); if (!(od.odds > 0 && od.odds < 100) || od.odds !== Math.round(od.p * 100)) errs.push('the pushback odds are not shown as the real chance');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();
